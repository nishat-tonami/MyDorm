import express from 'express';

import {
    createStudent,
    getDashboardOverview,
    getApplications,
    getApplicationDetails,
    getDormHierarchy,
    reviewApplication,
    deleteStudent,
    allocateBed,
    promoteWaitlistedApplication,
    getStudentDetails,
    searchStudents,
    getBeds,
} from '../controllers/admin.controller.js';

import {
    getAllocations,
    vacateAllocation,
    getAllocationDetails,
    getAvailableAllocationBeds,
    reassignAllocation,
} from '../controllers/allocation.controller.js';

import {
    bulkCreateStudents,
    downloadStudentImportTemplate,
} from '../controllers/bulkStudent.controller.js';

import {
    verifyToken,
    requireRole,
} from '../middleware/auth.js';

import {
    uploadStudentExcel,
} from '../middleware/studentExcelUpload.js';

import {
    createNotice,
    getNotices,
    updateNotice,
    deleteNotice,
} from '../controllers/notice.controller.js';

import {
    createMealPlan,
    getMealPlans,
    updateMealPlan,
    deleteMealPlan,
} from '../controllers/meal.controller.js';

const router = express.Router();


// Create one student account
router.post(
    '/students',
    verifyToken,
    requireRole('admin'),
    createStudent
);

/*
 * Static bulk routes must remain before:
 * GET /students/:regNumber
 *Otherwise Express could interpret "bulk-template"
 * as a registration number.
 */

// Download the student-import Excel template
router.get(
    '/dashboard',
    verifyToken,
    requireRole('admin'),
    getDashboardOverview
);

router.get(
    '/students/bulk-template',
    verifyToken,
    requireRole('admin'),
    downloadStudentImportTemplate
);

// Create multiple student accounts from Excel
router.post(
    '/students/bulk',
    verifyToken,
    requireRole('admin'),
    uploadStudentExcel,
    bulkCreateStudents
);

// Search or list students
router.get(
    '/students',
    verifyToken,
    requireRole('admin'),
    searchStudents
);

// Get one student by registration number
router.get(
    '/students/:regNumber',
    verifyToken,
    requireRole('admin'),
    getStudentDetails
);

// Delete one student
router.delete(
    '/students/:id',
    verifyToken,
    requireRole('admin'),
    deleteStudent
);


router.get(
    '/applications',
    verifyToken,
    requireRole('admin'),
    getApplications
);

router.put(
    '/applications/:id',
    verifyToken,
    requireRole('admin'),
    reviewApplication
);

router.get(
    '/applications/:id',
    verifyToken,
    requireRole('admin'),
    getApplicationDetails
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

router.get('/dorm', verifyToken, requireRole('admin'), getDormHierarchy);

router.get(
    '/allocations',
    verifyToken,
    requireRole('admin'),
    getAllocations
);

// Keep this static route before /allocations/:id.
router.get(
    '/allocations/available-beds',
    verifyToken,
    requireRole('admin'),
    getAvailableAllocationBeds
);

router.get(
    '/allocations/:id',
    verifyToken,
    requireRole('admin'),
    getAllocationDetails
);

router.patch(
    '/allocations/:id/vacate',
    verifyToken,
    requireRole('admin'),
    vacateAllocation
);

router.patch(
    '/allocations/:id/reassign',
    verifyToken,
    requireRole('admin'),
    reassignAllocation
);

// Compatibility endpoint used by AllocateBedModal.
router.get(
    '/beds/available',
    verifyToken,
    requireRole('admin'),
    getAvailableAllocationBeds
);

router.get(
    "/beds",
    verifyToken,
    requireRole("admin"),
    getBeds
);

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