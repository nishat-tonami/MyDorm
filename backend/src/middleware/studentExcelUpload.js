import multer from 'multer';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const excelUpload = multer({
    storage: multer.memoryStorage(),

    limits: {
        files: 1,
        fileSize: MAX_FILE_SIZE,
    },

    fileFilter: (req, file, callback) => {
        const fileName = file.originalname
            .trim()
            .toLowerCase();

        if (!fileName.endsWith('.xlsx')) {
            return callback(
                new Error('Only .xlsx Excel files are allowed.')
            );
        }

        return callback(null, true);
    },
});

export function uploadStudentExcel(req, res, next) {
    excelUpload.single('file')(req, res, (error) => {
        if (!error) {
            return next();
        }

        if (error instanceof multer.MulterError) {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    message:
                        'The Excel file is too large. Maximum size is 5 MB.',
                });
            }

            if (error.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({
                    message:
                        'Only one Excel file can be uploaded.',
                });
            }

            if (error.code === 'LIMIT_UNEXPECTED_FILE') {
                return res.status(400).json({
                    message:
                        'The uploaded file field must be named "file".',
                });
            }

            return res.status(400).json({
                message: error.message,
            });
        }

        return res.status(400).json({
            message:
                error.message ||
                'The Excel file could not be uploaded.',
        });
    });
}