import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants';

const prisma = new PrismaClient();

/**
 * User Controller
 * Handles user profile, search, and management
 */

/**
 * GET /api/v1/users/profile
 * Get current user profile
 */
export async function getProfile(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
      },
    });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    logger.error('Get profile error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/users/profile
 * Update user profile
 */
export async function updateProfile(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { firstName, lastName, bio, address, phone, dateOfBirth } = req.body;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        phoneNumber: phone,
        profile: {
          update: {
            firstName,
            lastName,
            bio,
            address,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
          },
        },
      },
      include: { profile: true },
    });

    logger.info(`Profile updated for user: ${userId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error: any) {
    logger.error('Update profile error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/users/:id
 * Get public user profile
 */
export async function getPublicProfile(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        _count: {
          select: {
            properties: true,
            bookings: true,
            messages: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    // Hide sensitive information
    const { passwordHash, ...publicUser } = user;

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: publicUser,
    });
  } catch (error: any) {
    logger.error('Get public profile error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/users/profile-image
 * Upload profile image
 */
export async function uploadProfileImage(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'No file uploaded',
      });
    }

    // TODO: Upload to Cloudinary/S3
    const imageUrl = `/uploads/profile/${userId}/${req.file.filename}`;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        profile: {
          update: {
            profileImage: imageUrl,
          },
        },
      },
      include: { profile: true },
    });

    logger.info(`Profile image uploaded for user: ${userId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Profile image uploaded',
      data: updatedUser,
    });
  } catch (error: any) {
    logger.error('Upload profile image error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * DELETE /api/v1/users/account
 * Delete user account
 */
export async function deleteAccount(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    // Soft delete by marking account as deleted
    await prisma.user.update({
      where: { id: userId },
      data: {
        accountStatus: 'DELETED',
      },
    });

    // Invalidate all sessions
    await prisma.session.deleteMany({
      where: { userId },
    });

    logger.info(`Account deleted: ${userId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error: any) {
    logger.error('Delete account error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/users
 * Search users (admin/public)
 */
export async function searchUsers(req: Request, res: Response) {
  try {
    const { query, limit = 10, offset = 0 } = req.query;

    const where: any = {};

    if (query) {
      where.OR = [
        { username: { contains: query as string, mode: 'insensitive' } },
        { email: { contains: query as string, mode: 'insensitive' } },
        { profile: { firstName: { contains: query as string, mode: 'insensitive' } } },
        { profile: { lastName: { contains: query as string, mode: 'insensitive' } } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          username: true,
          email: true,
          userType: true,
          trustScore: true,
          isVerified: true,
          profile: true,
        },
        take: Math.min(parseInt(limit as string) || 10, 50),
        skip: parseInt(offset as string) || 0,
      }),
      prisma.user.count({ where }),
    ]);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { users, total, hasMore: offset + users.length < total },
    });
  } catch (error: any) {
    logger.error('Search users error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

export default {
  getProfile,
  updateProfile,
  getPublicProfile,
  uploadProfileImage,
  deleteAccount,
  searchUsers,
};
