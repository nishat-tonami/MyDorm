import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer '))
        return res.status(401).json({ message: 'No token provided' });

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const [rows] = await pool.query(
            `SELECT id, role, is_active
     FROM users
     WHERE id = ?`,
            [decoded.userId]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                message: 'Invalid token'
            });
        }

        if (!rows[0].is_active) {
            return res.status(403).json({
                message: 'Account has been deactivated'
            });
        }

        req.user = {
            id: rows[0].id,
            role: rows[0].role
        };

        next();

    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};

export const requireRole = (role) => (req, res, next) => {
    if (req.user.role !== role)
        return res.status(403).json({ message: 'Access denied' });
    next();
};

export const requirePasswordChanged = async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            'SELECT is_default_password FROM users WHERE id = ?',
            [req.user.id]
        );

        if (rows.length === 0)
            return res.status(404).json({ message: 'User not found' });

        if (rows[0].is_default_password) {
            return res.status(403).json({
                message: 'You must change your default password first'
            });
        }

        next();

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};