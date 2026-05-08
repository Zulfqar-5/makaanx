import express from 'express';
import * as propertyController from '../controllers/property.controller';
import { authenticate, validateRequest } from '../middleware';
import { propertyValidators } from '../validators';

const router = express.Router();

/**
 * Property Routes - /api/v1/properties
 */

// POST /api/v1/properties
router.post(
  '/',
  authenticate,
  validateRequest(propertyValidators.createProperty),
  propertyController.createProperty
);

// GET /api/v1/properties
router.get('/', propertyController.getProperties);

// GET /api/v1/properties/search
router.get('/search', propertyController.searchProperties);

// GET /api/v1/properties/:id
router.get('/:id', propertyController.getPropertyById);

// PUT /api/v1/properties/:id
router.put(
  '/:id',
  authenticate,
  validateRequest(propertyValidators.updateProperty),
  propertyController.updateProperty
);

// DELETE /api/v1/properties/:id
router.delete(
  '/:id',
  authenticate,
  propertyController.deleteProperty
);

// POST /api/v1/properties/:id/images
router.post(
  '/:id/images',
  authenticate,
  // TODO: Add multer upload middleware for multiple images
  propertyController.uploadPropertyImages
);

export default router;
