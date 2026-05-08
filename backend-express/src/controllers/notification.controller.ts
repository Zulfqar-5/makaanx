import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants';

const prisma = new PrismaClient();

/**
 * Notification Controller
 * Handles user notifications
 */

/**
 * GET /api/v1/notifications
 * Get user notifications
 */
export async function getNotifications(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { type, isRead, limit = 20, offset = 0 } = req.query;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const where: any = { userId };

    if (type) {
      where.type = type;
    }

    if (isRead !== undefined) {
      where.isRead = isRead === 'true';
    }

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: Math.min(parseInt(limit as string) || 20, 100),
        skip: parseInt(offset as string) || 0,
      }),
      prisma.notification.count({ where }),
    ]);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        notifications,
        total,
        unreadCount: await prisma.notification.count({
          where: { userId, isRead: false },
        }),
      },
    });
  } catch (error: any) {
    logger.error('Get notifications error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/notifications/:id/read
 * Mark notification as read
 */
export async function markNotificationAsRead(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const notification = await prisma.notification.findUnique({ where: { id } });

    if (!notification || notification.userId !== userId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You cannot update this notification',
      });
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    logger.error('Mark notification as read error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/notifications/mark-all-read
 * Mark all notifications as read
 */
export async function markAllNotificationsAsRead(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const result = await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });

    logger.info(`Marked ${result.count} notifications as read for user ${userId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `${result.count} notifications marked as read`,
    });
  } catch (error: any) {
    logger.error('Mark all notifications as read error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * DELETE /api/v1/notifications/:id
 * Delete notification
 */
export async function deleteNotification(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const notification = await prisma.notification.findUnique({ where: { id } });

    if (!notification || notification.userId !== userId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You cannot delete this notification',
      });
    }

    await prisma.notification.delete({ where: { id } });

    logger.info(`Notification deleted: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Notification deleted',
    });
  } catch (error: any) {
    logger.error('Delete notification error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * DELETE /api/v1/notifications
 * Delete all notifications for user
 */
export async function deleteAllNotifications(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const result = await prisma.notification.deleteMany({
      where: { userId },
    });

    logger.info(`Deleted ${result.count} notifications for user ${userId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `${result.count} notifications deleted`,
    });
  } catch (error: any) {
    logger.error('Delete all notifications error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

export default {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
};
