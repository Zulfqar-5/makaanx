import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { NOTIFICATION_TYPES } from '../constants';

const prisma = new PrismaClient();

/**
 * Notification Service
 * Handles in-app notifications and alerts
 */

/**
 * Create notification
 */
export async function createNotification(data: {
  userId: string;
  type: string;
  title: string;
  message: string;
  relatedData?: any;
  actionUrl?: string;
}): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        content: data.message,
        relatedData: data.relatedData,
        actionUrl: data.actionUrl,
        isRead: false,
        createdAt: new Date(),
      },
    });

    logger.info(`Notification created for user ${data.userId}: ${data.type}`);

    return { success: true, data: notification };
  } catch (error: any) {
    logger.error('Create notification error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get user notifications
 */
export async function getUserNotifications(
  userId: string,
  filters?: {
    isRead?: boolean;
    limit?: number;
    offset?: number;
  }
): Promise<{
  success: boolean;
  data?: { notifications: any[]; unreadCount: number };
  error?: string;
}> {
  try {
    const where: any = { userId };

    if (filters?.isRead !== undefined) {
      where.isRead = filters.isRead;
    }

    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: filters?.limit || 20,
        skip: filters?.offset || 0,
      }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return { success: true, data: { notifications, unreadCount } };
  } catch (error: any) {
    logger.error('Get user notifications error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Mark notification as read
 */
export async function markNotificationAsRead(
  notificationId: string
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const notification = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });

    return { success: true, data: notification };
  } catch (error: any) {
    logger.error('Mark notification as read error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Mark all notifications as read
 */
export async function markAllNotificationsAsRead(userId: string): Promise<{
  success: boolean;
  count?: number;
  error?: string;
}> {
  try {
    const result = await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    return { success: true, count: result.count };
  } catch (error: any) {
    logger.error('Mark all notifications as read error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Delete notification
 */
export async function deleteNotification(notificationId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    await prisma.notification.delete({
      where: { id: notificationId },
    });

    return { success: true };
  } catch (error: any) {
    logger.error('Delete notification error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Delete all notifications for user
 */
export async function deleteAllNotifications(userId: string): Promise<{
  success: boolean;
  count?: number;
  error?: string;
}> {
  try {
    const result = await prisma.notification.deleteMany({
      where: { userId },
    });

    return { success: true, count: result.count };
  } catch (error: any) {
    logger.error('Delete all notifications error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send bulk notifications
 */
export async function sendBulkNotifications(data: {
  userIds: string[];
  type: string;
  title: string;
  message: string;
  relatedData?: any;
}): Promise<{
  success: boolean;
  count?: number;
  error?: string;
}> {
  try {
    const result = await prisma.notification.createMany({
      data: data.userIds.map((userId) => ({
        userId,
        type: data.type,
        title: data.title,
        content: data.message,
        relatedData: data.relatedData,
        isRead: false,
        createdAt: new Date(),
      })),
    });

    logger.info(`Bulk notifications sent to ${result.count} users`);

    return { success: true, count: result.count };
  } catch (error: any) {
    logger.error('Send bulk notifications error:', error);
    return { success: false, error: error.message };
  }
}

export default {
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
  sendBulkNotifications,
};
