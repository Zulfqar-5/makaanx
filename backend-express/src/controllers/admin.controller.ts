import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants';

const prisma = new PrismaClient();

/**
 * Admin Controller
 * Handles admin operations: user management, moderation, analytics
 */

/**
 * GET /api/v1/admin/users
 * List all users (Admin only)
 */
export async function getAllUsers(req: Request, res: Response) {
  try {
    const { status, userType, limit = 50, offset = 0, search } = req.query;

    const where: any = {};

    if (status) where.accountStatus = status;
    if (userType) where.userType = userType;

    if (search) {
      where.OR = [
        { email: { contains: search as string, mode: 'insensitive' } },
        { username: { contains: search as string, mode: 'insensitive' } },
        { profile: { firstName: { contains: search as string, mode: 'insensitive' } } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: { profile: true },
        orderBy: { createdAt: 'desc' },
        take: Math.min(parseInt(limit as string) || 50, 200),
        skip: parseInt(offset as string) || 0,
      }),
      prisma.user.count({ where }),
    ]);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        users,
        total,
        hasMore: parseInt(offset as string) + users.length < total,
      },
    });
  } catch (error: any) {
    logger.error('Get all users error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/admin/users/:id/suspend
 * Suspend user account (Admin only)
 */
export async function suspendUser(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { accountStatus: 'SUSPENDED' },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: (req as any).user?.id,
        action: 'SUSPEND_USER',
        resource: 'User',
        resourceId: id,
        changes: { reason },
      },
    });

    logger.info(`User suspended: ${id} - Reason: ${reason}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'User suspended',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Suspend user error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/admin/users/:id/unsuspend
 * Unsuspend user account (Admin only)
 */
export async function unsuspendUser(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { accountStatus: 'ACTIVE' },
    });

    logger.info(`User unsuspended: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'User unsuspended',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Unsuspend user error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/admin/analytics
 * Get platform analytics (Admin only)
 */
export async function getAnalytics(req: Request, res: Response) {
  try {
    const [totalUsers, totalProperties, totalBookings, totalMessages, suspendedUsers] =
      await Promise.all([
        prisma.user.count(),
        prisma.property.count(),
        prisma.booking.count(),
        prisma.message.count(),
        prisma.user.count({ where: { accountStatus: 'SUSPENDED' } }),
      ]);

    const recentBookings = await prisma.booking.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
    });

    const analytics = {
      totalUsers,
      totalProperties,
      totalBookings,
      totalMessages,
      suspendedUsers,
      recentBookings,
      timestamp: new Date(),
    };

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: analytics,
    });
  } catch (error: any) {
    logger.error('Get analytics error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/admin/logs
 * Get audit logs (Admin only)
 */
export async function getAuditLogs(req: Request, res: Response) {
  try {
    const { action, resource, limit = 100, offset = 0 } = req.query;

    const where: any = {};

    if (action) where.action = action;
    if (resource) where.resource = resource;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: { select: { email: true, username: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: Math.min(parseInt(limit as string) || 100, 500),
        skip: parseInt(offset as string) || 0,
      }),
      prisma.auditLog.count({ where }),
    ]);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        logs,
        total,
        hasMore: parseInt(offset as string) + logs.length < total,
      },
    });
  } catch (error: any) {
    logger.error('Get audit logs error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/admin/reports
 * Get dispute/fraud reports (Admin only)
 */
export async function getReports(req: Request, res: Response) {
  try {
    const { status, limit = 50, offset = 0 } = req.query;

    // TODO: Create reports table/model in schema
    const reports = []; // Placeholder until reports table is created

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { reports, total: 0 },
    });
  } catch (error: any) {
    logger.error('Get reports error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/admin/reports/:id/resolve
 * Resolve dispute (Admin only)
 */
export async function resolveReport(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { resolution, notes } = req.body;

    // TODO: Update report status in database
    logger.info(`Report resolved: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Report resolved',
    });
  } catch (error: any) {
    logger.error('Resolve report error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/admin/trust-scores
 * Get users by trust score (Admin only)
 */
export async function getUsersByTrustScore(req: Request, res: Response) {
  try {
    const { minScore = 0, limit = 50, offset = 0 } = req.query;

    const users = await prisma.user.findMany({
      where: {
        trustScore: { gte: parseInt(minScore as string) },
      },
      select: {
        id: true,
        username: true,
        email: true,
        trustScore: true,
        userType: true,
      },
      orderBy: { trustScore: 'desc' },
      take: Math.min(parseInt(limit as string) || 50, 200),
      skip: parseInt(offset as string) || 0,
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: users,
    });
  } catch (error: any) {
    logger.error('Get users by trust score error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

export default {
  getAllUsers,
  suspendUser,
  unsuspendUser,
  getAnalytics,
  getAuditLogs,
  getReports,
  resolveReport,
  getUsersByTrustScore,
};
