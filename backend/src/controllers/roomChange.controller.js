import pool from '../config/db.js';
import { sendMail } from '../utils/mailer.js';

// Student submits room change req
export const submitRoomChangeRequest = async (req, res) => {
  const { reason } = req.body;

  try {
    const [studentRows] = await pool.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );
    if (studentRows.length === 0)
      return res.status(404).json({ message: 'Student record not found' });

    const studentId = studentRows[0].id;

    const [allocationRows] = await pool.query(
      `SELECT id, bed_id FROM allocations WHERE student_id = ? AND status = 'active'`,
      [studentId]
    );
    if (allocationRows.length === 0)
      return res.status(400).json({ message: 'You do not have an active bed allocation' });

    const currentBedId = allocationRows[0].bed_id;

    const [existingRequest] = await pool.query(
      `SELECT id FROM room_change_requests WHERE student_id = ? AND status = 'pending'`,
      [studentId]
    );
    if (existingRequest.length > 0)
      return res.status(409).json({ message: 'You already have a pending room change request' });

    const [result] = await pool.query(
      `INSERT INTO room_change_requests (student_id, current_bed_id, reason) VALUES (?, ?, ?)`,
      [studentId, currentBedId, reason || null]
    );

    res.status(201).json({ message: 'Room change request submitted', requestId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Student views own room change req
export const getMyRoomChangeRequests = async (req, res) => {
  try {
    const [studentRows] = await pool.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );
    if (studentRows.length === 0)
      return res.status(404).json({ message: 'Student record not found' });

    const studentId = studentRows[0].id;

    const [rows] = await pool.query(
      `SELECT r.id, r.reason, r.status, r.created_at,
              b.bed_number, ro.room_number, bl.block_prefix, bu.name AS building_name
       FROM room_change_requests r
       JOIN beds b       ON r.current_bed_id = b.id
       JOIN rooms ro     ON b.room_id         = ro.id
       JOIN blocks bl    ON ro.block_id       = bl.id
       JOIN buildings bu ON bl.building_id    = bu.id
       WHERE r.student_id = ?
       ORDER BY r.created_at DESC`,
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Here admin views all room change reqs
export const getAllRoomChangeRequests = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.id, r.reason, r.status, r.created_at,
              u.name AS student_name, s.reg_number,
              b.bed_number, ro.room_number, bl.block_prefix, bu.name AS building_name
       FROM room_change_requests r
       JOIN students s   ON r.student_id     = s.id
       JOIN users u      ON s.user_id        = u.id
       JOIN beds b       ON r.current_bed_id = b.id
       JOIN rooms ro     ON b.room_id        = ro.id
       JOIN blocks bl    ON ro.block_id      = bl.id
       JOIN buildings bu ON bl.building_id   = bu.id
       ORDER BY r.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Admin gets beds that are safe to allocate for a room change.
export const getAvailableBeds = async (req, res) => {
  const { building_id, block_id, floor } = req.query;

  try {
    let query = `
      SELECT b.id AS bed_id, b.bed_number,
             ro.room_number, ro.floor, bl.block_prefix, bl.id AS block_id,
             bu.name AS building_name, bu.id AS building_id
      FROM beds b
      JOIN rooms ro     ON b.room_id      = ro.id
      JOIN blocks bl    ON ro.block_id    = bl.id
      JOIN buildings bu ON bl.building_id = bu.id
      WHERE b.status = 'available'
        AND ro.status = 'active'
        AND bl.status = 'active'
        AND bu.status = 'active'
        AND NOT EXISTS (
          SELECT 1
          FROM allocations active_allocation
          WHERE active_allocation.bed_id = b.id
            AND active_allocation.status = 'active'
        )
    `;
    const params = [];

    if (building_id) {
      query += ' AND bu.id = ?';
      params.push(building_id);
    }
    if (block_id) {
      query += ' AND bl.id = ?';
      params.push(block_id);
    }
    if (floor) {
      query += ' AND ro.floor = ?';
      params.push(floor);
    }

    query += ' ORDER BY bu.name, bl.block_prefix, ro.floor, ro.room_number, b.bed_number';

    const [rows] = await pool.query(query, params);
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to load available beds.' });
  }
};

// Admin approves a pending request and moves the student transactionally.
export const approveRoomChange = async (req, res) => {
  const requestId = Number(req.params.id);
  const newBedId = Number(req.body.new_bed_id);

  if (!Number.isInteger(requestId) || requestId <= 0) {
    return res.status(400).json({ message: 'A valid room change request id is required.' });
  }

  if (!Number.isInteger(newBedId) || newBedId <= 0) {
    return res.status(400).json({ message: 'A valid new_bed_id is required.' });
  }

  const conn = await pool.getConnection();
  let request;
  let newBed;

  try {
    await conn.beginTransaction();

    // Lock the request first so two admins cannot approve it together.
    const [requestRows] = await conn.query(
      `SELECT
         r.id,
         r.student_id,
         r.current_bed_id,
         r.reason,
         r.status,
         u.email,
         u.name
       FROM room_change_requests r
       JOIN students s ON r.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE r.id = ?
       FOR UPDATE`,
      [requestId]
    );

    if (requestRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({
        code: 'ROOM_CHANGE_NOT_FOUND',
        message: 'Room change request not found.',
      });
    }

    request = requestRows[0];

    if (request.status !== 'pending') {
      await conn.rollback();
      return res.status(409).json({
        code: 'REQUEST_NOT_PENDING',
        message: 'This room change request has already been processed.',
      });
    }

    // The student must still have the same active allocation recorded by the request.
    const [allocationRows] = await conn.query(
      `SELECT id, student_id, bed_id, status
       FROM allocations
       WHERE student_id = ? AND status = 'active'
       ORDER BY id DESC
       LIMIT 1
       FOR UPDATE`,
      [request.student_id]
    );

    if (allocationRows.length === 0) {
      await conn.rollback();
      return res.status(409).json({
        code: 'NO_ACTIVE_ALLOCATION',
        message: 'The student no longer has an active allocation. Refresh the request list.',
      });
    }

    const currentAllocation = allocationRows[0];

    if (Number(currentAllocation.bed_id) !== Number(request.current_bed_id)) {
      await conn.rollback();
      return res.status(409).json({
        code: 'CURRENT_ALLOCATION_CHANGED',
        message: 'The student’s current allocation has changed since this request was submitted.',
      });
    }

    if (newBedId === Number(currentAllocation.bed_id)) {
      await conn.rollback();
      return res.status(400).json({
        code: 'SAME_BED',
        message: 'Please select a different bed from the student’s current bed.',
      });
    }

    // Lock and re-check the destination bed and its full hierarchy.
    const [bedRows] = await conn.query(
      `SELECT
         b.id,
         b.bed_number,
         ro.room_number,
         ro.floor,
         bl.block_prefix,
         bu.name AS building_name
       FROM beds b
       JOIN rooms ro ON b.room_id = ro.id
       JOIN blocks bl ON ro.block_id = bl.id
       JOIN buildings bu ON bl.building_id = bu.id
       WHERE b.id = ?
         AND b.status = 'available'
         AND ro.status = 'active'
         AND bl.status = 'active'
         AND bu.status = 'active'
         AND NOT EXISTS (
           SELECT 1
           FROM allocations existing_allocation
           WHERE existing_allocation.bed_id = b.id
             AND existing_allocation.status = 'active'
         )
       FOR UPDATE`,
      [newBedId]
    );

    if (bedRows.length === 0) {
      await conn.rollback();
      return res.status(409).json({
        code: 'BED_UNAVAILABLE',
        message: 'The selected bed is no longer available. Please choose another bed.',
      });
    }

    newBed = bedRows[0];

    const [endAllocationResult] = await conn.query(
      `UPDATE allocations
       SET status = 'inactive',
           end_date = CURDATE(),
           end_action = 'room_change',
           end_reason = ?,
           ended_by_admin_id = ?
       WHERE id = ? AND status = 'active'`,
      [request.reason || 'Student room change request approved', req.user.id, currentAllocation.id]
    );

    if (endAllocationResult.affectedRows !== 1) {
      await conn.rollback();
      return res.status(409).json({
        code: 'ALLOCATION_CHANGED',
        message: 'The active allocation changed while this request was being processed.',
      });
    }

    await conn.query(
      `UPDATE beds SET status = 'available' WHERE id = ?`,
      [currentAllocation.bed_id]
    );

    const [insertResult] = await conn.query(
      `INSERT INTO allocations (student_id, bed_id, status, start_date)
       VALUES (?, ?, 'active', CURDATE())`,
      [request.student_id, newBedId]
    );

    const [occupyBedResult] = await conn.query(
      `UPDATE beds
       SET status = 'occupied'
       WHERE id = ? AND status = 'available'`,
      [newBedId]
    );

    if (occupyBedResult.affectedRows !== 1) {
      await conn.rollback();
      return res.status(409).json({
        code: 'BED_UNAVAILABLE',
        message: 'The selected bed became unavailable. Please choose another bed.',
      });
    }

    const [requestUpdateResult] = await conn.query(
      `UPDATE room_change_requests
       SET status = 'approved'
       WHERE id = ? AND status = 'pending'`,
      [requestId]
    );

    if (requestUpdateResult.affectedRows !== 1) {
      await conn.rollback();
      return res.status(409).json({
        code: 'REQUEST_NOT_PENDING',
        message: 'This room change request was already processed by another admin.',
      });
    }

    await conn.commit();

    try {
      await sendMail(
        request.email,
        'Room Change Approved',
        `Dear ${request.name},\n\nYour room change request has been approved.\n\nNew allocation: Room ${newBed.room_number}, Block ${newBed.block_prefix}, Floor ${newBed.floor}, Bed ${newBed.bed_number}, ${newBed.building_name}.\n\nRegards,\nMyDorm Administration`
      );
    } catch (mailErr) {
      console.error('Room change approval email failed:', mailErr.message);
    }

    return res.json({
      message: 'Room change approved successfully.',
      allocation: {
        id: insertResult.insertId,
        student_id: request.student_id,
        bed_id: newBedId,
      },
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return res.status(500).json({ message: 'Failed to approve room change request.' });
  } finally {
    conn.release();
  }
};

// Admin rejects room change with a reason
export const rejectRoomChange = async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (!reason || !reason.trim())
    return res.status(400).json({ message: 'Rejection reason is required' });

  try {
    const [requestRows] = await pool.query(
      `SELECT r.id, u.email, u.name
       FROM room_change_requests r
       JOIN students s ON r.student_id = s.id
       JOIN users u    ON s.user_id    = u.id
       WHERE r.id = ? AND r.status = 'pending'`,
      [id]
    );
    if (requestRows.length === 0)
      return res.status(404).json({ message: 'Pending room change request not found' });

    const request = requestRows[0];

    await pool.query(
      `UPDATE room_change_requests SET status = 'rejected' WHERE id = ?`,
      [id]
    );

    try {
      await sendMail(
        request.email,
        'Room Change Request Rejected',
        `Dear ${request.name},\n\nYour room change request has been rejected.\n\nReason:\n${reason}\n\nPlease contact the dorm office if you need further clarification.\n\nRegards,\nMyDorm Administration`
      );
    } catch (mailErr) {
      console.error('Room change rejection email failed:', mailErr.message);
    }

    res.json({ message: 'Room change request rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};