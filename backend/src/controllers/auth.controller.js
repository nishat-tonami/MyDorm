import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sendMail } from '../utils/mailer.js';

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

        if (!user.is_active) {
            return res.status(403).json({
                message: 'Account has been deactivated'
            });
        }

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
            is_default_password: user.is_default_password,
            mustChangePassword: user.is_default_password
        });

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

export const requestOtp = async (req, res) => {
    const userId = req.user.id;

    try {
        const [userRows] = await pool.query(
            'SELECT is_default_password, email FROM users WHERE id = ?',
            [userId]
        );

        if (userRows.length === 0)
            return res.status(404).json({ message: 'User not found' });

        if (!userRows[0].is_default_password)
            return res.status(400).json({ message: 'Password has already been changed' });

        const email = userRows[0].email;

        const [existing] = await pool.query(
            `SELECT id FROM otp_verifications
             WHERE user_id = ? AND used = FALSE AND expires_at > NOW()
             LIMIT 1`,
            [userId]
        );

        if (existing.length > 0)
            return res.status(429).json({
                message: 'An OTP has already been sent. Please wait for it to expire.'
            });

        const otp = crypto.randomInt(100000, 1000000).toString();
        const otpHash = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await pool.query(
            `INSERT INTO otp_verifications (user_id, otp_hash, expires_at) VALUES (?, ?, ?)`,
            [userId, otpHash, expiresAt]
        );

        await sendMail(
            email,
            'MyDorm — Your OTP',
            `Your OTP is ${otp}. It expires in 10 minutes. Do not share it with anyone.`
        );

        res.status(200).json({ message: 'OTP sent to your email' });

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

export const changePassword = async (req, res) => {
    const userId = req.user.id;
    const { otp, new_password } = req.body;

    if (!otp || !new_password) {
        return res.status(400).json({
            message: 'OTP and new password are required'
        });
    }

    if (new_password.length < 6) {
        return res.status(400).json({
            message: 'Password must be at least 6 characters'
        });
    }

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [userRows] = await conn.query(
            'SELECT is_default_password FROM users WHERE id = ?',
            [userId]
        );

        if (userRows.length === 0) {
            await conn.rollback();

            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (!userRows[0].is_default_password) {
            await conn.rollback();

            return res.status(400).json({
                message: 'Password has already been changed'
            });
        }

        const [rows] = await conn.query(
            `
            SELECT *
            FROM otp_verifications
            WHERE user_id = ?
              AND used = FALSE
              AND expires_at > NOW()
            ORDER BY created_at DESC
            LIMIT 1
            `,
            [userId]
        );

        if (rows.length === 0) {
            await conn.rollback();

            return res.status(400).json({
                message: 'OTP is invalid or has expired'
            });
        }

        const otpRecord = rows[0];

        const match = await bcrypt.compare(
            otp,
            otpRecord.otp_hash
        );

        if (!match) {
            await conn.rollback();

            return res.status(400).json({
                message: 'OTP is invalid or has expired'
            });
        }

        const newHash = await bcrypt.hash(
            new_password,
            10
        );

        await conn.query(
            `
            UPDATE users
            SET
                password_hash = ?,
                is_default_password = FALSE
            WHERE id = ?
            `,
            [newHash, userId]
        );

        await conn.query(
            ` UPDATE otp_verifications
              SET used = TRUE
              WHERE user_id = ?`,
            [userId]
        );

        await conn.commit();

        res.status(200).json({
            message: 'Password changed successfully'
        });

    } catch (err) {
        await conn.rollback();

        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    } finally {
        conn.release();
    }
};

export const updatePassword = async (req, res) => {
    const userId = req.user.id;
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
        return res.status(400).json({
            message: 'Current password and new password are required'
        });
    }

    if (new_password.length < 6) {
        return res.status(400).json({
            message: 'Password must be at least 6 characters'
        });
    }

    if (current_password === new_password) {
        return res.status(400).json({
            message: 'New password must be different from current password'
        });
    }

    try {
        const [rows] = await pool.query(
            `
            SELECT password_hash, is_default_password
            FROM users
            WHERE id = ?
            `,
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const user = rows[0];

        if (user.is_default_password) {
            return res.status(400).json({
                message: 'You must complete the first-time password change process'
            });
        }

        const passwordMatches = await bcrypt.compare(
            current_password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(400).json({
                message: 'Current password is incorrect'
            });
        }

        const newHash = await bcrypt.hash(
            new_password,
            10
        );

        await pool.query(
            `
            UPDATE users
            SET password_hash = ?
            WHERE id = ?
            `,
            [newHash, userId]
        );

        res.status(200).json({
            message: 'Password updated successfully'
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};

export const forgotPassword = async (req, res) => {
    const { login_id } = req.body;

    if (!login_id)
        return res.status(400).json({ message: 'login_id is required' });

    try {
        const [userRows] = await pool.query(
            'SELECT id, name, email, is_active FROM users WHERE login_id = ?',
            [login_id]
        );

    
        if (userRows.length === 0 || !userRows[0].is_active) {
            return res.status(200).json({
                message: 'If an account with this login_id exists, an OTP has been sent to the registered email'
            });
        }

        const user = userRows[0];

        const [existing] = await pool.query(
            `SELECT id FROM otp_verifications
             WHERE user_id = ? AND used = FALSE AND expires_at > NOW()
             LIMIT 1`,
            [user.id]
        );

        if (existing.length > 0)
            return res.status(429).json({
                message: 'An OTP has already been sent. Please wait for it to expire before requesting another.'
            });

        const otp = crypto.randomInt(100000, 1000000).toString();
        const otpHash = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await pool.query(
            `INSERT INTO otp_verifications (user_id, otp_hash, expires_at) VALUES (?, ?, ?)`,
            [user.id, otpHash, expiresAt]
        );

        await sendMail(
            user.email,
            'MyDorm — Password Reset OTP',
            `Dear ${user.name},\n\nYou requested a password reset for your MyDorm account.\n\nYour OTP is: ${otp}\n\nThis OTP expires in 10 minutes. Do not share it with anyone.\n\nIf you did not request this, please ignore this email.\n\nRegards,\nMyDorm Administration`
        );

        res.status(200).json({
            message: 'If an account with this login_id exists, an OTP has been sent to the registered email'
        });

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};


export const resetPassword = async (req, res) => {
    const { login_id, otp, new_password } = req.body;

    if (!login_id || !otp || !new_password)
        return res.status(400).json({ message: 'login_id, otp and new_password are required' });

    if (new_password.length < 6)
        return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [userRows] = await conn.query(
            'SELECT id, is_active FROM users WHERE login_id = ?',
            [login_id]
        );

        if (userRows.length === 0 || !userRows[0].is_active) {
            await conn.rollback();
            return res.status(400).json({ message: 'Invalid request' });
        }

        const userId = userRows[0].id;


        const [otpRows] = await conn.query(
            `SELECT * FROM otp_verifications
             WHERE user_id = ? AND used = FALSE AND expires_at > NOW()
             ORDER BY created_at DESC
             LIMIT 1`,
            [userId]
        );

        if (otpRows.length === 0) {
            await conn.rollback();
            return res.status(400).json({ message: 'OTP is invalid or has expired' });
        }

        const otpRecord = otpRows[0];


        const match = await bcrypt.compare(otp, otpRecord.otp_hash);
        if (!match) {
            await conn.rollback();
            return res.status(400).json({ message: 'OTP is invalid or has expired' });
        }

  
        const newHash = await bcrypt.hash(new_password, 10);


        await conn.query(
            `UPDATE users SET password_hash = ? WHERE id = ?`,
            [newHash, userId]
        );

        await conn.query(
            `UPDATE otp_verifications SET used = TRUE WHERE id = ?`,
            [otpRecord.id]
        );

        await conn.commit();

        res.status(200).json({ message: 'Password reset successfully. You can now log in with your new password.' });

    } catch (err) {
        await conn.rollback();
        res.status(500).json({ message: 'Server error', error: err.message });
    } finally {
        conn.release();
    }
};