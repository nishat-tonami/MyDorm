import pool from '../config/db.js';
import { sendMail } from '../utils/mailer.js';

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

// Admin will view all complaints
export const getAllComplaints = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.subject, c.description, c.status,
              c.created_at, c.updated_at,
              s.reg_number, u.name AS student_name
       FROM complaints c
       JOIN students s ON c.student_id = s.id
       JOIN users u    ON s.user_id    = u.id
       ORDER BY c.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


export const updateComplaintStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const allowed = ['pending', 'in_progress', 'resolved'];

  if (!allowed.includes(status))
    return res.status(400).json({ message: 'Status must be pending, in_progress or resolved' });

  try {

    const [complaintRows] = await pool.query(
      `SELECT c.id, c.subject, s.email, u.name
       FROM complaints c
       JOIN students s ON c.student_id = s.id
       JOIN users u    ON s.user_id    = u.id
       WHERE c.id = ?`,
      [id]
    );
    if (complaintRows.length === 0)
      return res.status(404).json({ message: 'Complaint not found' });

    const complaint = complaintRows[0];

    const [result] = await pool.query(
      'UPDATE complaints SET status = ? WHERE id = ?',
      [status, id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Complaint not found' });

    // Email only when meaningfully updated (in_progress or resolved)
    try {
      await sendMail(
        complaint.email,
        'Complaint Status Update',
        `Dear ${complaint.name},\n\nYour complaint "${complaint.subject}" status has been updated to: ${status}.\n\nRegards,\nMyDorm Administration`
      );
    } catch (mailErr) {
      console.error('Complaint status email failed:', mailErr.message);
    }

    res.json({ message: 'Complaint status updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};