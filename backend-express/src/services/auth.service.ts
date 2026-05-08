import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { tokenUtils } from '../utils';
import logger from '../config/logger';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../constants';

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

/**
 * Authentication Service
 * Handles user signup, login, token management, etc.
 */
export class AuthService {
  /**
   * User signup
   */
  static async signup(data: {
    email: string;
    username: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    role: string;
  }) {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [{ email: data.email }, { username: data.username }],
        },
      });

      if (existingUser) {
        throw new Error(
          existingUser.email === data.email
            ? ERROR_MESSAGES.EMAIL_ALREADY_EXISTS
            : ERROR_MESSAGES.USERNAME_ALREADY_EXISTS
        );
      }

      // Validate password strength
      if (!validationUtils.isStrongPassword(data.password)) {
        throw new Error('Password is not strong enough');
      }

      // Hash password
      const passwordHash = await passwordUtils.hashPassword(data.password);

      // Create user
      const user = await prisma.user.create({
        data: {
          email: data.email,
          username: data.username,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          phoneNumber: data.phoneNumber,
          role: data.role as any,
        },
      });

      // Create user profile
      await prisma.userProfile.create({
        data: {
          userId: user.id,
        },
      });

      // Generate tokens
      const { accessToken, refreshToken } = tokenUtils.generateTokenPair(
        user.id,
        user.role
      );

      // Create session
      await prisma.session.create({
        data: {
          userId: user.id,
          token: accessToken,
          refreshToken,
          expiresAt: dateUtils.addHours(new Date(), 24),
        },
      });

      logger.info(`User signed up: ${user.email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          trustScore: user.trustScore,
        },
        accessToken,
        refreshToken,
      };
    } catch (error: any) {
      logger.error('Signup error:', error);
      throw error;
    }
  }

  /**
   * User login
   */
  static async login(email: string, password: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
      }

      // Check if account is suspended
      if (user.isSuspended) {
        throw new Error(ERROR_MESSAGES.ACCOUNT_SUSPENDED);
      }

      // Check if account is locked
      if (user.lockedUntil && new Date() < user.lockedUntil) {
        throw new Error(ERROR_MESSAGES.ACCOUNT_LOCKED);
      }

      // Verify password
      const isPasswordValid = await passwordUtils.verifyPassword(
        password,
        user.passwordHash
      );

      if (!isPasswordValid) {
        // Increment failed login attempts
        const attempts = user.loginAttempts + 1;
        let lockedUntil = null;

        if (attempts >= config.security.maxLoginAttempts) {
          lockedUntil = dateUtils.addMinutes(new Date(), 15);
        }

        await prisma.user.update({
          where: { id: user.id },
          data: {
            loginAttempts: attempts,
            lockedUntil,
          },
        });

        throw new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
      }

      // Reset login attempts
      await prisma.user.update({
        where: { id: user.id },
        data: {
          loginAttempts: 0,
          lockedUntil: null,
        },
      });

      // Generate tokens
      const { accessToken, refreshToken } = tokenUtils.generateTokenPair(
        user.id,
        user.role
      );

      // Create session
      await prisma.session.create({
        data: {
          userId: user.id,
          token: accessToken,
          refreshToken,
          expiresAt: dateUtils.addHours(new Date(), 24),
        },
      });

      logger.info(`User logged in: ${user.email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          trustScore: user.trustScore,
        },
        accessToken,
        refreshToken,
      };
    } catch (error: any) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  static async refreshAccessToken(refreshToken: string) {
    try {
      const decoded = tokenUtils.verifyRefreshToken(refreshToken);
      
      const session = await prisma.session.findUnique({
        where: { refreshToken },
      });

      if (!session || !session.isActive) {
        throw new Error('Invalid refresh token');
      }

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user) {
        throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
      }

      const newAccessToken = tokenUtils.generateAccessToken(user.id, user.role);

      // Update session
      await prisma.session.update({
        where: { id: session.id },
        data: {
          token: newAccessToken,
          expiresAt: dateUtils.addHours(new Date(), 24),
        },
      });

      return { accessToken: newAccessToken };
    } catch (error: any) {
      logger.error('Refresh token error:', error);
      throw error;
    }
  }

  /**
   * Logout
   */
  static async logout(userId: string, token: string) {
    try {
      await prisma.session.updateMany({
        where: {
          userId,
          token,
        },
        data: {
          isActive: false,
        },
      });

      logger.info(`User logged out: ${userId}`);
    } catch (error: any) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  /**
   * Send password reset email
   */
  static async sendPasswordResetEmail(email: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Don't reveal if user exists
        return;
      }

      const resetToken = tokenUtils.generateAccessToken(user.id, user.role);
      const resetLink = `${config.frontendUrl}/auth/reset-password?token=${resetToken}`;

      // TODO: Send email with resetLink using nodemailer

      logger.info(`Password reset email sent to: ${email}`);
    } catch (error: any) {
      logger.error('Send password reset email error:', error);
      throw error;
    }
  }

  /**
   * Reset password
   */
  static async resetPassword(token: string, newPassword: string) {
    try {
      const decoded = tokenUtils.verifyAccessToken(token);

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user) {
        throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
      }

      const passwordHash = await passwordUtils.hashPassword(newPassword);

      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      });

      logger.info(`Password reset for user: ${user.email}`);
    } catch (error: any) {
      logger.error('Reset password error:', error);
      throw error;
    }
  }
}

export default AuthService;
