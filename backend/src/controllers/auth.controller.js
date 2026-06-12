import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import transporter from '../config/email.js';

export const login = async (req, res) => {
    const { login_id, password } = req.body;

    if (!login_id || !password)
        return res.status(400).json({ message: 'login_id and password are required' });

    try {
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE login_id = ?',
            [login_id]
        );

        if (rows.length === 0)
            return res.status(401).json({ message: 'Invalid credentials' });

        const user = rows[0];
        const match = await bcrypt.compare(password, user.password_hash);

        if (!match)
            return res.status(401).json({ message: 'Invalid credentials' });

        const token = jwt.sign(
            { id: user.id, role: user.role, is_default_password: user.is_default_password },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            role: user.role,
            is_default_password: user.is_default_password
        });

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

export const requestOtp = async (req, res) => {
    const userId = req.user.id;

    try {
        // Get student email
        const [rows] = await pool.query(
            'SELECT email FROM students WHERE user_id = ?',
            [userId]
        );

        if (rows.length === 0)
            return res.status(404).json({ message: 'Student record not found' });

        const email = rows[0].email;

        // Generate 6-digit OTP
        const otp = crypto.randomInt(100000, 999999).toString();
        const otpHash = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Store in DB
        await pool.query(
            'INSERT INTO otp_verifications (user_id, otp_hash, expires_at) VALUES (?, ?, ?)',
            [userId, otpHash, expiresAt]
        );

        // Send email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'MyDorm — Your OTP',
            text: `Your OTP is ${otp}. It expires in 10 minutes. Do not share it with anyone.`
        });

        res.json({ message: 'OTP sent to your email' });

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

export const changePassword = async (req, res) => {
    const userId = req.user.id;
    const { otp, new_password } = req.body;

    if (!otp || !new_password)
        return res.status(400).json({ message: 'OTP and new password are required' });

    if (new_password.length < 6)
        return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        // Get latest unused unexpired OTP
        const [rows] = await conn.query(
            `SELECT * FROM otp_verifications 
       WHERE user_id = ? AND used = FALSE AND expires_at > NOW()
       ORDER BY created_at DESC LIMIT 1`,
            [userId]
        );

        if (rows.length === 0)
            return res.status(400).json({ message: 'OTP is invalid or has expired' });

        const otpRecord = rows[0];
        const match = await bcrypt.compare(otp, otpRecord.otp_hash);

        if (!match) {
            await conn.rollback();
            return res.status(400).json({ message: 'OTP is invalid or has expired' });
        }

        const newHash = await bcrypt.hash(new_password, 10);

        // Update password + mark OTP used — same transaction
        await conn.query(
            'UPDATE users SET password_hash = ?, is_default_password = FALSE WHERE id = ?',
            [newHash, userId]
        );

        await conn.query(
            'UPDATE otp_verifications SET used = TRUE WHERE id = ?',
            [otpRecord.id]
        );

        await conn.commit();
        res.json({ message: 'Password changed successfully' });

    } catch (err) {
        await conn.rollback();
        res.status(500).json({ message: 'Server error', error: err.message });
    } finally {
        conn.release();
    }
};