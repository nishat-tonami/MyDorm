import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import { sendMail } from '../utils/mailer.js';

export const createNotice = async (req, res) => {
    try {
        const adminId = req.user.id;
        const { title, content } = req.body;
        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required' });
        }

        const [result] = await pool.query(
            `INSERT INTO notices (admin_id, title, content) VALUES (?, ?, ?)`,
            [adminId, title, content]
        );

        // Email all active students
        const [students] = await pool.query(
            `SELECT s.email, u.name
             FROM students s
             JOIN users u ON s.user_id = u.id
             WHERE u.is_active = TRUE`
        );

        for (const student of students) {
            try {
                await sendMail(
                    student.email,
                    `New Notice: ${title}`,
                    `Dear ${student.name},\n\n${content}\n\nRegards,\nMyDorm Administration`
                );
            } catch (mailErr) {
                console.error(`Notice email failed for ${student.email}:`, mailErr.message);
            }
        }

        res.status(201).json({
            message: 'Notice created successfully',
            noticeId: result.insertId
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

export const getNotices = async (req, res) => {
    try {
        const [notices] = await pool.query(`
            SELECT
                n.id,
                n.title,
                n.content,
                n.created_at,
                u.name AS admin_name
            FROM notices n
            JOIN users u
                ON n.admin_id = u.id
            ORDER BY n.created_at DESC
        `);

        res.status(200).json(notices);

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};

export const updateNotice = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: 'Title and content are required'
            });
        }

        const [notices] = await pool.query(
            `SELECT id FROM notices WHERE id = ?`,
            [id]
        );

        if (notices.length === 0) {
            return res.status(404).json({
                message: 'Notice not found'
            });
        }

        await pool.query(
            `UPDATE notices
             SET title = ?, content = ?
             WHERE id = ?`,
            [title, content, id]
        );

        res.status(200).json({
            message: 'Notice updated successfully'
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};

export const deleteNotice = async (req, res) => {
    try {
        const { id } = req.params;

        const [notices] = await pool.query(
            `SELECT id FROM notices WHERE id = ?`,
            [id]
        );

        if (notices.length === 0) {
            return res.status(404).json({
                message: 'Notice not found'
            });
        }

        await pool.query(
            `DELETE FROM notices
             WHERE id = ?`,
            [id]
        );

        res.status(200).json({
            message: 'Notice deleted successfully'
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};