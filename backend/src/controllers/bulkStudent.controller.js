import * as XLSX from 'xlsx'
import bcrypt from 'bcrypt'

import pool from '../config/db.js'

const MAX_IMPORT_ROWS = 500

const REQUIRED_COLUMNS = [
    'login_id',
    'name',
    'reg_number',
    'email',
    'department',
    'session',
    'phone',
]

function cleanValue(value) {
    return String(value ?? '').trim()
}

function normalizeHeader(header) {
    return cleanValue(header)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
}

function normalizeRow(row) {
    const normalized = {}

    Object.entries(row).forEach(([key, value]) => {
        normalized[normalizeHeader(key)] = value
    })

    return normalized
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function makeError(row, regNumber, reason) {
    return {
        row,
        reg_number: regNumber || '(missing)',
        reason,
    }
}

export const bulkCreateStudents = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            message: 'Excel file is required.',
        })
    }

    let rows

    try {
        const workbook = XLSX.read(req.file.buffer, {
            type: 'buffer',
            cellDates: false,
        })

        const firstSheetName = workbook.SheetNames[0]

        if (!firstSheetName) {
            return res.status(400).json({
                message: 'The Excel workbook does not contain a worksheet.',
            })
        }

        const worksheet = workbook.Sheets[firstSheetName]

        rows = XLSX.utils.sheet_to_json(worksheet, {
            defval: '',
            raw: false,
        })
    } catch (error) {
        return res.status(400).json({
            message: 'The uploaded Excel file could not be read.',
        })
    }

    if (!rows.length) {
        return res.status(400).json({
            message: 'The Excel file does not contain any student rows.',
        })
    }

    if (rows.length > MAX_IMPORT_ROWS) {
        return res.status(400).json({
            message: `A maximum of ${MAX_IMPORT_ROWS} students can be imported at once. Divide the file into smaller batches.`,
        })
    }

    const normalizedRows = rows.map(normalizeRow)

    const availableColumns = Object.keys(normalizedRows[0])

    const missingColumns = REQUIRED_COLUMNS.filter(
        (column) => !availableColumns.includes(column)
    )

    if (missingColumns.length > 0) {
        return res.status(400).json({
            message: `Missing required column${
                missingColumns.length > 1 ? 's' : ''
            }: ${missingColumns.join(', ')}`,
        })
    }

    const result = {
        total: normalizedRows.length,
        created: 0,
        skipped: 0,
        errors: [],
    }

    const seenLoginIds = new Set()
    const seenRegistrationNumbers = new Set()
    const seenEmails = new Set()

    for (let index = 0; index < normalizedRows.length; index += 1) {
        const row = normalizedRows[index]
        const excelRowNumber = index + 2

        const loginId = cleanValue(row.login_id)
        const name = cleanValue(row.name)
        const regNumber = cleanValue(row.reg_number)
        const email = cleanValue(row.email).toLowerCase()
        const department = cleanValue(row.department)
        const session = cleanValue(row.session)
        const phone = cleanValue(row.phone)

        const values = {
            login_id: loginId,
            name,
            reg_number: regNumber,
            email,
            department,
            session,
            phone,
        }

        const missingFields = REQUIRED_COLUMNS.filter(
            (field) => !values[field]
        )

        if (missingFields.length > 0) {
            result.skipped += 1

            result.errors.push(
                makeError(
                    excelRowNumber,
                    regNumber,
                    `Missing required field${
                        missingFields.length > 1 ? 's' : ''
                    }: ${missingFields.join(', ')}`
                )
            )

            continue
        }

        if (!isValidEmail(email)) {
            result.skipped += 1

            result.errors.push(
                makeError(
                    excelRowNumber,
                    regNumber,
                    'Email address is not valid.'
                )
            )

            continue
        }

        if (seenLoginIds.has(loginId)) {
            result.skipped += 1

            result.errors.push(
                makeError(
                    excelRowNumber,
                    regNumber,
                    'Duplicate login ID inside the uploaded file.'
                )
            )

            continue
        }

        if (seenRegistrationNumbers.has(regNumber)) {
            result.skipped += 1

            result.errors.push(
                makeError(
                    excelRowNumber,
                    regNumber,
                    'Duplicate registration number inside the uploaded file.'
                )
            )

            continue
        }

        if (seenEmails.has(email)) {
            result.skipped += 1

            result.errors.push(
                makeError(
                    excelRowNumber,
                    regNumber,
                    'Duplicate email address inside the uploaded file.'
                )
            )

            continue
        }

        seenLoginIds.add(loginId)
        seenRegistrationNumbers.add(regNumber)
        seenEmails.add(email)

        let connection

        try {
            connection = await pool.getConnection()
            await connection.beginTransaction()

            const [existingUsers] = await connection.query(
                `
                SELECT
                    id,
                    login_id,
                    email
                FROM users
                WHERE login_id = ? OR email = ?
                LIMIT 1
                `,
                [loginId, email]
            )

            if (existingUsers.length > 0) {
                await connection.rollback()

                const existingUser = existingUsers[0]

                let reason = 'A user with these details already exists.'

                if (existingUser.login_id === loginId) {
                    reason = 'Login ID already exists.'
                } else if (
                    cleanValue(existingUser.email).toLowerCase() === email
                ) {
                    reason = 'Email address already exists.'
                }

                result.skipped += 1

                result.errors.push(
                    makeError(
                        excelRowNumber,
                        regNumber,
                        reason
                    )
                )

                continue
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

                result.skipped += 1

                result.errors.push(
                    makeError(
                        excelRowNumber,
                        regNumber,
                        'Registration number already exists.'
                    )
                )

                continue
            }

            const passwordHash = await bcrypt.hash(regNumber, 10)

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

            result.created += 1
        } catch (error) {
            if (connection) {
                try {
                    await connection.rollback()
                } catch (rollbackError) {
                    console.error(
                        'Bulk import rollback failed:',
                        rollbackError
                    )
                }
            }

            console.error(
                `Bulk student import failed at Excel row ${excelRowNumber}:`,
                error
            )

            result.skipped += 1

            result.errors.push(
                makeError(
                    excelRowNumber,
                    regNumber,
                    error.code === 'ER_DUP_ENTRY'
                        ? 'A duplicate login ID, email, or registration number already exists.'
                        : 'The student account could not be created because of a database error.'
                )
            )
        } finally {
            connection?.release()
        }
    }

    return res.status(200).json({
        message: 'Bulk student import completed.',
        summary: result,
    })
}
//template for uploading excel file
export const downloadStudentImportTemplate = (req, res) => {
    const headers = [
        'login_id',
        'name',
        'reg_number',
        'email',
        'department',
        'session',
        'phone',
    ]

    
     //Keeping the main Students sheet empty except for headers

    const studentWorksheet = XLSX.utils.aoa_to_sheet([
        headers,
    ])

    studentWorksheet['!cols'] = [
        { wch: 18 },
        { wch: 28 },
        { wch: 18 },
        { wch: 34 },
        { wch: 18 },
        { wch: 15 },
        { wch: 18 },
    ]

    const instructionRows = [
        {
            Field: 'login_id',
            Requirement: 'Required',
            Instructions:
                'Unique login ID used by the student to sign in.',
        },
        {
            Field: 'name',
            Requirement: 'Required',
            Instructions: 'Student full name.',
        },
        {
            Field: 'reg_number',
            Requirement: 'Required',
            Instructions:
                'Unique registration number. It is also used as the temporary password.',
        },
        {
            Field: 'email',
            Requirement: 'Required',
            Instructions:
                'Unique and valid student email address.',
        },
        {
            Field: 'department',
            Requirement: 'Required',
            Instructions:
                'Student department, for example CSE, EEE, or SWE.',
        },
        {
            Field: 'session',
            Requirement: 'Required',
            Instructions:
                'Student academic session, for example 2022-23.',
        },
        {
            Field: 'phone',
            Requirement: 'Required',
            Instructions:
                'Format this column as Text to preserve a leading zero.',
        },
    ]

    const instructionWorksheet =
        XLSX.utils.json_to_sheet(instructionRows)

    instructionWorksheet['!cols'] = [
        { wch: 20 },
        { wch: 15 },
        { wch: 75 },
    ]

    const exampleRows = [
        {
            login_id: '2022831001',
            name: 'Fatima Begum',
            reg_number: '2022831001',
            email: 'fatima@student.sust.edu',
            department: 'CSE',
            session: '2022-23',
            phone: '01700000001',
        },
        {
            login_id: '2022831002',
            name: 'Nusrat Jahan',
            reg_number: '2022831002',
            email: 'nusrat@student.sust.edu',
            department: 'EEE',
            session: '2022-23',
            phone: '01700000002',
        },
    ]

    const exampleWorksheet =
        XLSX.utils.json_to_sheet(exampleRows)

    exampleWorksheet['!cols'] = [
        { wch: 18 },
        { wch: 28 },
        { wch: 18 },
        { wch: 34 },
        { wch: 18 },
        { wch: 15 },
        { wch: 18 },
    ]

    const workbook = XLSX.utils.book_new()

    
    //Students must remain the first worksheet because the importer reads the first worksheet from the uploaded workbook
    XLSX.utils.book_append_sheet(
        workbook,
        studentWorksheet,
        'Students'
    )

    XLSX.utils.book_append_sheet(
        workbook,
        instructionWorksheet,
        'Instructions'
    )

    XLSX.utils.book_append_sheet(
        workbook,
        exampleWorksheet,
        'Example'
    )

    const fileBuffer = XLSX.write(workbook, {
        type: 'buffer',
        bookType: 'xlsx',
    })

    res.setHeader(
        'Content-Disposition',
        'attachment; filename="mydorm_student_import_template.xlsx"'
    )

    res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )

    return res.send(fileBuffer)
}