import express from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate, validateRequest } from '../middleware';
import { authValidators } from '../validators';

const router = express.Router();

/**
 * Authentication Routes - /api/v1/auth
 */

// POST /api/v1/auth/signup
router.post(
  '/signup',
  validateRequest(authValidators.signup),
  authController.signup
);

// POST /api/v1/auth/login
router.post(
  '/login',
  validateRequest(authValidators.login),
  authController.login
);

// POST /api/v1/auth/logout
router.post(
  '/logout',
  authenticate,
  authController.logout
);

// POST /api/v1/auth/refresh-token
router.post(
  '/refresh-token',
  authController.refreshTokenHandler
);

// POST /api/v1/auth/forgot-password
router.post(
  '/forgot-password',
  validateRequest(authValidators.forgotPassword),
  authController.forgotPassword
);

// POST /api/v1/auth/reset-password
router.post(
  '/reset-password',
  validateRequest(authValidators.resetPassword),
  authController.resetPassword
);

// PUT /api/v1/auth/change-password
router.put(
  '/change-password',
  authenticate,
  validateRequest(authValidators.changePassword),
  authController.changePassword
);

// POST /api/v1/auth/verify-email
router.post(
  '/verify-email',
  authenticate,
  validateRequest(authValidators.verifyEmail),
  authController.verifyEmail
);

export default router;
