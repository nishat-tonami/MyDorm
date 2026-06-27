import pool from '../config/db.js';

export const getMyAllocation = async (req, res) => {
  try {
    const [studentRows] = await pool.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );
    if (studentRows.length === 0)
      return res.status(404).json({ message: 'Student record not found' });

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
       WHERE al.student_id = ? AND al.status = 'active'`,
      [studentId]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: 'No active allocation found' });

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};