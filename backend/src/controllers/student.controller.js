import pool from '../config/db.js';
import { sendMail } from '../utils/mailer.js';

export const applyForSeat = async (req, res) => {
    const userId = req.user.id;
    try {
        const [rows] = await pool.query(
            `SELECT s.*, u.name,u.email FROM students s
             JOIN users u ON s.user_id = u.id
             WHERE s.user_id = ?`,
            [userId]
        );
        if (rows.length === 0)
            return res.status(404).json({ message: 'Student record not found' });

        const student = rows[0];
        const studentId = student.id;

        const [results] = await pool.query(
            'SELECT id, status, rejection_reason, applied_at FROM applications WHERE student_id = ?',
            [studentId]
        );
        if (results.length !== 0)
            return res.status(409).json({ message: 'You have already applied for a seat' });

        const [availableBeds] = await pool.query(
            `SELECT COUNT(*) AS count FROM beds WHERE status = 'available'`
        );

        const applicationStatus = availableBeds[0].count > 0 ? 'pending' : 'waitlisted';

        await pool.query(
            'INSERT INTO applications (student_id, status) VALUES (?, ?)',
            [studentId, applicationStatus]
        );

        if (applicationStatus === 'waitlisted') {
            try {
                await sendMail(
                    student.email,
                    'Dorm Seat Application — Waitlisted',
                    `Dear ${student.name},\n\nYour dorm seat application has been received, but no beds are currently available. You have been placed on the waitlist and will be notified as soon as a seat opens up.\n\nRegards,\nMyDorm Administration`
                );
            } catch (mailErr) {
                console.error('Waitlist email failed:', mailErr.message);
            }
        }

        return res.status(201).json({
            message: applicationStatus === 'pending'
                ? 'Application submitted successfully'
                : 'Application submitted and added to waitlist',
            status: applicationStatus
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};


export const getApplicationStatus = async (req, res) => {

    const userId = req.user.id;

    try {
        const [rows] = await pool.query(
            'SELECT id FROM students WHERE user_id = ?',
            [userId]
        );

        if (rows.length === 0)
            return res.status(404).json({ message: 'Student record not found' });

        const student = rows[0];
        const studentId = student.id;

        const [results] = await pool.query(
            'SELECT id, status, rejection_reason, applied_at FROM applications WHERE student_id = ?',
            [studentId]
        );

        if (results.length === 0)
            return res.status(404).json({ message: "You haven't applied for a seat" });


        res.status(200).json({
            applicationId: results[0].id,
            status: results[0].status,
            rejectionReason: results[0].rejection_reason,
            appliedAt: results[0].applied_at
        });

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};


