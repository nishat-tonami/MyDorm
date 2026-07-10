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
    const loginId = String(req.body.login_id ?? '').trim()
    const name = String(req.body.name ?? '').trim()
    const regNumber = String(req.body.reg_number ?? '').trim()
    const email = String(req.body.email ?? '').trim().toLowerCase()
    const department = String(req.body.department ?? '').trim()
    const session = String(req.body.session ?? '').trim()
    const phone = String(req.body.phone ?? '').trim()

    if (
        !loginId ||
        !name ||
        !regNumber ||
        !email ||
        !department ||
        !session ||
        !phone
    ) {
        return res.status(400).json({
            message:
                'login_id, name, reg_number, email, department, session and phone are required',
        })
    }

    const emailIsValid =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

    if (!emailIsValid) {
        return res.status(400).json({
            message: 'A valid email address is required',
        })
    }

    const connection = await pool.getConnection()

    try {
        await connection.beginTransaction()

        const [existingUsers] = await connection.query(
            `
            SELECT id, login_id, email
            FROM users
            WHERE login_id = ? OR email = ?
            LIMIT 1
            `,
            [loginId, email]
        )

        if (existingUsers.length > 0) {
            await connection.rollback()

            if (existingUsers[0].login_id === loginId) {
                return res.status(409).json({
                    message: 'login_id already exists',
                })
            }

            return res.status(409).json({
                message: 'Email already exists',
            })
        }

        const [existingStudents] = await connection.query(
            `
            SELECT id
            FROM students
            WHERE reg_number = ?
            LIMIT 1
            `,
            [regNumber]
        )

        if (existingStudents.length > 0) {
            await connection.rollback()

            return res.status(409).json({
                message: 'Registration number already exists',
            })
        }

        const passwordHash = await bcrypt.hash(
            regNumber,
            10
        )

        const [userResult] = await connection.query(
            `
            INSERT INTO users (
                login_id,
                name,
                email,
                password_hash,
                role,
                is_default_password
            )
            VALUES (?, ?, ?, ?, 'student', TRUE)
            `,
            [
                loginId,
                name,
                email,
                passwordHash,
            ]
        )

        await connection.query(
            `
            INSERT INTO students (
                user_id,
                reg_number,
                department,
                session,
                phone
            )
            VALUES (?, ?, ?, ?, ?)
            `,
            [
                userResult.insertId,
                regNumber,
                department,
                session,
                phone,
            ]
        )

        await connection.commit()

        return res.status(201).json({
            message: 'Student account created successfully',
            userId: userResult.insertId,
        })
    } catch (error) {
        await connection.rollback()

        console.error(
            'Create student error:',
            error
        )

        return res.status(500).json({
            message: 'Server error',
        })
    } finally {
        connection.release()
    }
}

export const getApplications = async (req, res) => {
    try {
        const { status, sort } = req.query;

        const statusList = status ? status.split(',').map(s => s.trim()) : [];

        const invalidStatus = statusList.find(s => !APPLICATION_STATUSES.includes(s));

        if (invalidStatus) {
            return res.status(400).json({
                message: `Invalid status "${invalidStatus}". Allowed values: ${APPLICATION_STATUSES.join(', ')}`
            });
        }

        const sortDirection = sort === 'asc' ? 'ASC' : 'DESC'; // whitelist, default DESC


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
                u.email,
                u.name
            FROM applications a
            JOIN students s
                ON a.student_id = s.id
            JOIN users u
                ON s.user_id = u.id
        `;

        const params = [];

        if (statusList.length > 0) {
            query += ` WHERE a.status IN (?)`;
            params.push(statusList);
        }

        query += ` ORDER BY a.applied_at ${sortDirection}`;

        const [applications] = await pool.query(query, params);

        const formattedApplications = applications.map(app => {
            if (app.status !== 'rejected') {
                delete app.rejection_reason;
            }
            return app;
        });

        res.status(200).json(formattedApplications);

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
                u.email,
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

        if (status === 'approved') {
            const subject = 'Dorm Seat Application Approved';

            const text = `
Dear ${application.name},

Good news! Your dorm seat application has been approved.

You will receive another email once a bed has been allocated to you.

Regards,
MyDorm Administration
`;
            await sendMail(application.email, subject, text);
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

export const getStudentDetails = async (req, res) => {
    try {
        const { regNumber } = req.params;

        // find student
        const [students] = await pool.query(`SELECT
    u.id AS user_id,
    u.name,
    u.role,
    u.is_active,
    s.id AS student_id,
    s.reg_number,
    u.email,
    s.department,
    s.session,
    s.phone
FROM students s
JOIN users u
    ON s.user_id = u.id
WHERE s.reg_number = ?`, [regNumber]);

        if (students.length === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        const student = students[0];

        // current allocation
        const [currentAllocations] = await pool.query(`SELECT
    a.id AS allocation_id,
    a.start_date,
    b.name AS building,
    bl.name AS block,
    r.room_number,
    bd.bed_number
FROM allocations a
JOIN beds bd
    ON a.bed_id = bd.id
JOIN rooms r
    ON bd.room_id = r.id
JOIN blocks bl
    ON r.block_id = bl.id
JOIN buildings b
    ON bl.building_id = b.id
WHERE a.student_id = ?
AND a.status = 'active'
LIMIT 1`, [student.student_id]);

        const currentAllocation =
            currentAllocations.length > 0
                ? currentAllocations[0]
                : null;

        // applications

        const [applications] = await pool.query(`SELECT  id,
    status,
    rejection_reason,
    applied_at
FROM applications
WHERE student_id = ?
ORDER BY applied_at DESC`, [student.student_id]);

        const formattedApplications = applications.map(app => {
            if (app.status !== 'rejected') {
                delete app.rejection_reason;
            }

            return app;
        });

        // room changes

        const [roomChangeRequests] = await pool.query(`SELECT
    id,
    reason,
    status,
    created_at
FROM room_change_requests
WHERE student_id = ?
ORDER BY created_at DESC`, [student.student_id]);


        // complaints

        const [complaints] = await pool.query(`SELECT id,
    subject,
    description,
    status,
    created_at
FROM complaints
WHERE student_id = ?
ORDER BY created_at DESC`, [student.student_id]);


        return res.status(200).json({
            student,
            currentAllocation,
            applications: formattedApplications,
            roomChangeRequests,
            complaints
        });

    } catch (err) {
        return res.status(500).json({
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

        // Get application + student email/name for the eventual email
        const [applications] = await conn.query(
            `
            SELECT
                a.id,
                a.status,
                a.student_id,
                u.email,
                u.name
            FROM applications a
            JOIN students s ON a.student_id = s.id
            JOIN users u    ON s.user_id    = u.id
            WHERE a.id = ?
            FOR UPDATE
            `,
            [applicationId]
        );

        if (applications.length === 0) {
            await conn.rollback();
            return res.status(404).json({ message: 'Application not found' });
        }

        const application = applications[0];

        if (application.status !== 'approved') {
            await conn.rollback();
            return res.status(400).json({ message: 'Only approved applications can be allocated' });
        }

        // Lock bed row, get bed + room + block + building info for email
        const [beds] = await conn.query(
            `
            SELECT bd.id, bd.bed_number, r.room_number, bl.name AS block, b.name AS building
            FROM beds bd
            JOIN rooms r   ON bd.room_id  = r.id
            JOIN blocks bl ON r.block_id  = bl.id
            JOIN buildings b ON bl.building_id = b.id
            WHERE bd.id = ? AND bd.status = 'available'
            FOR UPDATE
            `,
            [bed_id]
        );

        if (beds.length === 0) {
            await conn.rollback();
            return res.status(409).json({ message: 'Bed is not available' });
        }
        const bed = beds[0];

        await conn.query(
            `INSERT INTO allocations (student_id, bed_id, status, start_date)
             VALUES (?, ?, 'active', ?)`,
            [application.student_id, bed_id, start_date]
        );

        await conn.query(
            `UPDATE beds SET status = 'occupied' WHERE id = ?`,
            [bed_id]
        );

        await conn.query(
            `UPDATE applications SET status = 'allocated' WHERE id = ?`,
            [applicationId]
        );

        await conn.commit();

        try {
            await sendMail(
                application.email,
                'Dorm Seat Allocated',
                `Dear ${application.name},\n\nA bed has been allocated to you.\n\nDetails:\nBuilding: ${bed.building}\nBlock: ${bed.block}\nRoom: ${bed.room_number}\nBed: ${bed.bed_number}\nStart Date: ${start_date}\n\nRegards,\nMyDorm Administration`
            );
        } catch (mailErr) {
            console.error('Allocation email failed:', mailErr.message);
        }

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
        res.status(500).json({ message: 'Server error', error: err.message });
    } finally {
        conn.release();
    }
};

export const promoteWaitlistedApplication = async (req, res) => {
    const { id } = req.params;
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [applications] = await conn.query(
            `
            SELECT id, status
            FROM applications
            WHERE id = ?
            FOR UPDATE
            `,
            [id]
        );

        if (applications.length === 0) {
            await conn.rollback();
            return res.status(404).json({
                message: 'Application not found'
            });
        }

        if (applications[0].status !== 'waitlisted') {
            await conn.rollback();
            return res.status(400).json({
                message: 'Only waitlisted applications can be promoted'
            });
        }

        // Locks an available bed row during this transaction,it checks that at least one bed is available
        // but it does not reserve that bed.
        const [availableBeds] = await conn.query(
            `
            SELECT id
            FROM beds
            WHERE status = 'available'
            LIMIT 1
            FOR UPDATE
            `
        );

        if (availableBeds.length === 0) {
            await conn.rollback();
            return res.status(409).json({
                message: 'No beds available. Cannot promote waitlisted application at this time.'
            });
        }

        await conn.query(
            `
            UPDATE applications
            SET status = 'pending'
            WHERE id = ?
            `,
            [id]
        );

        await conn.commit();

        return res.json({
            message: 'Application promoted to pending successfully'
        });

    } catch (err) {
        await conn.rollback();

        return res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    } finally {
        conn.release();
    }
};

export const searchStudents = async (req, res) => {
    try {
        const { department, session, regNumber } = req.query;

        let query = `
            SELECT
                s.id AS student_id,
                s.reg_number,
                s.department,
                s.session,
                s.phone,
                u.name,
                u.email,
                u.is_active
            FROM students s
            JOIN users u ON s.user_id = u.id
            WHERE 1=1
        `;

        const params = [];

        if (department) {
            query += ` AND s.department LIKE ?`;
            params.push(`%${department}%`);
        }

        if (session) {
            query += ` AND s.session = ?`;
            params.push(session);
        }

        if (regNumber) {
            query += ` AND s.reg_number = ?`;
            params.push(regNumber);
        }

        const [students] = await pool.query(query, params);

        res.status(200).json(students);

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

export const deleteStudent = async (req, res) => {
    const { id } = req.params;
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [students] = await conn.query(
            `SELECT s.id, s.user_id, u.name, u.is_active
             FROM students s
             JOIN users u ON s.user_id = u.id
             WHERE s.id = ?`,
            [id]
        );

        if (students.length === 0) {
            await conn.rollback();
            return res.status(404).json({ message: 'Student not found' });
        }

        const student = students[0];

        if (!student.is_active) {
            await conn.rollback();
            return res.status(400).json({ message: 'Student account is already deactivated' });
        }

        // Check for active allocation
        const [allocations] = await conn.query(
            `SELECT id, bed_id FROM allocations 
             WHERE student_id = ? AND status = 'active'`,
            [student.id]
        );

        if (allocations.length > 0) {
            const allocation = allocations[0];

            // Close the allocation
            await conn.query(
                `UPDATE allocations 
                 SET status = 'inactive', end_date = CURDATE() 
                 WHERE id = ?`,
                [allocation.id]
            );

            // Free the bed
            await conn.query(
                `UPDATE beds SET status = 'available' WHERE id = ?`,
                [allocation.bed_id]
            );
        }

        // Deactivate the account
        await conn.query(
            `UPDATE users SET is_active = FALSE WHERE id = ?`,
            [student.user_id]
        );

        await conn.commit();

        res.status(200).json({
            message: 'Student account deactivated successfully'
        });

    } catch (err) {
        await conn.rollback();
        res.status(500).json({ message: 'Server error', error: err.message });
    } finally {
        conn.release();
    }
};
