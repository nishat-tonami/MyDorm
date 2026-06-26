import express from 'express';
import { createStudent, getApplications, reviewApplication, deleteStudent, allocateBed } from '../controllers/admin.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post(
    '/students', 
    verifyToken, 
    requireRole('admin'), 
    createStudent);

router.get(
    '/applications',
    verifyToken,
    requireRole('admin'),
    getApplications
);

router.put(
    '/applications/:id/allocate',
    verifyToken,
    requireRole('admin'),
    allocateBed
);

router.put(
    '/applications/:id',
    verifyToken,
    requireRole('admin'),
    reviewApplication
);

router.delete(
    '/students/:id',
    verifyToken,
    requireRole('admin'),
    deleteStudent
);


export default router;