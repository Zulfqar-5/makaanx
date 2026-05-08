import express from 'express';
import * as aiController from '../controllers/ai.controller';
import { authenticate, validateRequest } from '../middleware';
import { aiValidators } from '../validators';

const router = express.Router();

/**
 * AI Routes - /api/v1/ai
 */

// POST /api/v1/ai/chat
router.post(
  '/chat',
  authenticate,
  validateRequest(aiValidators.sendMessage),
  aiController.sendAIMessage
);

// GET /api/v1/ai/chat-history
router.get(
  '/chat-history',
  authenticate,
  aiController.getChatHistory
);

// DELETE /api/v1/ai/chat-history/:id
router.delete(
  '/chat-history/:id',
  authenticate,
  aiController.deleteChatHistory
);

// GET /api/v1/ai/recommendations
router.get(
  '/recommendations',
  authenticate,
  aiController.getRecommendations
);

// POST /api/v1/ai/insights
router.post(
  '/insights',
  authenticate,
  validateRequest(aiValidators.getInsights),
  aiController.getInsights
);

// POST /api/v1/ai/verify-document
router.post(
  '/verify-document',
  authenticate,
  validateRequest(aiValidators.verifyDocument),
  aiController.verifyDocument
);

export default router;
