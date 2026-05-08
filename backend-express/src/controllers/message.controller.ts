import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants';

const prisma = new PrismaClient();

/**
 * Message Controller
 * Handles messaging/chat between users
 */

/**
 * POST /api/v1/messages
 * Send message to user
 */
export async function sendMessage(req: Request, res: Response) {
  try {
    const senderId = (req as any).user?.id;
    const { recipientId, content, attachments } = req.body;

    if (!senderId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    if (!content && (!attachments || attachments.length === 0)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'Message content or attachments required',
      });
    }

    // Verify recipient exists
    const recipient = await prisma.user.findUnique({ where: { id: recipientId } });

    if (!recipient) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Recipient not found',
      });
    }

    const message = await prisma.message.create({
      data: {
        senderId,
        recipientId,
        content,
        attachments: attachments || [],
        isRead: false,
      },
      include: {
        sender: { select: { username: true, profile: true } },
        recipient: { select: { username: true, profile: true } },
      },
    });

    logger.info(`Message sent: ${message.id} from ${senderId} to ${recipientId}`);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Message sent',
      data: message,
    });
  } catch (error: any) {
    logger.error('Send message error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/messages/conversations/:userId
 * Get conversation between two users
 */
export async function getConversation(req: Request, res: Response) {
  try {
    const currentUserId = (req as any).user?.id;
    const { userId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    if (!currentUserId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          {
            senderId: currentUserId,
            recipientId: userId,
          },
          {
            senderId: userId,
            recipientId: currentUserId,
          },
        ],
      },
      include: {
        sender: { select: { username: true, profile: true } },
        recipient: { select: { username: true, profile: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: Math.min(parseInt(limit as string) || 50, 100),
      skip: parseInt(offset as string) || 0,
    });

    // Mark all recipient messages as read
    await prisma.message.updateMany({
      where: {
        senderId: userId,
        recipientId: currentUserId,
        isRead: false,
      },
      data: { isRead: true },
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: messages.reverse(),
    });
  } catch (error: any) {
    logger.error('Get conversation error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/messages/:id/read
 * Mark message as read
 */
export async function markMessageAsRead(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const message = await prisma.message.findUnique({ where: { id } });

    if (!message || message.recipientId !== userId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You can only mark your own messages as read',
      });
    }

    const updated = await prisma.message.update({
      where: { id },
      data: { isRead: true },
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    logger.error('Mark message as read error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/messages/inbox
 * Get all user conversations
 */
export async function getUserConversations(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { limit = 20, offset = 0 } = req.query;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    // Get unique conversation partners
    const conversations = await prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { recipientId: userId }],
      },
      distinct: ['senderId', 'recipientId'],
      include: {
        sender: { select: { id: true, username: true, profile: true } },
        recipient: { select: { id: true, username: true, profile: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: Math.min(parseInt(limit as string) || 20, 100),
      skip: parseInt(offset as string) || 0,
    });

    // Format conversations
    const formattedConversations = conversations.map((msg) => ({
      partnerId: msg.senderId === userId ? msg.recipientId : msg.senderId,
      partner: msg.senderId === userId ? msg.recipient : msg.sender,
      lastMessage: msg.content,
      lastMessageTime: msg.createdAt,
    }));

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: formattedConversations,
    });
  } catch (error: any) {
    logger.error('Get conversations error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * DELETE /api/v1/messages/:id
 * Delete message
 */
export async function deleteMessage(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const message = await prisma.message.findUnique({ where: { id } });

    if (!message || (message.senderId !== userId && message.recipientId !== userId)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You cannot delete this message',
      });
    }

    // Soft delete by updating content
    await prisma.message.update({
      where: { id },
      data: { content: '[Deleted]' },
    });

    logger.info(`Message deleted: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Message deleted',
    });
  } catch (error: any) {
    logger.error('Delete message error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

export default {
  sendMessage,
  getConversation,
  markMessageAsRead,
  getUserConversations,
  deleteMessage,
};
