import express from 'express';
import * as messageController from '../controllers/message.controller';
import { authenticate, validateRequest } from '../middleware';
import { messageValidators } from '../validators';

const router = express.Router();

/**
 * Message Routes - /api/v1/messages
 */

// POST /api/v1/messages
router.post(
  '/',
  authenticate,
  validateRequest(messageValidators.sendMessage),
  messageController.sendMessage
);

// GET /api/v1/messages/inbox
router.get('/inbox', authenticate, messageController.getUserConversations);

// GET /api/v1/messages/conversations/:userId
router.get('/conversations/:userId', authenticate, messageController.getConversation);

// PUT /api/v1/messages/:id/read
router.put(
  '/:id/read',
  authenticate,
  messageController.markMessageAsRead
);

// DELETE /api/v1/messages/:id
router.delete(
  '/:id',
  authenticate,
  messageController.deleteMessage
);

export default router;
