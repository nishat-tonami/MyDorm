import pool from '../config/db.js';

export const addBuilding = async (req, res) => {
  const { name, description, num_floors, rooms_per_block_per_floor, beds_per_room } = req.body;

  if (!name || !num_floors || !rooms_per_block_per_floor || !beds_per_room)
    return res.status(400).json({
      message: 'name, num_floors, rooms_per_block_per_floor and beds_per_room are required'
    });

  if (num_floors < 1 || rooms_per_block_per_floor < 1 || beds_per_room < 1)
    return res.status(400).json({
      message: 'num_floors, rooms_per_block_per_floor and beds_per_room must be at least 1'
    });

  const blockPrefixes = ['A', 'B', 'C', 'D'];
  const conn = await pool.getConnection();

  try {
    const [existing] = await conn.query('SELECT id FROM buildings WHERE name = ?', [name]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'A building with this name already exists' });
    }

    await conn.beginTransaction();

    const [buildingResult] = await conn.query(
      'INSERT INTO buildings (name, description) VALUES (?, ?)',
      [name, description || null]
    );
    const buildingId = buildingResult.insertId;

    for (const prefix of blockPrefixes) {
      const [blockResult] = await conn.query(
        'INSERT INTO blocks (building_id, name, block_prefix) VALUES (?, ?, ?)',
        [buildingId, `Block ${prefix}`, prefix]
      );
      const blockId = blockResult.insertId;

      for (let floor = 1; floor <= num_floors; floor++) {
        for (let roomNum = 1; roomNum <= rooms_per_block_per_floor; roomNum++) {
          const roomNumber = `${floor}${String(roomNum).padStart(2, '0')}${prefix}`;

          const [roomResult] = await conn.query(
            'INSERT INTO rooms (block_id, room_number, floor, capacity) VALUES (?, ?, ?, ?)',
            [blockId, roomNumber, floor, beds_per_room]
          );
          const roomId = roomResult.insertId;

          for (let bedNum = 1; bedNum <= beds_per_room; bedNum++) {
            await conn.query(
              'INSERT INTO beds (room_id, bed_number, status) VALUES (?, ?, ?)',
              [roomId, String(bedNum), 'available']
            );
          }
        }
      }
    }

    await conn.commit();

    const totalRoomsPerBlock = num_floors * rooms_per_block_per_floor;
    const totalRooms = totalRoomsPerBlock * 4;
    const totalBeds = totalRooms * beds_per_room;

    res.status(201).json({
      message: 'Building created successfully',
      buildingId,
      summary: {
        blocks: 4,
        floors: num_floors,
        rooms_per_block: totalRoomsPerBlock,
        total_rooms: totalRooms,
        total_beds: totalBeds,
      }
    });

  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: 'Server error', error: err.message });
  } finally {
    conn.release();
  }
};


export const getBuildings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM buildings ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const deleteBuilding = async (req, res) => {
  const { id } = req.params;
  try {
    const [occupied] = await pool.query(
      `SELECT COUNT(*) AS count
       FROM beds b
       JOIN rooms r  ON b.room_id = r.id
       JOIN blocks bl ON r.block_id = bl.id
       WHERE bl.building_id = ? AND b.status = 'occupied'`,
      [id]
    );

    if (occupied[0].count > 0) {
      return res.status(409).json({
        message: `Cannot delete building: ${occupied[0].count} bed(s) are currently occupied. Reassign or vacate students first.`
      });
    }

    const [result] = await pool.query('DELETE FROM buildings WHERE id = ?', [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Building not found' });

    res.json({ message: 'Building and all its blocks, rooms and beds deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const getBlocksByBuilding = async (req, res) => {
  const { buildingId } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT * FROM blocks WHERE building_id = ? ORDER BY block_prefix',
      [buildingId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const getRoomsByBlock = async (req, res) => {
  const { blockId } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT * FROM rooms WHERE block_id = ? ORDER BY floor, room_number',
      [blockId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const getBedsByRoom = async (req, res) => {
  const { roomId } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT * FROM beds WHERE room_id = ? ORDER BY bed_number',
      [roomId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const updateBuilding = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({
      message: "Building name is required",
    });
  }

  try {

    const [existing] = await pool.query(
      `SELECT id
       FROM buildings
       WHERE name = ?
       AND id <> ?`,
      [name.trim(), id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "A building with this name already exists",
      });
    }

    const [result] = await pool.query(
      `UPDATE buildings
       SET name = ?, description = ?
       WHERE id = ?`,
      [
        name.trim(),
        description?.trim() || null,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Building not found",
      });
    }

    res.json({
      message: "Building updated successfully",
    });

  } catch (err) {
    res.status(500).json({
      message: "Server error",
      error: err.message,
    });
  }
};

const VALID_STRUCTURE_STATUSES = [
  'active',
  'maintenance',
]

const VALID_MANUAL_BED_STATUSES = [
  'available',
  'maintenance',
]

export const updateBuildingStatus = async (
  req,
  res
) => {
  const { id } = req.params
  const { status } = req.body

  if (
    !VALID_STRUCTURE_STATUSES.includes(
      status
    )
  ) {
    return res.status(400).json({
      message:
        'Status must be active or maintenance',
    })
  }

  const conn = await pool.getConnection()

  try {
    await conn.beginTransaction()

    const [buildings] = await conn.query(
      `
      SELECT id
      FROM buildings
      WHERE id = ?
      FOR UPDATE
      `,
      [id]
    )

    if (buildings.length === 0) {
      await conn.rollback()

      return res.status(404).json({
        message: 'Building not found',
      })
    }

    if (status === 'maintenance') {
      const [[occupiedResult]] =
        await conn.query(
          `
          SELECT COUNT(*) AS count
          FROM beds bd
          JOIN rooms r
            ON bd.room_id = r.id
          JOIN blocks bl
            ON r.block_id = bl.id
          WHERE bl.building_id = ?
            AND bd.status = 'occupied'
          `,
          [id]
        )

      if (
        Number(occupiedResult.count) > 0
      ) {
        await conn.rollback()

        return res.status(409).json({
          message:
            `Cannot mark this building as maintenance because ` +
            `${occupiedResult.count} bed(s) are occupied. ` +
            `Vacate or reassign those students first.`,
        })
      }
    }

    await conn.query(
      `
      UPDATE buildings
      SET status = ?
      WHERE id = ?
      `,
      [status, id]
    )

    await conn.query(
      `
      UPDATE blocks
      SET status = ?
      WHERE building_id = ?
      `,
      [status, id]
    )

    await conn.query(
      `
      UPDATE rooms r
      JOIN blocks bl
        ON r.block_id = bl.id
      SET r.status = ?
      WHERE bl.building_id = ?
      `,
      [status, id]
    )

    if (status === 'maintenance') {
      await conn.query(
        `
        UPDATE beds bd
        JOIN rooms r
          ON bd.room_id = r.id
        JOIN blocks bl
          ON r.block_id = bl.id
        SET bd.status = 'maintenance'
        WHERE bl.building_id = ?
          AND bd.status <> 'occupied'
        `,
        [id]
      )
    } else {
      await conn.query(
        `
        UPDATE beds bd
        JOIN rooms r
          ON bd.room_id = r.id
        JOIN blocks bl
          ON r.block_id = bl.id
        SET bd.status = 'available'
        WHERE bl.building_id = ?
          AND bd.status = 'maintenance'
        `,
        [id]
      )
    }

    await conn.commit()

    return res.json({
      message:
        status === 'maintenance'
          ? 'Building and all descendant blocks, rooms, and beds marked as maintenance'
          : 'Building and all descendant blocks, rooms, and beds restored',
    })
  } catch (error) {
    await conn.rollback()

    console.error(
      'Update building status error:',
      error
    )

    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    })
  } finally {
    conn.release()
  }
}

export const updateBlockStatus = async (
  req,
  res
) => {
  const { id } = req.params
  const { status } = req.body

  if (
    !VALID_STRUCTURE_STATUSES.includes(
      status
    )
  ) {
    return res.status(400).json({
      message:
        'Status must be active or maintenance',
    })
  }

  const conn = await pool.getConnection()

  try {
    await conn.beginTransaction()

    const [blocks] = await conn.query(
      `
      SELECT
        bl.id,
        b.status AS building_status
      FROM blocks bl
      JOIN buildings b
        ON bl.building_id = b.id
      WHERE bl.id = ?
      FOR UPDATE
      `,
      [id]
    )

    if (blocks.length === 0) {
      await conn.rollback()

      return res.status(404).json({
        message: 'Block not found',
      })
    }

    const block = blocks[0]

    if (
      status === 'active' &&
      block.building_status ===
      'maintenance'
    ) {
      await conn.rollback()

      return res.status(409).json({
        message:
          'This block cannot be restored while its building is under maintenance.',
      })
    }

    if (status === 'maintenance') {
      const [[occupiedResult]] =
        await conn.query(
          `
          SELECT COUNT(*) AS count
          FROM beds bd
          JOIN rooms r
            ON bd.room_id = r.id
          WHERE r.block_id = ?
            AND bd.status = 'occupied'
          `,
          [id]
        )

      if (
        Number(occupiedResult.count) > 0
      ) {
        await conn.rollback()

        return res.status(409).json({
          message:
            `Cannot mark this block as maintenance because ` +
            `${occupiedResult.count} bed(s) are occupied. ` +
            `Vacate or reassign those students first.`,
        })
      }
    }

    await conn.query(
      `
      UPDATE blocks
      SET status = ?
      WHERE id = ?
      `,
      [status, id]
    )

    await conn.query(
      `
      UPDATE rooms
      SET status = ?
      WHERE block_id = ?
      `,
      [status, id]
    )

    if (status === 'maintenance') {
      await conn.query(
        `
        UPDATE beds bd
        JOIN rooms r
          ON bd.room_id = r.id
        SET bd.status = 'maintenance'
        WHERE r.block_id = ?
          AND bd.status <> 'occupied'
        `,
        [id]
      )
    } else {
      await conn.query(
        `
        UPDATE beds bd
        JOIN rooms r
          ON bd.room_id = r.id
        SET bd.status = 'available'
        WHERE r.block_id = ?
          AND bd.status = 'maintenance'
        `,
        [id]
      )
    }

    await conn.commit()

    return res.json({
      message:
        status === 'maintenance'
          ? 'Block and all descendant rooms and beds marked as maintenance'
          : 'Block and all descendant rooms and beds restored',
    })
  } catch (error) {
    await conn.rollback()

    console.error(
      'Update block status error:',
      error
    )

    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    })
  } finally {
    conn.release()
  }
}

export const updateRoomStatus = async (
  req,
  res
) => {
  const { id } = req.params
  const { status } = req.body

  if (
    !VALID_STRUCTURE_STATUSES.includes(
      status
    )
  ) {
    return res.status(400).json({
      message:
        'Status must be active or maintenance',
    })
  }

  const conn = await pool.getConnection()

  try {
    await conn.beginTransaction()

    const [rooms] = await conn.query(
      `
      SELECT
        r.id,
        bl.status AS block_status,
        b.status AS building_status
      FROM rooms r
      JOIN blocks bl
        ON r.block_id = bl.id
      JOIN buildings b
        ON bl.building_id = b.id
      WHERE r.id = ?
      FOR UPDATE
      `,
      [id]
    )

    if (rooms.length === 0) {
      await conn.rollback()

      return res.status(404).json({
        message: 'Room not found',
      })
    }

    const room = rooms[0]

    if (
      status === 'active' &&
      (room.block_status ===
        'maintenance' ||
        room.building_status ===
        'maintenance')
    ) {
      await conn.rollback()

      return res.status(409).json({
        message:
          'This room cannot be restored while its block or building is under maintenance.',
      })
    }

    if (status === 'maintenance') {
      const [[occupiedResult]] =
        await conn.query(
          `
          SELECT COUNT(*) AS count
          FROM beds
          WHERE room_id = ?
            AND status = 'occupied'
          `,
          [id]
        )

      if (
        Number(occupiedResult.count) > 0
      ) {
        await conn.rollback()

        return res.status(409).json({
          message:
            `Cannot mark this room as maintenance because ` +
            `${occupiedResult.count} bed(s) are occupied. ` +
            `Vacate or reassign those students first.`,
        })
      }
    }

    await conn.query(
      `
      UPDATE rooms
      SET status = ?
      WHERE id = ?
      `,
      [status, id]
    )

    if (status === 'maintenance') {
      await conn.query(
        `
        UPDATE beds
        SET status = 'maintenance'
        WHERE room_id = ?
          AND status <> 'occupied'
        `,
        [id]
      )
    } else {
      await conn.query(
        `
        UPDATE beds
        SET status = 'available'
        WHERE room_id = ?
          AND status = 'maintenance'
        `,
        [id]
      )
    }

    await conn.commit()

    return res.json({
      message:
        status === 'maintenance'
          ? 'Room and all beds marked as maintenance'
          : 'Room and all beds restored',
    })
  } catch (error) {
    await conn.rollback()

    console.error(
      'Update room status error:',
      error
    )

    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    })
  } finally {
    conn.release()
  }
}

export const updateBedStatus = async (
  req,
  res
) => {
  const { id } = req.params
  const { status } = req.body

  if (
    !VALID_MANUAL_BED_STATUSES.includes(
      status
    )
  ) {
    return res.status(400).json({
      message:
        'Bed status must be available or maintenance',
    })
  }

  try {
    const [beds] = await pool.query(
      `
      SELECT
        bd.id,
        bd.status AS bed_status,
        r.status AS room_status,
        bl.status AS block_status,
        b.status AS building_status
      FROM beds bd
      JOIN rooms r
        ON bd.room_id = r.id
      JOIN blocks bl
        ON r.block_id = bl.id
      JOIN buildings b
        ON bl.building_id = b.id
      WHERE bd.id = ?
      `,
      [id]
    )

    if (beds.length === 0) {
      return res.status(404).json({
        message: 'Bed not found',
      })
    }

    const bed = beds[0]

    if (
      bed.building_status ===
      'maintenance' ||
      bed.block_status ===
      'maintenance' ||
      bed.room_status === 'maintenance'
    ) {
      return res.status(409).json({
        message:
          'This bed cannot be changed individually while its room, block, or building is under maintenance.',
      })
    }

    if (bed.bed_status === 'occupied') {
      return res.status(409).json({
        message:
          'Occupied beds must be vacated before their status can be changed.',
      })
    }

    await pool.query(
      `
      UPDATE beds
      SET status = ?
      WHERE id = ?
      `,
      [status, id]
    )

    return res.json({
      message:
        'Bed status updated successfully',
    })
  } catch (error) {
    console.error(
      'Update bed status error:',
      error
    )

    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    })
  }
}