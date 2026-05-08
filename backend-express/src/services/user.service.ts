import { PrismaClient } from '@prisma/client';
import { objectUtils } from '../utils';
import logger from '../config/logger';

const prisma = new PrismaClient();

/**
 * User Service
 * Handles user profile, preferences, and settings
 */
export class UserService {
  /**
   * Get user by ID
   */
  static async getUserById(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          profile: true,
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Remove sensitive data
      return objectUtils.omitProperties(user, ['passwordHash']);
    } catch (error: any) {
      logger.error('Get user error:', error);
      throw error;
    }
  }

  /**
   * Get user profile
   */
  static async getUserProfile(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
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
        throw new Error('User not found');
      }

      return {
        ...objectUtils.omitProperties(user, ['passwordHash']),
        stats: user._count,
      };
    } catch (error: any) {
      logger.error('Get user profile error:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  static async updateUserProfile(userId: string, data: any) {
    try {
      // Separate user and profile data
      const userData = objectUtils.pickProperties(data, [
        'firstName',
        'lastName',
        'phoneNumber',
      ]);

      const profileData = objectUtils.pickProperties(data, [
        'bio',
        'timezone',
        'city',
        'province',
        'postalCode',
        'country',
        'latitude',
        'longitude',
        'preferredLanguage',
        'marketingEmails',
        'notificationsSMS',
        'notificationsEmail',
        'businessName',
        'taxId',
      ]);

      // Update user
      const user = await prisma.user.update({
        where: { id: userId },
        data: userData,
      });

      // Update profile
      if (Object.keys(profileData).length > 0) {
        await prisma.userProfile.update({
          where: { userId },
          data: profileData,
        });
      }

      logger.info(`User profile updated: ${userId}`);

      // Fetch and return updated data
      return this.getUserProfile(userId);
    } catch (error: any) {
      logger.error('Update user profile error:', error);
      throw error;
    }
  }

  /**
   * Update user avatar
   */
  static async updateUserAvatar(userId: string, imageUrl: string) {
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: { profileImage: imageUrl },
      });

      logger.info(`User avatar updated: ${userId}`);

      return objectUtils.omitProperties(user, ['passwordHash']);
    } catch (error: any) {
      logger.error('Update avatar error:', error);
      throw error;
    }
  }

  /**
   * Get user preferences
   */
  static async getUserPreferences(userId: string) {
    try {
      const profile = await prisma.userProfile.findUnique({
        where: { userId },
      });

      if (!profile) {
        throw new Error('Profile not found');
      }

      return {
        language: profile.preferredLanguage,
        timezone: profile.timezone,
        marketingEmails: profile.marketingEmails,
        notificationsSMS: profile.notificationsSMS,
        notificationsEmail: profile.notificationsEmail,
      };
    } catch (error: any) {
      logger.error('Get preferences error:', error);
      throw error;
    }
  }

  /**
   * Update user preferences
   */
  static async updateUserPreferences(userId: string, preferences: any) {
    try {
      await prisma.userProfile.update({
        where: { userId },
        data: {
          preferredLanguage: preferences.language,
          timezone: preferences.timezone,
          marketingEmails: preferences.marketingEmails,
          notificationsSMS: preferences.notificationsSMS,
          notificationsEmail: preferences.notificationsEmail,
        },
      });

      logger.info(`User preferences updated: ${userId}`);

      return this.getUserPreferences(userId);
    } catch (error: any) {
      logger.error('Update preferences error:', error);
      throw error;
    }
  }

  /**
   * Get user trust score
   */
  static async getUserTrustScore(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          trustScore: true,
          emailVerified: true,
          phoneVerified: true,
          verifications: {
            where: { status: 'APPROVED' },
          },
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      return {
        score: user.trustScore,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        documentsVerified: user.verifications.length > 0,
      };
    } catch (error: any) {
      logger.error('Get trust score error:', error);
      throw error;
    }
  }

  /**
   * Update user trust score
   */
  static async updateUserTrustScore(userId: string, score: number) {
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          trustScore: Math.min(100, Math.max(0, score)),
        },
      });

      logger.info(`User trust score updated: ${userId} -> ${user.trustScore}`);

      return user.trustScore;
    } catch (error: any) {
      logger.error('Update trust score error:', error);
      throw error;
    }
  }

  /**
   * Verify email
   */
  static async verifyEmail(userId: string) {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { emailVerified: true },
      });

      logger.info(`Email verified for user: ${userId}`);
    } catch (error: any) {
      logger.error('Verify email error:', error);
      throw error;
    }
  }

  /**
   * Verify phone
   */
  static async verifyPhone(userId: string) {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { phoneVerified: true },
      });

      logger.info(`Phone verified for user: ${userId}`);
    } catch (error: any) {
      logger.error('Verify phone error:', error);
      throw error;
    }
  }

  /**
   * Suspend user account
   */
  static async suspendUser(userId: string, reason: string) {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { isSuspended: true },
      });

      logger.warn(`User suspended: ${userId} - Reason: ${reason}`);
    } catch (error: any) {
      logger.error('Suspend user error:', error);
      throw error;
    }
  }

  /**
   * Unsuspend user account
   */
  static async unsuspendUser(userId: string) {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { isSuspended: false },
      });

      logger.info(`User unsuspended: ${userId}`);
    } catch (error: any) {
      logger.error('Unsuspend user error:', error);
      throw error;
    }
  }

  /**
   * Delete user account (soft delete)
   */
  static async deleteUser(userId: string) {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { deletedAt: new Date() },
      });

      logger.info(`User deleted: ${userId}`);
    } catch (error: any) {
      logger.error('Delete user error:', error);
      throw error;
    }
  }
}

export default UserService;
