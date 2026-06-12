import pool from '../config/db.js';
import bcrypt from 'bcrypt';

export const createStudent = async (req, res) => {
    const { login_id, name, reg_number, email, department, session, phone } = req.body;

    if (!login_id || !name || !reg_number || !email)
        return res.status(400).json({ message: 'login_id, name, reg_number and email are required' });

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        // Check login_id not taken
        const [existing] = await conn.query(
            'SELECT id FROM users WHERE login_id = ?',
            [login_id]
        );

        if (existing.length > 0) {
            await conn.rollback();
            return res.status(409).json({ message: 'login_id already exists' });
        }

        // Default password = reg_number
        const passwordHash = await bcrypt.hash(reg_number, 10);

        // Insert into users
        const [userResult] = await conn.query(
            `INSERT INTO users (login_id, name, password_hash, role, is_default_password)
       VALUES (?, ?, ?, 'student', TRUE)`,
            [login_id, name, passwordHash]
        );

        const userId = userResult.insertId;

        // Insert into students
        await conn.query(
            `INSERT INTO students (user_id, reg_number, email, department, session, phone)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, reg_number, email, department || null, session || null, phone || null]
        );

        await conn.commit();
        res.status(201).json({ message: 'Student account created successfully', userId });

    } catch (err) {
        await conn.rollback();
        res.status(500).json({ message: 'Server error', error: err.message });
    } finally {
        conn.release();
    }
};