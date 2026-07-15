import pool from '../config/db.js';

export const getMyAllocation = async (req, res) => {
  try {
    const [studentRows] = await pool.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );
    if (studentRows.length === 0)
      return res.status(404).json({ message: 'Student record not found' });

    const studentId = studentRows[0].id;

    const [rows] = await pool.query(
      `SELECT al.id AS allocation_id, al.start_date,
              b.bed_number, ro.room_number, ro.floor,
              bl.block_prefix, bu.name AS building_name
       FROM allocations al
       JOIN beds b       ON al.bed_id      = b.id
       JOIN rooms ro     ON b.room_id      = ro.id
       JOIN blocks bl    ON ro.block_id    = bl.id
       JOIN buildings bu ON bl.building_id = bu.id
       WHERE al.student_id = ? AND al.status = 'active'`,
      [studentId]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: 'No active allocation found' });

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const getAllocations = async (req, res) => {
  try {
    const {
      search = "",
      building = "",
      department = "",
      session = "",
      status = "",
      view = "current",
      page = 1,
      limit = 10,
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    let whereClause = "WHERE 1=1";
    const params = [];

    if (search) {
      whereClause += `
                AND (
                    u.name LIKE ?
                    OR s.reg_number LIKE ?
                )
            `;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (building) {
      whereClause += " AND b.id = ?";
      params.push(building);
    }

    if (department) {
      whereClause += " AND s.department = ?";
      params.push(department);
    }

    if (session) {
      whereClause += " AND s.session = ?";
      params.push(session);
    }

    if (status) {
      whereClause += " AND a.status = ?";
      params.push(status);
    }

    if (view === "current") {
      whereClause += " AND a.status='active'";
    } else if (view === "history") {
      whereClause += " AND a.status='inactive'";
    }

    const dataQuery = `
            SELECT
                a.id,
                a.status,
                a.start_date,
                a.end_date,

                u.name,

                s.reg_number,
                s.department,
                s.session,

                b.id AS building_id,
                b.name AS building_name,

                bl.id AS block_id,
                bl.name AS block_name,

                r.id AS room_id,
                r.room_number,

                bd.id AS bed_id,
                bd.bed_number

            FROM allocations a

            JOIN students s
                ON a.student_id = s.id

            JOIN users u
                ON s.user_id = u.id

            JOIN beds bd
                ON a.bed_id = bd.id

            JOIN rooms r
                ON bd.room_id = r.id

            JOIN blocks bl
                ON r.block_id = bl.id

            JOIN buildings b
                ON bl.building_id = b.id

            ${whereClause}

            ORDER BY
                a.status DESC,
                a.start_date DESC

            LIMIT ?
            OFFSET ?
        `;

    const countQuery = `
            SELECT COUNT(*) AS total

            FROM allocations a

            JOIN students s
                ON a.student_id = s.id

            JOIN users u
                ON s.user_id = u.id

            JOIN beds bd
                ON a.bed_id = bd.id

            JOIN rooms r
                ON bd.room_id = r.id

            JOIN blocks bl
                ON r.block_id = bl.id

            JOIN buildings b
                ON bl.building_id = b.id

            ${whereClause}
        `;

    const [rows] = await pool.query(dataQuery, [
      ...params,
      Number(limit),
      offset,
    ]);

    const [countRows] = await pool.query(countQuery, params);

    res.json({
      allocations: rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: countRows[0].total,
        totalPages: Math.ceil(countRows[0].total / Number(limit)),
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to fetch allocations.",
    });
  }
};

export const getAllocationDetails = async (req, res) => {
  try {

    const { id } = req.params;

    const [rows] = await pool.query(
      `
            SELECT

                a.id,
                a.status,
                a.start_date,
                a.end_date,

                u.name,
                u.email,

                s.reg_number,
                s.department,
                s.session,
                s.phone,

                b.name AS building_name,
                bl.name AS block_name,
                r.room_number,
                bd.bed_number

            FROM allocations a

            JOIN students s
                ON a.student_id = s.id

            JOIN users u
                ON s.user_id = u.id

            JOIN beds bd
                ON a.bed_id = bd.id

            JOIN rooms r
                ON bd.room_id = r.id

            JOIN blocks bl
                ON r.block_id = bl.id

            JOIN buildings b
                ON bl.building_id = b.id

            WHERE a.id = ?
            `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        error: "Allocation not found.",
      });
    }

    res.json(rows[0]);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Failed to fetch allocation.",
    });

  }
};

export const vacateAllocation = async (req, res) => {
  const allocationId = req.params.id;

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      `
            SELECT
                id,
                bed_id,
                status
            FROM allocations
            WHERE id = ?
            FOR UPDATE
            `,
      [allocationId]
    );

    if (rows.length === 0) {
      await conn.rollback();

      return res.status(404).json({
        error: "Allocation not found.",
      });
    }

    const allocation = rows[0];

    if (allocation.status !== "active") {
      await conn.rollback();

      return res.status(400).json({
        error: "Allocation is already inactive.",
      });
    }

    await conn.query(
      `
            UPDATE allocations
            SET
                status = 'inactive',
                end_date = NOW()
            WHERE id = ?
            `,
      [allocationId]
    );

    await conn.query(
      `
            UPDATE beds
            SET status = 'available'
            WHERE id = ?
            `,
      [allocation.bed_id]
    );

    await conn.commit();

    res.json({
      message: "Allocation vacated successfully.",
    });

  } catch (error) {

    await conn.rollback();

    console.error(error);

    res.status(500).json({
      error: "Failed to vacate allocation.",
    });

  } finally {
    conn.release();
  }
};