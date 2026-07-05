import express from 'express';
import { createStudent, getApplications, reviewApplication, deleteStudent, allocateBed, promoteWaitlistedApplication, getStudentDetails, searchStudents } from '../controllers/admin.controller.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { createNotice, getNotices, updateNotice, deleteNotice } from '../controllers/notice.controller.js';
import { createMealPlan, getMealPlans, updateMealPlan, deleteMealPlan } from '../controllers/meal.controller.js';

const router = express.Router();

// Student management
router.post(
    '/students', 
    verifyToken, 
    requireRole('admin'), 
    createStudent
);

router.get(
    '/students',
    verifyToken,
    requireRole('admin'),
    searchStudents
);

router.get(
    '/students/:regNumber',
    verifyToken,
    requireRole('admin'),
    getStudentDetails
);

router.delete(
    '/students/:id',
    verifyToken,
    requireRole('admin'),
    deleteStudent
);

// Applications
router.get(
    '/applications',
    verifyToken,
    requireRole('admin'),
    getApplications
);

router.put(
    '/applications/:id/promote',
    verifyToken,
    requireRole('admin'),
    promoteWaitlistedApplication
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

// Notices
router.post(
    '/notices',
    verifyToken,
    requireRole('admin'),
    createNotice
);

router.get(
    '/notices',
    verifyToken,
    requireRole('admin'),
    getNotices
);

router.put(
    '/notices/:id',
    verifyToken,
    requireRole('admin'),
    updateNotice
);

router.delete(
    '/notices/:id',
    verifyToken,
    requireRole('admin'),
    deleteNotice
);

//Meals
router.post(
    '/meal-plans',
    verifyToken,
    requireRole('admin'),
    createMealPlan
);

router.get(
    '/meal-plans',
    verifyToken,
    requireRole('admin'),
    getMealPlans
);

router.put(
    '/meal-plans/:id',
    verifyToken,
    requireRole('admin'),
    updateMealPlan
);

router.delete(
    '/meal-plans/:id',
    verifyToken,
    requireRole('admin'),
    deleteMealPlan
);

export default router;