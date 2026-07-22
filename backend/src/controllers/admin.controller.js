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
    'rejected',
    'waitlisted'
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
            WHERE a.status != 'allocated'
        `;

        const params = [];

        if (statusList.length > 0) {
            query += ` AND a.status IN (?)`;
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
            message: 'Status must be approved, rejected, or waitlisted'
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

        if (status === 'waitlisted') {
            const subject = 'Dorm Seat Application Waitlisted';

            const text = `
Dear ${application.name},

Your dorm seat application has been placed on the waiting list.

This means there are currently no seats available for allocation. If a seat becomes available, your application may be promoted for review.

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

        const messages = {
            approved: 'Application approved successfully',
            rejected: 'Application rejected successfully',
            waitlisted: 'Application waitlisted successfully'
        };

        res.status(200).json({
            message: messages[status]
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

export const getApplicationDetails = async (req, res) => {
    const { id } = req.params;

    try {
        const [rows] = await pool.query(
            `
            SELECT
                a.id,
                a.status,
                a.rejection_reason,
                a.applied_at,
                a.updated_at,

                u.name,
                u.email,

                s.reg_number,
                s.department,
                s.session,
                s.phone,

                ai.father_name,
                ai.father_phone,
                ai.mother_name,
                ai.mother_phone,

                ai.guardian_name,
                ai.guardian_relation,
                ai.guardian_phone,

                ai.present_address,
                ai.permanent_address,

                ai.blood_group,
                ai.medical_condition,
                ai.declaration_accepted,

                al.bed_id AS allocated_bed_id

            FROM applications a

            JOIN students s
                ON a.student_id = s.id

            JOIN users u
                ON s.user_id = u.id

            JOIN application_infos ai
                ON ai.application_id = a.id

            LEFT JOIN allocations al
                ON al.student_id = s.id
                AND al.status = 'active'

            WHERE a.id = ?
            `,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const application = rows[0];

        return res.status(200).json({
            id: application.id,
            status: application.status,
            rejection_reason: application.rejection_reason,
            applied_at: application.applied_at,
            updated_at: application.updated_at,
            allocated_bed_id: application.allocated_bed_id,

            student: {
                name: application.name,
                email: application.email,
                reg_number: application.reg_number,
                department: application.department,
                session: application.session,
                phone: application.phone
            },

            applicationInfo: {
                father_name: application.father_name,
                father_phone: application.father_phone,
                mother_name: application.mother_name,
                mother_phone: application.mother_phone,

                guardian_name: application.guardian_name,
                guardian_relation: application.guardian_relation,
                guardian_phone: application.guardian_phone,

                present_address: application.present_address,
                permanent_address: application.permanent_address,

                blood_group: application.blood_group,
                medical_condition: application.medical_condition,
                declaration_accepted:
                    application.declaration_accepted
            }
        });
    } catch (err) {
        console.error("Get application details error:", err);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

export const getDormHierarchy = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
    b.id AS building_id,
    b.name AS building_name,
    b.description,
    b.status AS building_status,

    bl.id AS block_id,
    bl.name AS block_name,
    bl.block_prefix,
    bl.status AS block_status,

    r.id AS room_id,
    r.room_number,
    r.floor,
    r.capacity,
    r.status AS room_status,

    bd.id AS bed_id,
    bd.bed_number,
    bd.status AS bed_status

FROM buildings b

LEFT JOIN blocks bl
    ON bl.building_id = b.id

LEFT JOIN rooms r
    ON r.block_id = bl.id

LEFT JOIN beds bd
    ON bd.room_id = r.id

ORDER BY
    b.name,
    bl.name,
    r.floor,
    r.room_number,
    bd.bed_number;
        `);

        const buildings = [];

        for (const row of rows) {
            let building = buildings.find(
                (b) => b.id === row.building_id
            );

            if (!building) {
                building = {
                    id: row.building_id,
                    name: row.building_name,
                    description: row.description,
                    status: row.building_status,
                    blocks: [],
                };

                buildings.push(building);
            }

            if (!row.block_id) continue;

            let block = building.blocks.find(
                (b) => b.id === row.block_id
            );

            if (!block) {
                block = {
                    id: row.block_id,
                    name: row.block_name,
                    block_prefix: row.block_prefix,
                    status: row.block_status,
                    rooms: [],
                };

                building.blocks.push(block);
            }

            if (!row.room_id) continue;

            let room = block.rooms.find(
                (r) => r.id === row.room_id
            );

            if (!room) {
                room = {
                    id: row.room_id,
                    room_number: row.room_number,
                    floor: row.floor,
                    capacity: row.capacity,
                    status: row.room_status,
                    beds: [],
                };

                block.rooms.push(room);
            }

            if (!row.bed_id) continue;

            room.beds.push({
                id: row.bed_id,
                bed_number: row.bed_number,
                status: row.bed_status,
            });
        }

        res.json(buildings);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: "Failed to fetch dorm hierarchy.",
        });
    }
};

export const getBeds = async (req, res) => {
    try {
        const [beds] = await pool.query(
            `
            SELECT
    b.id,
    b.bed_number,
    b.status,

    r.id AS room_id,
    r.room_number,
    r.floor,

    bl.id AS block_id,
    bl.name AS block_name,
    bl.block_prefix,

    bd.id AS building_id,
    bd.name AS building_name

FROM beds b

JOIN rooms r
    ON b.room_id = r.id

JOIN blocks bl
    ON r.block_id = bl.id

JOIN buildings bd
    ON bl.building_id = bd.id

WHERE
    bd.status = 'active'
AND bl.status = 'active'
AND r.status = 'active'

ORDER BY
    bd.name,
    bl.name,
    r.floor,
    r.room_number,
    b.bed_number;
            `
        );

        const buildings = [];

        for (const row of beds) {

            let building = buildings.find(
                b => b.id === row.building_id
            );

            if (!building) {
                building = {
                    id: row.building_id,
                    name: row.building_name,
                    blocks: []
                };

                buildings.push(building);
            }

            let block = building.blocks.find(
                b => b.id === row.block_id
            );

            if (!block) {
                block = {
                    id: row.block_id,
                    name: row.block_name,
                    prefix: row.block_prefix,
                    rooms: []
                };

                building.blocks.push(block);
            }

            let room = block.rooms.find(
                r => r.id === row.room_id
            );

            if (!room) {
                room = {
                    id: row.room_id,
                    room_number: row.room_number,
                    floor: row.floor,
                    beds: []
                };

                block.rooms.push(room);
            }

            room.beds.push({
                id: row.id,
                bed_number: row.bed_number,
                status: row.status
            });
        }

        return res.status(200).json(buildings);
    } catch (err) {
        console.error("Get beds error:", err);

        return res.status(500).json({
            message: "Server error"
        });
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
    const { bed_id } = req.body;
    const start_date = new Date();

    if (!bed_id) {
        return res.status(400).json({
            message: 'bed_id is required'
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

        const [activeAllocations] = await conn.query(
            `SELECT id
             FROM allocations
             WHERE student_id = ? AND status = 'active'
             LIMIT 1
             FOR UPDATE`,
            [application.student_id]
        );

        if (activeAllocations.length > 0) {
            await conn.rollback();
            return res.status(409).json({
                message: 'This student already has an active allocation'
            });
        }

        // Lock bed row, get bed + room + block + building info for email
        const [beds] = await conn.query(
            `
            SELECT bd.id, bd.bed_number, r.room_number, bl.name AS block, b.name AS building
            FROM beds bd
            JOIN rooms r   ON bd.room_id  = r.id
            JOIN blocks bl ON r.block_id  = bl.id
            JOIN buildings b ON bl.building_id = b.id
            WHERE bd.id = ? 
            AND bd.status = 'available'
AND r.status = 'active'
AND bl.status = 'active'
AND b.status = 'active'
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
            SELECT bd.id

FROM beds bd

JOIN rooms r
ON bd.room_id = r.id

JOIN blocks bl
ON r.block_id = bl.id

JOIN buildings b
ON bl.building_id = b.id

WHERE
    bd.status='available'
AND r.status='active'
AND bl.status='active'
AND b.status='active'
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

export const getDashboardOverview = async (req, res) => {
    try {

        const [[stats]] = await pool.query(`
    SELECT
        (SELECT COUNT(*) FROM applications WHERE status = 'pending') AS pendingApplications,
        (SELECT COUNT(*) FROM applications WHERE status = 'waitlisted') AS waitlistedApplications,
        (SELECT COUNT(*) FROM beds WHERE status = 'occupied') AS occupiedBeds,
        (SELECT COUNT(*) FROM beds WHERE status = 'available') AS availableBeds,
        (SELECT COUNT(*) FROM complaints WHERE status = 'pending') AS pendingComplaints,
        (SELECT COUNT(*) FROM complaints WHERE status='in_progress') AS inProgressComplaints,
        (SELECT COUNT(*) FROM room_change_requests WHERE status = 'pending') AS pendingRoomChangeRequests
`);
        const [recentApplications] = await pool.query(`
    SELECT
        a.id,
        u.name,
        s.reg_number,
        a.status,
        a.applied_at
    FROM applications a
    JOIN students s ON a.student_id = s.id
    JOIN users u ON s.user_id = u.id
    ORDER BY a.applied_at DESC
    LIMIT 5
`);
        const [recentComplaints] = await pool.query(`
    SELECT
        c.id,
        u.name,
        s.reg_number,
        c.subject,
        c.status,
        c.created_at
    FROM complaints c
    JOIN students s ON c.student_id = s.id
    JOIN users u ON s.user_id = u.id
    ORDER BY c.created_at DESC
    LIMIT 5
`);

        return res.status(200).json({
            stats,
            recentApplications,
            recentComplaints
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Failed to load dashboard overview',
        });
    }
};