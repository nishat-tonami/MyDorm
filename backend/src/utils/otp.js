import bcrypt from 'bcrypt';
import { randomInt } from 'node:crypto';
import pool from '../config/db.js';
import { sendMail } from './mailer.js';

export const createAndSendOtp = async ({
    userId,
    email,
    subject,
    message
}) => {

    const [existingOtp] = await pool.query(
        `
        SELECT id
        FROM otp_verifications
        WHERE user_id = ?
          AND used = FALSE
          AND expires_at > NOW()
        LIMIT 1
        `,
        [userId]
    );

    if (existingOtp.length > 0) {
        const error = new Error(
            'An OTP has already been sent. Please wait until it expires.'
        );
        error.status = 409;
        throw error;
    }

    const otp = randomInt(100000, 1000000).toString();

    const otpHash = await bcrypt.hash(otp, 10);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await pool.query(
        `
        INSERT INTO otp_verifications
        (user_id, otp_hash, expires_at)
        VALUES (?, ?, ?)
        `,
        [userId, otpHash, expiresAt]
    );

    await sendMail(
        email,
        subject,
        `${message}\n\nYour OTP is: ${otp}\n\nThis OTP expires in 10 minutes.`
    );
};