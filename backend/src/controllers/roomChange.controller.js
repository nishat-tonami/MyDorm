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