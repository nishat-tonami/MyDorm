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

    const [complaints] = await pool.query(`
            SELECT
                c.id,
                c.subject,
                c.description,
                c.status,
                c.created_at,
                c.updated_at,

                s.reg_number,
                s.department,
                s.session,

                u.name AS student_name

            FROM complaints c

            JOIN students s
                ON c.student_id = s.id

            JOIN users u
                ON s.user_id = u.id

            ORDER BY c.created_at DESC
        `);

    const stats = {
      total: complaints.length,
      pending: complaints.filter(c => c.status === "pending").length,
      in_progress: complaints.filter(c => c.status === "in_progress").length,
      resolved: complaints.filter(c => c.status === "resolved").length,
      rejected: complaints.filter(c => c.status === "rejected").length,
    };

    res.json({
      complaints,
      stats,
    });

  } catch (err) {

    res.status(500).json({
      message: "Server error",
      error: err.message,
    });

  }
};

export const updateComplaintStatus = async (req, res) => {

  const { id } = req.params;
  const { status } = req.body;

  const allowed = [
    "pending",
    "in_progress",
    "resolved",
    "rejected"
  ];

  if (!allowed.includes(status)) {
    return res.status(400).json({
      message: "Invalid complaint status."
    });
  }

  try {

    const [rows] = await pool.query(
      `
            SELECT
                c.id,
                c.subject,
                u.email,
                u.name

            FROM complaints c

            JOIN students s
                ON c.student_id = s.id

            JOIN users u
                ON s.user_id = u.id

            WHERE c.id = ?
            `,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "Complaint not found."
      });
    }

    const complaint = rows[0];

    await pool.query(
      `
            UPDATE complaints
            SET
                status = ?,
                updated_at = NOW()
            WHERE id = ?
            `,
      [status, id]
    );

    try {

      await sendMail(
        complaint.email,
        "Complaint Status Updated",
        `Dear ${complaint.name},

Your complaint "${complaint.subject}" has been updated.

Current Status:
${status}

Regards,
MyDorm Administration`
      );

    } catch (mailErr) {
      console.error(mailErr.message);
    }

    res.json({
      message: "Complaint status updated successfully."
    });

  } catch (err) {

    res.status(500).json({
      message: "Server error",
      error: err.message
    });

  }

};
export const getComplaintDetails = async (req, res) => {

  try {

    const [rows] = await pool.query(

      `
            SELECT

                c.*,

                s.reg_number,
                s.department,
                s.session,

                u.name AS student_name

            FROM complaints c

            JOIN students s
                ON c.student_id = s.id

            JOIN users u
                ON s.user_id = u.id

            WHERE c.id = ?
            `,

      [req.params.id]

    );

    if (!rows.length) {

      return res.status(404).json({
        message: "Complaint not found",
      });

    }

    res.json(rows[0]);

  } catch (err) {

    res.status(500).json({
      message: "Server error",
      error: err.message,
    });

  }

};