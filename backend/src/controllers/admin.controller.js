import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import { sendMail } from '../utils/mailer.js';

const APPLICATION_STATUSES = [
    'pending',
    'approved',
    'rejected',
    'allocated',
    'waitlisted'
];

const REVIEWABLE_STATUSES = [
    'approved',
    'rejected'
];

export const createStudent = async (req, res) => {
    const {
        login_id,
        name,
        reg_number,
        email,
        department,
        session,
        phone
    } = req.body;

    if (!login_id || !name || !reg_number || !email) {
        return res.status(400).json({
            message: 'login_id, name, reg_number and email are required'
        });
    }

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [existing] = await conn.query(
            'SELECT id FROM users WHERE login_id = ?',
            [login_id]
        );

        if (existing.length > 0) {
            await conn.rollback();

            return res.status(409).json({
                message: 'login_id already exists'
            });
        }

        const passwordHash = await bcrypt.hash(reg_number, 10);

        const [userResult] = await conn.query(
            `
            INSERT INTO users
                (login_id, name, password_hash, role, is_default_password)
            VALUES
                (?, ?, ?, 'student', TRUE)
            `,
            [login_id, name, passwordHash]
        );

        const userId = userResult.insertId;

        await conn.query(
            `
            INSERT INTO students
                (user_id, reg_number, email, department, session, phone)
            VALUES
                (?, ?, ?, ?, ?, ?)
            `,
            [
                userId,
                reg_number,
                email,
                department || null,
                session || null,
                phone || null
            ]
        );

        await conn.commit();

        res.status(201).json({
            message: 'Student account created successfully',
            userId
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

export const getApplications = async (req, res) => {
    try {
        const { status } = req.query;

        if (status && !APPLICATION_STATUSES.includes(status)) {
            return res.status(400).json({
                message: `Invalid status. Allowed values: ${APPLICATION_STATUSES.join(', ')}`
            });
        }

        let query = `
            SELECT
                a.id,
                a.status,
                a.rejection_reason,
                a.applied_at,
                s.id AS student_id,
                s.reg_number,
                s.department,
                s.session,
                s.email,
                u.name
            FROM applications a
            JOIN students s
                ON a.student_id = s.id
            JOIN users u
                ON s.user_id = u.id
        `;

        const params = [];

        if (status) {
            query += ` WHERE a.status = ?`;
            params.push(status);
        }

        query += ` ORDER BY a.applied_at DESC`;

        const [applications] = await pool.query(query, params);

        res.status(200).json(applications);

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};

export const reviewApplication = async (req, res) => {
    const { id } = req.params;
    const { status, reason } = req.body;

    if (!REVIEWABLE_STATUSES.includes(status)) {
        return res.status(400).json({
            message: 'Status must be approved or rejected'
        });
    }

    const rejectionReason = reason?.trim();

    if (status === 'rejected' && !rejectionReason) {
        return res.status(400).json({
            message: 'Rejection reason is required'
        });
    }

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [applications] = await conn.query(
            `
            SELECT
                a.id,
                a.status,
                s.email,
                s.reg_number,
                u.name
            FROM applications a
            JOIN students s
                ON a.student_id = s.id
            JOIN users u
                ON s.user_id = u.id
            WHERE a.id = ?
            `,
            [id]
        );

        if (applications.length === 0) {
            await conn.rollback();

            return res.status(404).json({
                message: 'Application not found'
            });
        }

        const application = applications[0];

        if (application.status !== 'pending') {
            await conn.rollback();

            return res.status(400).json({
                message: 'Only pending applications can be reviewed'
            });
        }

        await conn.query(
            `
            UPDATE applications
            SET
                status = ?,
                rejection_reason = ?
            WHERE id = ?
            `,
            [
                status,
                status === 'rejected'
                    ? rejectionReason
                    : null,
                id
            ]
        );

        if (status === 'rejected') {
            const subject = 'Dorm Seat Application Rejected';

            const text = `
Dear ${application.name},

We regret to inform you that your dorm seat application has been rejected.

Reason:
${rejectionReason}

Please contact the dorm office if you need further clarification.

Regards,
MyDorm Administration
`;

            await sendMail(
                application.email,
                subject,
                text
            );
        }

        await conn.commit();

        res.status(200).json({
            message:
                status === 'approved'
                    ? 'Application approved successfully'
                    : 'Application rejected successfully'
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

export const deleteStudent = async (req, res) => {
    const { id } = req.params;

    try {
        const [students] = await pool.query(
            `
            SELECT
                s.id,
                s.user_id,
                u.name,
                u.is_active
            FROM students s
            JOIN users u
                ON s.user_id = u.id
            WHERE s.id = ?
            `,
            [id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        const student = students[0];

        if (!student.is_active) {
            return res.status(400).json({
                message: 'Student account is already deactivated'
            });
        }

        await pool.query(
            `
            UPDATE users
            SET is_active = FALSE
            WHERE id = ?
            `,
            [student.user_id]
        );

        res.status(200).json({
            message: 'Student account deactivated successfully'
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};

export const allocateBed = async (req, res) => {
    const applicationId = req.params.id;
    const { bed_id, start_date } = req.body;

    if (!bed_id || !start_date) {
        return res.status(400).json({
            message: 'bed_id and start_date are required'
        });
    }

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        // Get application
        const [applications] = await conn.query(
            `
            SELECT
                a.id,
                a.status,
                a.student_id
            FROM applications a
            WHERE a.id = ?
            FOR UPDATE
            `,
            [applicationId]
        );

        if (applications.length === 0) {
            await conn.rollback();

            return res.status(404).json({
                message: 'Application not found'
            });
        }

        const application = applications[0];

        if (application.status !== 'approved') {
            await conn.rollback();

            return res.status(400).json({
                message: 'Only approved applications can be allocated'
            });
        }

        // Lock bed row
        const [beds] = await conn.query(
            `
            SELECT *
            FROM beds
            WHERE id = ?
            AND status = 'available'
            FOR UPDATE
            `,
            [bed_id]
        );

        if (beds.length === 0) {
            await conn.rollback();

            return res.status(409).json({
                message: 'Bed is not available'
            });
        }

        // Create allocation
        await conn.query(
            `
            INSERT INTO allocations
                (student_id, bed_id, status, start_date)
            VALUES
                (?, ?, 'active', ?)
            `,
            [
                application.student_id,
                bed_id,
                start_date
            ]
        );

        // Mark bed occupied
        await conn.query(
            `
            UPDATE beds
            SET status = 'occupied'
            WHERE id = ?
            `,
            [bed_id]
        );

        // Mark application allocated
        await conn.query(
            `
            UPDATE applications
            SET status = 'allocated'
            WHERE id = ?
            `,
            [applicationId]
        );

        await conn.commit();
        res.status(200).json({
            message: 'Bed allocated successfully',
            allocation: {
                student_id: application.student_id,
                bed_id,
                start_date
            }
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