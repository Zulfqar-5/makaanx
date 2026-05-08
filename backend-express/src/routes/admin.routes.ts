import express from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware';

const router = express.Router();

/**
 * Admin Routes - /api/v1/admin
 * All routes require ADMIN role
 */

// GET /api/v1/admin/users
router.get(
  '/users',
  authenticate,
  authorize(['ADMIN']),
  adminController.getAllUsers
);

// PUT /api/v1/admin/users/:id/suspend
router.put(
  '/users/:id/suspend',
  authenticate,
  authorize(['ADMIN']),
  adminController.suspendUser
);

// PUT /api/v1/admin/users/:id/unsuspend
router.put(
  '/users/:id/unsuspend',
  authenticate,
  authorize(['ADMIN']),
  adminController.unsuspendUser
);

// GET /api/v1/admin/analytics
router.get(
  '/analytics',
  authenticate,
  authorize(['ADMIN']),
  adminController.getAnalytics
);

// GET /api/v1/admin/logs
router.get(
  '/logs',
  authenticate,
  authorize(['ADMIN']),
  adminController.getAuditLogs
);

// GET /api/v1/admin/reports
router.get(
  '/reports',
  authenticate,
  authorize(['ADMIN']),
  adminController.getReports
);

// POST /api/v1/admin/reports/:id/resolve
router.post(
  '/reports/:id/resolve',
  authenticate,
  authorize(['ADMIN']),
  adminController.resolveReport
);

// GET /api/v1/admin/trust-scores
router.get(
  '/trust-scores',
  authenticate,
  authorize(['ADMIN']),
  adminController.getUsersByTrustScore
);

export default router;
