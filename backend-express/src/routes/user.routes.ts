import express from 'express';
import * as userController from '../controllers/user.controller';
import { authenticate, validateRequest } from '../middleware';
import { userValidators } from '../validators';

const router = express.Router();

/**
 * User Routes - /api/v1/users
 */

// GET /api/v1/users/profile
router.get('/profile', authenticate, userController.getProfile);

// PUT /api/v1/users/profile
router.put(
  '/profile',
  authenticate,
  validateRequest(userValidators.updateProfile),
  userController.updateProfile
);

// POST /api/v1/users/profile-image
router.post(
  '/profile-image',
  authenticate,
  // TODO: Add multer upload middleware here
  userController.uploadProfileImage
);

// DELETE /api/v1/users/account
router.delete('/account', authenticate, userController.deleteAccount);

// GET /api/v1/users/search
router.get('/search', userController.searchUsers);

// GET /api/v1/users/:id
router.get('/:id', userController.getPublicProfile);

export default router;
