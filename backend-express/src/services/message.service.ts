import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { ERROR_MESSAGES } from '../constants';

const prisma = new PrismaClient();

/**
 * Message Service
 * Handles messaging between users
 */

/**
 * Send message
 */
export async function sendMessage(data: {
  senderId: string;
  recipientId: string;
  content: string;
  type?: string;
  attachments?: string[];
}): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const message = await prisma.message.create({
      data: {
        senderId: data.senderId,
        recipientId: data.recipientId,
        content: data.content,
        type: data.type || 'TEXT',
        attachments: data.attachments || [],
        createdAt: new Date(),
      },
      include: {
        sender: { select: { id: true, username: true, email: true } },
        recipient: { select: { id: true, username: true, email: true } },
      },
    });

    logger.info(`Message sent from ${data.senderId} to ${data.recipientId}`);

    return { success: true, data: message };
  } catch (error: any) {
    logger.error('Send message error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get conversation between two users
 */
export async function getConversation(
  userId1: string,
  userId2: string,
  limit: number = 50,
  offset: number = 0
): Promise<{
  success: boolean;
  data?: any[];
  error?: string;
}> {
  try {
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId1, recipientId: userId2 },
          { senderId: userId2, recipientId: userId1 },
        ],
      },
      include: {
        sender: { select: { id: true, username: true } },
        recipient: { select: { id: true, username: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return { success: true, data: messages.reverse() };
  } catch (error: any) {
    logger.error('Get conversation error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Mark message as read
 */
export async function markMessageAsRead(messageId: string): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const message = await prisma.message.update({
      where: { id: messageId },
      data: { isRead: true },
    });

    return { success: true, data: message };
  } catch (error: any) {
    logger.error('Mark message as read error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get user conversations list
 */
export async function getUserConversations(
  userId: string,
  limit: number = 20
): Promise<{
  success: boolean;
  data?: any[];
  error?: string;
}> {
  try {
    const conversations = await prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { recipientId: userId }],
      },
      distinct: ['senderId', 'recipientId'],
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        sender: { select: { id: true, username: true } },
        recipient: { select: { id: true, username: true } },
      },
    });

    return { success: true, data: conversations };
  } catch (error: any) {
    logger.error('Get user conversations error:', error);
    return { success: false, error: error.message };
  }
}

export default {
  sendMessage,
  getConversation,
  markMessageAsRead,
  getUserConversations,
};
