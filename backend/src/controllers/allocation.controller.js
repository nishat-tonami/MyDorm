import pool from '../config/db.js';
import { sendMail } from '../utils/mailer.js';

const normalizeReason = (value) => String(value ?? '').trim();

const validateReason = (reason) => {
  if (!reason) return 'Reason is required.';
  if (reason.length > 1000) return 'Reason must be 1000 characters or fewer.';
  return null;
};

export const getMyAllocation = async (req, res) => {
  try {
    const [studentRows] = await pool.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );
    if (studentRows.length === 0) {
      return res.status(404).json({ message: 'Student record not found' });
    }

    const studentId = studentRows[0].id;

    const [rows] = await pool.query(
      `SELECT al.id AS allocation_id, al.start_date,
              b.bed_number, ro.room_number, ro.floor,
              bl.block_prefix, bu.name AS building_name
       FROM allocations al
       JOIN beds b       ON al.bed_id      = b.id
       JOIN rooms ro     ON b.room_id      = ro.id
       JOIN blocks bl    ON ro.block_id    = bl.id
       JOIN buildings bu ON bl.building_id = bu.id
       WHERE al.student_id = ? AND al.status = 'active'
       LIMIT 1`,
      [studentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No active allocation found' });
    }

    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const getAllocations = async (req, res) => {
  try {
    const {
      search = '',
      building = '',
      department = '',
      session = '',
      status = '',
      view = 'current',
      page = 1,
      limit = 10,
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += `
        AND (
          u.name LIKE ?
          OR s.reg_number LIKE ?
        )
      `;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (building) {
      whereClause += ' AND b.id = ?';
      params.push(building);
    }

    if (department) {
      whereClause += ' AND s.department = ?';
      params.push(department);
    }

    if (session) {
      whereClause += ' AND s.session = ?';
      params.push(session);
    }

    if (status) {
      whereClause += ' AND a.status = ?';
      params.push(status);
    }

    if (view === 'current') {
      whereClause += " AND a.status = 'active'";
    } else if (view === 'history') {
      whereClause += " AND a.status = 'inactive'";
    }

    const dataQuery = `
      SELECT
        a.id,
        a.status,
        a.start_date,
        a.end_date,
        a.end_action,
        a.end_reason,
        ended_by.name AS ended_by_name,

        u.name,

        s.reg_number,
        s.department,
        s.session,

        b.id AS building_id,
        b.name AS building_name,

        bl.id AS block_id,
        bl.name AS block_name,

        r.id AS room_id,
        r.room_number,

        bd.id AS bed_id,
        bd.bed_number

      FROM allocations a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN beds bd ON a.bed_id = bd.id
      JOIN rooms r ON bd.room_id = r.id
      JOIN blocks bl ON r.block_id = bl.id
      JOIN buildings b ON bl.building_id = b.id
      LEFT JOIN users ended_by ON a.ended_by_admin_id = ended_by.id

      ${whereClause}

      ORDER BY
        a.status DESC,
        a.start_date DESC,
        a.id DESC

      LIMIT ?
      OFFSET ?
    `;

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM allocations a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN beds bd ON a.bed_id = bd.id
      JOIN rooms r ON bd.room_id = r.id
      JOIN blocks bl ON r.block_id = bl.id
      JOIN buildings b ON bl.building_id = b.id
      ${whereClause}
    `;

    const [rows] = await pool.query(dataQuery, [
      ...params,
      Number(limit),
      offset,
    ]);

    const [countRows] = await pool.query(countQuery, params);

    return res.json({
      allocations: rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: countRows[0].total,
        totalPages: Math.ceil(countRows[0].total / Number(limit)),
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'Failed to fetch allocations.',
    });
  }
};

export const getAllocationDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
      SELECT
        a.id,
        a.status,
        a.start_date,
        a.end_date,
        a.end_action,
        a.end_reason,
        ended_by.name AS ended_by_name,

        u.name,
        u.email,

        s.reg_number,
        s.department,
        s.session,
        s.phone,

        b.name AS building_name,
        bl.name AS block_name,
        r.room_number,
        bd.bed_number

      FROM allocations a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN beds bd ON a.bed_id = bd.id
      JOIN rooms r ON bd.room_id = r.id
      JOIN blocks bl ON r.block_id = bl.id
      JOIN buildings b ON bl.building_id = b.id
      LEFT JOIN users ended_by ON a.ended_by_admin_id = ended_by.id
      WHERE a.id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        error: 'Allocation not found.',
      });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'Failed to fetch allocation.',
    });
  }
};

export const getAvailableAllocationBeds = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT
      bd.id AS id,
      bd.id AS bed_id,
      bd.bed_number,
      r.id AS room_id,
      r.room_number,
      r.floor,
      bl.id AS block_id,
      bl.name AS block_name,
      bl.block_prefix,
      b.id AS building_id,
      b.name AS building_name,
       CONCAT(
         b.name,
        ' - Block ',
        bl.block_prefix,
        ' - Floor ',
        r.floor,
        ' - Room ',
        r.room_number,
        ' - Bed ',
        bd.bed_number
      ) AS display_name
    FROM beds bd
    JOIN rooms r ON bd.room_id = r.id
    JOIN blocks bl ON r.block_id = bl.id
    JOIN buildings b ON bl.building_id = b.id
    WHERE bd.status = 'available'
     AND r.status = 'active'
     AND bl.status = 'active'
     AND b.status = 'active'
     AND NOT EXISTS (
       SELECT 1
       FROM allocations a
       WHERE a.bed_id = bd.id
         AND a.status = 'active'
  )
   ORDER BY
    b.name,
    bl.block_prefix,
    r.floor,
    r.room_number,
    bd.bed_number
      `
    );

    return res.json(rows);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Failed to load available beds.',
    });
  }
};

export const vacateAllocation = async (req, res) => {
  const allocationId = req.params.id;
  const reason = normalizeReason(req.body.reason);
  const reasonError = validateReason(reason);

  if (reasonError) {
    return res.status(400).json({ error: reasonError });
  }

  const conn = await pool.getConnection();
  let allocation;

  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      `
      SELECT
        a.id,
        a.student_id,
        a.bed_id,
        a.status,
        u.name,
        u.email,
        bd.bed_number,
        r.room_number,
        bl.block_prefix,
        b.name AS building_name
      FROM allocations a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN beds bd ON a.bed_id = bd.id
      JOIN rooms r ON bd.room_id = r.id
      JOIN blocks bl ON r.block_id = bl.id
      JOIN buildings b ON bl.building_id = b.id
      WHERE a.id = ?
      FOR UPDATE
      `,
      [allocationId]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({
        error: 'Allocation not found.',
      });
    }

    allocation = rows[0];

    if (allocation.status !== 'active') {
      await conn.rollback();
      return res.status(400).json({
        error: 'Allocation is already inactive.',
      });
    }

    await conn.query(
      `
      UPDATE allocations
      SET
        status = 'inactive',
        end_date = CURDATE(),
        end_action = 'vacated',
        end_reason = ?,
        ended_by_admin_id = ?
      WHERE id = ?
      `,
      [reason, req.user.id, allocationId]
    );

    await conn.query(
      `UPDATE beds SET status = 'available' WHERE id = ?`,
      [allocation.bed_id]
    );

    await conn.query(
      `
      UPDATE room_change_requests
      SET status = 'rejected'
      WHERE student_id = ? AND status = 'pending'
      `,
      [allocation.student_id]
    );

    await conn.commit();

    try {
      await sendMail(
        allocation.email,
        'Dorm Seat Allocation Vacated',
        `Dear ${allocation.name},\n\nYour dorm seat allocation has been vacated by the dorm administration.\n\nPrevious allocation:\nBuilding: ${allocation.building_name}\nBlock: ${allocation.block_prefix}\nRoom: ${allocation.room_number}\nBed: ${allocation.bed_number}\n\nReason:\n${reason}\n\nYou may submit a new dorm seat application from your MyDorm dashboard.\n\nRegards,\nMyDorm Administration`
      );
    } catch (mailError) {
      console.error('Vacate allocation email failed:', mailError.message);
    }

    return res.json({
      message: 'Allocation vacated successfully. The student can apply again.',
      canReapply: true,
    });
  } catch (error) {
    await conn.rollback();
    console.error(error);
    return res.status(500).json({
      error: 'Failed to vacate allocation.',
    });
  } finally {
    conn.release();
  }
};

export const reassignAllocation = async (req, res) => {
  const allocationId = req.params.id;
  const newBedId = Number(req.body.new_bed_id);
  const reason = normalizeReason(req.body.reason);
  const reasonError = validateReason(reason);

  if (!Number.isInteger(newBedId) || newBedId <= 0) {
    return res.status(400).json({
      error: 'A valid new_bed_id is required.',
    });
  }

  if (reasonError) {
    return res.status(400).json({ error: reasonError });
  }

  const conn = await pool.getConnection();
  let currentAllocation;
  let newBed;
  let newAllocationId;

  try {
    await conn.beginTransaction();

    const [allocationRows] = await conn.query(
      `
      SELECT
        a.id,
        a.student_id,
        a.bed_id,
        a.status,
        u.name,
        u.email,
        current_bed.bed_number AS current_bed_number,
        current_room.room_number AS current_room_number,
        current_block.block_prefix AS current_block_prefix,
        current_building.name AS current_building_name
      FROM allocations a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN beds current_bed ON a.bed_id = current_bed.id
      JOIN rooms current_room ON current_bed.room_id = current_room.id
      JOIN blocks current_block ON current_room.block_id = current_block.id
      JOIN buildings current_building ON current_block.building_id = current_building.id
      WHERE a.id = ?
      FOR UPDATE
      `,
      [allocationId]
    );

    if (allocationRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({
        error: 'Allocation not found.',
      });
    }

    currentAllocation = allocationRows[0];

    if (currentAllocation.status !== 'active') {
      await conn.rollback();
      return res.status(400).json({
        error: 'Only an active allocation can be reassigned.',
      });
    }

    if (Number(currentAllocation.bed_id) === newBedId) {
      await conn.rollback();
      return res.status(400).json({
        error: 'The selected bed is already assigned to this student.',
      });
    }

    const [bedRows] = await conn.query(
      `
      SELECT
        bd.id AS bed_id,
        bd.bed_number,
        r.room_number,
        r.floor,
        bl.block_prefix,
        b.name AS building_name
      FROM beds bd
      JOIN rooms r ON bd.room_id = r.id
      JOIN blocks bl ON r.block_id = bl.id
      JOIN buildings b ON bl.building_id = b.id
      WHERE bd.id = ?
        AND bd.status = 'available'
        AND r.status = 'active'
        AND bl.status = 'active'
        AND b.status = 'active'
      FOR UPDATE
      `,
      [newBedId]
    );

    if (bedRows.length === 0) {
      await conn.rollback();
      return res.status(409).json({
        error: 'The selected bed is no longer available.',
      });
    }

    newBed = bedRows[0];

    await conn.query(
      `
      UPDATE allocations
      SET
        status = 'inactive',
        end_date = CURDATE(),
        end_action = 'reassigned',
        end_reason = ?,
        ended_by_admin_id = ?
      WHERE id = ?
      `,
      [reason, req.user.id, allocationId]
    );

    await conn.query(
      `UPDATE beds SET status = 'available' WHERE id = ?`,
      [currentAllocation.bed_id]
    );

    const [insertResult] = await conn.query(
      `
      INSERT INTO allocations (student_id, bed_id, status, start_date)
      VALUES (?, ?, 'active', CURDATE())
      `,
      [currentAllocation.student_id, newBedId]
    );
    newAllocationId = insertResult.insertId;

    await conn.query(
      `UPDATE beds SET status = 'occupied' WHERE id = ?`,
      [newBedId]
    );

    await conn.query(
      `
      UPDATE room_change_requests
      SET status = 'rejected'
      WHERE student_id = ? AND status = 'pending'
      `,
      [currentAllocation.student_id]
    );

    await conn.commit();

    try {
      await sendMail(
        currentAllocation.email,
        'Dorm Seat Reassigned',
        `Dear ${currentAllocation.name},\n\nThe dorm administration has reassigned your seat.\n\nPrevious allocation:\nBuilding: ${currentAllocation.current_building_name}\nBlock: ${currentAllocation.current_block_prefix}\nRoom: ${currentAllocation.current_room_number}\nBed: ${currentAllocation.current_bed_number}\n\nNew allocation:\nBuilding: ${newBed.building_name}\nBlock: ${newBed.block_prefix}\nFloor: ${newBed.floor}\nRoom: ${newBed.room_number}\nBed: ${newBed.bed_number}\n\nReason:\n${reason}\n\nRegards,\nMyDorm Administration`
      );
    } catch (mailError) {
      console.error('Reassignment email failed:', mailError.message);
    }

    return res.json({
      message: 'Student seat reassigned successfully.',
      allocation: {
        id: newAllocationId,
        student_id: currentAllocation.student_id,
        bed_id: newBedId,
        start_date: new Date().toISOString().slice(0, 10),
      },
    });
  } catch (error) {
    await conn.rollback();
    console.error(error);
    return res.status(500).json({
      error: 'Failed to reassign allocation.',
    });
  } finally {
    conn.release();
  }
};
