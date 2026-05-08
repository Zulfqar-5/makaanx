import express from 'express';
import * as verificationController from '../controllers/verification.controller';
import { authenticate, validateRequest, authorize } from '../middleware';
import { verificationValidators } from '../validators';

const router = express.Router();

/**
 * Verification Routes - /api/v1/verification
 */

// POST /api/v1/verification/upload
router.post(
  '/upload',
  authenticate,
  validateRequest(verificationValidators.uploadDocument),
  // TODO: Add multer upload middleware
  verificationController.uploadDocument
);

// GET /api/v1/verification/documents
router.get('/documents', authenticate, verificationController.getDocuments);

// GET /api/v1/verification/status
router.get('/status', authenticate, verificationController.getVerificationStatus);

// POST /api/v1/verification/:documentId/ocr
router.post(
  '/:documentId/ocr',
  authenticate,
  authorize(['ADMIN']),
  verificationController.performOCR
);

// POST /api/v1/verification/:documentId/face-verify
router.post(
  '/:documentId/face-verify',
  authenticate,
  authorize(['ADMIN']),
  verificationController.performFaceVerification
);

// PUT /api/v1/verification/:documentId/approve
router.put(
  '/:documentId/approve',
  authenticate,
  authorize(['ADMIN']),
  verificationController.approveVerification
);

// PUT /api/v1/verification/:documentId/reject
router.put(
  '/:documentId/reject',
  authenticate,
  authorize(['ADMIN']),
  validateRequest(verificationValidators.rejectVerification),
  verificationController.rejectVerification
);

// GET /api/v1/verification/admin/pending
router.get(
  '/admin/pending',
  authenticate,
  authorize(['ADMIN']),
  verificationController.getPendingVerifications
);

export default router;
