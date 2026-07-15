import pool from '../config/db.js';

export const addBuilding = async (req, res) => {
  const { name, description, num_floors, rooms_per_block_per_floor, beds_per_room } = req.body;

  if(!name || !num_floors || !rooms_per_block_per_floor || !beds_per_room)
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

export const updateBuildingStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowed = ['active', 'maintenance'];

  if (!allowed.includes(status)) {
    return res.status(400).json({
      message: 'Status must be active or maintenance'
    });
  }

  try {
    const [result] = await pool.query(
      'UPDATE buildings SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Building not found'
      });
    }

    res.json({
      message: 'Building status updated successfully'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message
    });
  }
};

export const updateBlockStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowed = ['active', 'maintenance'];

  if (!allowed.includes(status)) {
    return res.status(400).json({
      message: 'Status must be active or maintenance'
    });
  }

  try {
    const [result] = await pool.query(
      'UPDATE blocks SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Block not found'
      });
    }

    res.json({
      message: 'Block status updated successfully'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message
    });
  }
};

export const updateRoomStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowed = ['active', 'maintenance'];

  if (!allowed.includes(status)) {
    return res.status(400).json({
      message: 'Status must be active or maintenance'
    });
  }

  try {
    const [result] = await pool.query(
      'UPDATE rooms SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Room not found'
      });
    }

    res.json({
      message: 'Room status updated successfully'
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message
    });
  }
};

export const updateBedStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const allowed = ['available', 'occupied', 'maintenance'];

  if (!allowed.includes(status))
    return res.status(400).json({
      message: 'Status must be available, occupied, or maintenance'
    });

  try {
    const [result] = await pool.query(
      'UPDATE beds SET status = ? WHERE id = ?',
      [status, id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Bed not found' });
    res.json({ message: 'Bed status updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};