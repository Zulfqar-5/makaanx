import express from 'express';
import * as notificationController from '../controllers/notification.controller';
import { authenticate } from '../middleware';

const router = express.Router();

/**
 * Notification Routes - /api/v1/notifications
 */

// GET /api/v1/notifications
router.get('/', authenticate, notificationController.getNotifications);

// PUT /api/v1/notifications/:id/read
router.put(
  '/:id/read',
  authenticate,
  notificationController.markNotificationAsRead
);

// PUT /api/v1/notifications/mark-all-read
router.put(
  '/mark-all-read',
  authenticate,
  notificationController.markAllNotificationsAsRead
);

// DELETE /api/v1/notifications/:id
router.delete(
  '/:id',
  authenticate,
  notificationController.deleteNotification
);

// DELETE /api/v1/notifications
router.delete(
  '/',
  authenticate,
  notificationController.deleteAllNotifications
);

export default router;
