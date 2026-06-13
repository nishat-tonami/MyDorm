import pool from '../config/db.js';

export const submitComplaint = async (req, res) => {
  const { subject, description } = req.body;

  if(!subject || !description)
    return res.status(400).json({ message: 'Subject and description are required' });

  try {
    const [studentRows] = await pool.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );
    if(studentRows.length === 0)
      return res.status(404).json({ message: 'Student record not found' });

    const studentId=studentRows[0].id;

    const [result] = await pool.query(
      'INSERT INTO complaints (student_id, subject, description) VALUES (?, ?, ?)',
      [studentId, subject, description]
    );
    res.status(201).json({ message: 'Complaint submitted',complaintId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const [studentRows] = await pool.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );
    if(studentRows.length === 0)
      return res.status(404).json({ message: 'Student record not found' });

    const studentId=studentRows[0].id;

    const [rows] = await pool.query(
      `SELECT id, subject, description, status, created_at, updated_at
       FROM complaints
       WHERE student_id = ?
       ORDER BY created_at DESC`,
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};