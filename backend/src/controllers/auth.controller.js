import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sendMail } from '../utils/mailer.js';
import { createAndSendOtp } from '../utils/otp.js';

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

        const accessToken = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        const rawRefreshToken = crypto.randomBytes(40).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
        const familyId = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

        await pool.query(
            `INSERT INTO refresh_tokens (user_id, role, token_hash, family_id, status, expires_at, user_agent)
     VALUES (?, ?, ?, ?, 'active', ?, ?)`,
            [user.id, user.role, tokenHash, familyId, expiresAt, req.headers['user-agent']]
        );

        res.cookie('refreshToken', rawRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.json({accessToken,user: {
        id: user.id,
        login_id: user.login_id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_default_password: Boolean(
            user.is_default_password
        ),
        is_active: Boolean(user.is_active),
        created_at: user.created_at
    }
});

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

export const refresh = async (req, res) => {
    const rawToken = req.cookies.refreshToken;

    if (!rawToken) {
        return res.status(401).json({ error: 'No refresh token' });
    }

    let conn;

    try {
        conn = await pool.getConnection();
        const tokenHash = crypto
            .createHash('sha256')
            .update(rawToken)
            .digest('hex');

        await conn.beginTransaction();

        // Lock the presented token row until rotation is complete. This stops
        // two backend requests from both rotating the same active token.
        const [rows] = await conn.query(
            `SELECT
                rt.id AS refresh_token_id,
                rt.user_id,
                rt.family_id,
                rt.status AS token_status,
                rt.expires_at,
                u.login_id,
                u.name,
                u.email,
                u.role,
                u.is_default_password,
                u.is_active,
                u.created_at
             FROM refresh_tokens rt
             JOIN users u ON rt.user_id = u.id
             WHERE rt.token_hash = ?
             FOR UPDATE`,
            [tokenHash]
        );

        const tokenRow = rows[0];

        if (!tokenRow) {
            await conn.rollback();
            res.clearCookie('refreshToken');
            return res.status(401).json({ error: 'Invalid refresh token' });
        }

        if (!tokenRow.is_active) {
            await conn.query(
                `UPDATE refresh_tokens
                 SET status = 'revoked'
                 WHERE family_id = ?`,
                [tokenRow.family_id]
            );
            await conn.commit();

            res.clearCookie('refreshToken');
            return res.status(403).json({
                error: 'Account has been deactivated'
            });
        }

        if (new Date(tokenRow.expires_at) <= new Date()) {
            await conn.query(
                `UPDATE refresh_tokens
                 SET status = 'revoked'
                 WHERE id = ?`,
                [tokenRow.refresh_token_id]
            );
            await conn.commit();

            res.clearCookie('refreshToken');
            return res.status(401).json({
                error: 'Refresh token expired, please log in again'
            });
        }

        if (tokenRow.token_status !== 'active') {
            await conn.query(
                `UPDATE refresh_tokens
                 SET status = 'revoked'
                 WHERE family_id = ?`,
                [tokenRow.family_id]
            );
            await conn.commit();

            res.clearCookie('refreshToken');
            return res.status(401).json({
                error: 'Session compromised, please log in again'
            });
        }

        const newRawToken = crypto.randomBytes(40).toString('hex');
        const newTokenHash = crypto
            .createHash('sha256')
            .update(newRawToken)
            .digest('hex');

        const [rotationResult] = await conn.query(
            `UPDATE refresh_tokens
             SET status = 'rotated'
             WHERE id = ? AND status = 'active'`,
            [tokenRow.refresh_token_id]
        );

        if (rotationResult.affectedRows !== 1) {
            throw new Error('Refresh token rotation conflict');
        }

        await conn.query(
            `INSERT INTO refresh_tokens
             (user_id, role, token_hash, family_id, status, expires_at, user_agent)
             VALUES (?, ?, ?, ?, 'active', ?, ?)`,
            [
                tokenRow.user_id,
                tokenRow.role,
                newTokenHash,
                tokenRow.family_id,
                tokenRow.expires_at,
                req.headers['user-agent']
            ]
        );

        const accessToken = jwt.sign(
            {
                userId: tokenRow.user_id,
                role: tokenRow.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        await conn.commit();

        res.cookie('refreshToken', newRawToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.json({
            accessToken,
            user: {
                id: tokenRow.user_id,
                login_id: tokenRow.login_id,
                name: tokenRow.name,
                email: tokenRow.email,
                role: tokenRow.role,
                is_default_password: Boolean(
                    tokenRow.is_default_password
                ),
                is_active: Boolean(tokenRow.is_active),
                created_at: tokenRow.created_at
            }
        });
    } catch (err) {
        if (conn) {
            try {
                await conn.rollback();
            } catch (rollbackError) {
                console.error(
                    'Refresh rollback failed:',
                    rollbackError.message
                );
            }
        }

        console.error('Refresh failed:', err.message);
        return res.status(500).json({
            message: 'Server error'
        });
    } finally {
        conn?.release();
    }
};

export const logout = async (req, res) => {
    const rawToken = req.cookies.refreshToken;

    if (!rawToken) {
        res.clearCookie('refreshToken');
        return res.json({ message: 'Logged out successfully' });
    }

    try {
        const tokenHash = crypto
            .createHash('sha256')
            .update(rawToken)
            .digest('hex');

        await pool.query(
            `UPDATE refresh_tokens
         SET status = 'revoked'
         WHERE token_hash = ?`,
            [tokenHash]
        );

        res.clearCookie('refreshToken');

        return res.json({ message: 'Logged out successfully' });

    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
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

        await createAndSendOtp({
            userId,
            email,
            subject: 'MyDorm Account Activation OTP',
            message: 'Use the following OTP to activate your account.'
        });

        return res.status(200).json({
            message: 'OTP sent successfully'
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            message:
                err.status
                    ? err.message
                    : 'Internal server error'
        });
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
        res.status(err.status || 500).json({
            message: err.message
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

        await createAndSendOtp({
            userId: user.id,
            email: user.email,
            subject: 'MyDorm Password Reset OTP',
            message: 'Use the following OTP to reset your password.'
        });

        return res.status(200).json({
            message: 'OTP sent successfully'
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            message:
                err.status
                    ? err.message
                    : 'Internal server error'
        });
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
        return res.status(err.status || 500).json({
            message:
                err.status
                    ? err.message
                    : 'Internal server error'
        });
    } finally {
        conn.release();
    }
};