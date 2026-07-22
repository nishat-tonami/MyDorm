import pool from '../config/db.js';
import { sendMail } from '../utils/mailer.js';

const APPLICATIONS_THAT_BLOCK_A_NEW_APPLICATION = new Set([
  'pending',
  'approved',
  'waitlisted',
]);

export const getMyProfile = async (req, res) => {
  const userId = req.user.id;

  try {
    const [rows] = await pool.query(
      `
      SELECT
        u.name,
        u.email,
        s.reg_number,
        s.department,
        s.session,
        s.phone
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.user_id = ?
      `,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: 'Student record not found',
      });
    }

    return res.status(200).json(rows[0]);
  } catch (err) {
    return res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
};

export const applyForSeat = async (req, res) => {
  const userId = req.user.id;

  const {
    father_name,
    father_phone,
    mother_name,
    mother_phone,
    guardian_name,
    guardian_relation,
    guardian_phone,
    present_address,
    permanent_address,
    blood_group,
    medical_condition,
    declaration_accepted,
  } = req.body;

  const requiredFields = {
    father_name,
    father_phone,
    mother_name,
    mother_phone,
    guardian_name,
    guardian_relation,
    guardian_phone,
    present_address,
    permanent_address,
    blood_group,
  };

  const missingFields = Object.entries(requiredFields)
    .filter(([, value]) => !value || String(value).trim() === '')
    .map(([key]) => key);

  if (missingFields.length > 0) {
    return res.status(400).json({
      message: 'Required application information is missing',
      missingFields,
    });
  }

  if (declaration_accepted !== true) {
    return res.status(400).json({
      message: 'Please confirm that the provided information is true and correct',
    });
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      `
      SELECT
        s.id,
        s.reg_number,
        s.department,
        s.session,
        s.phone,
        u.name,
        u.email
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.user_id = ?
      FOR UPDATE
      `,
      [userId]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({
        message: 'Student record not found',
      });
    }

    const student = rows[0];

    const [activeAllocations] = await conn.query(
      `
      SELECT id
      FROM allocations
      WHERE student_id = ? AND status = 'active'
      LIMIT 1
      FOR UPDATE
      `,
      [student.id]
    );

    if (activeAllocations.length > 0) {
      await conn.rollback();
      return res.status(409).json({
        message: 'You already have an active dorm seat allocation',
      });
    }

    const [latestApplications] = await conn.query(
      `
      SELECT id, status
      FROM applications
      WHERE student_id = ?
      ORDER BY applied_at DESC, id DESC
      LIMIT 1
      FOR UPDATE
      `,
      [student.id]
    );

    if (
      latestApplications.length > 0 &&
      APPLICATIONS_THAT_BLOCK_A_NEW_APPLICATION.has(latestApplications[0].status)
    ) {
      await conn.rollback();
      return res.status(409).json({
        message: 'You already have an application being processed',
      });
    }

    const [availableBeds] = await conn.query(
      `
      SELECT COUNT(*) AS count
      FROM beds bd
      JOIN rooms r ON bd.room_id = r.id
      JOIN blocks bl ON r.block_id = bl.id
      JOIN buildings b ON bl.building_id = b.id
      WHERE bd.status = 'available'
        AND r.status = 'active'
        AND bl.status = 'active'
        AND b.status = 'active'
      `
    );

    const applicationStatus =
      availableBeds[0].count > 0 ? 'pending' : 'waitlisted';

    const [applicationResult] = await conn.query(
      `
      INSERT INTO applications (student_id, status)
      VALUES (?, ?)
      `,
      [student.id, applicationStatus]
    );

    const applicationId = applicationResult.insertId;

    await conn.query(
      `
      INSERT INTO application_infos (
        application_id,
        father_name,
        father_phone,
        mother_name,
        mother_phone,
        guardian_name,
        guardian_relation,
        guardian_phone,
        present_address,
        permanent_address,
        blood_group,
        medical_condition,
        declaration_accepted
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        applicationId,
        father_name.trim(),
        father_phone.trim(),
        mother_name.trim(),
        mother_phone.trim(),
        guardian_name.trim(),
        guardian_relation.trim(),
        guardian_phone.trim(),
        present_address.trim(),
        permanent_address.trim(),
        blood_group.trim(),
        medical_condition?.trim() || null,
        true,
      ]
    );

    await conn.commit();

    if (applicationStatus === 'waitlisted') {
      try {
        await sendMail(
          student.email,
          'Dorm Seat Application — Waitlisted',
          `Dear ${student.name},\n\nYour dorm seat application has been received, but no beds are currently available. You have been placed on the waitlist and will be notified as soon as a seat opens up.\n\nRegards,\nMyDorm Administration`
        );
      } catch (mailErr) {
        console.error('Waitlist email failed:', mailErr.message);
      }
    }

    return res.status(201).json({
      message:
        applicationStatus === 'pending'
          ? 'Application submitted successfully'
          : 'Application submitted and added to waitlist',
      applicationId,
      status: applicationStatus,
    });
  } catch (err) {
    await conn.rollback();

    return res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  } finally {
    conn.release();
  }
};

export const getApplicationStatus = async (req, res) => {
  const userId = req.user.id;

  try {
    const [studentRows] = await pool.query(
      `
      SELECT id
      FROM students
      WHERE user_id = ?
      `,
      [userId]
    );

    if (studentRows.length === 0) {
      return res.status(404).json({
        message: 'Student record not found',
      });
    }

    const studentId = studentRows[0].id;

    const [results] = await pool.query(
      `
      SELECT
        a.id,
        a.status,
        a.rejection_reason,
        a.applied_at,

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
        ai.declaration_accepted

      FROM applications a
      LEFT JOIN application_infos ai ON a.id = ai.application_id
      WHERE a.student_id = ?
      ORDER BY a.applied_at DESC, a.id DESC
      LIMIT 1
      `,
      [studentId]
    );

    if (results.length === 0) {
      return res.status(404).json({
        message: "You haven't applied for a seat",
      });
    }

    const [allocationRows] = await pool.query(
      `
      SELECT
        id,
        status,
        start_date,
        end_date,
        end_action,
        end_reason
      FROM allocations
      WHERE student_id = ?
      ORDER BY start_date DESC, id DESC
      LIMIT 1
      `,
      [studentId]
    );

    const application = results[0];
    const latestAllocation = allocationRows[0] || null;
    const hasActiveAllocation = latestAllocation?.status === 'active';
    const canReapply =
      !hasActiveAllocation &&
      ['rejected', 'allocated'].includes(application.status);

    return res.status(200).json({
      applicationId: application.id,
      status: application.status,
      rejectionReason: application.rejection_reason,
      appliedAt: application.applied_at,

      fatherName: application.father_name,
      fatherPhone: application.father_phone,

      motherName: application.mother_name,
      motherPhone: application.mother_phone,

      guardianName: application.guardian_name,
      guardianRelation: application.guardian_relation,
      guardianPhone: application.guardian_phone,

      presentAddress: application.present_address,
      permanentAddress: application.permanent_address,

      bloodGroup: application.blood_group,
      medicalCondition: application.medical_condition,
      declarationAccepted: Boolean(application.declaration_accepted),

      hasActiveAllocation,
      canReapply,
      lastAllocation:
        latestAllocation && latestAllocation.status === 'inactive'
          ? {
              endDate: latestAllocation.end_date,
              endAction: latestAllocation.end_action,
              endReason: latestAllocation.end_reason,
            }
          : null,
    });
  } catch (err) {
    return res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
};
