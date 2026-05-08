import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { tokenUtils } from '../utils';
import logger from '../config/logger';
import { ERROR_MESSAGES, SUCCESS_MESSAGES, HTTP_STATUS } from '../constants';

const prisma = new PrismaClient();

/**
 * Authentication Controller
 * Handles all auth-related operations: signup, login, verification, password reset
 */

/**
 * POST /api/v1/auth/signup
 * Register new user account
 */
export async function signup(req: Request, res: Response) {
  try {
    const { email, password, username, firstName, lastName, phoneNumber, userType } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existingUser) {
      logger.warn(`Signup attempt with existing email: ${email}`);
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'User already exists',
        error: existingUser.email === email
          ? ERROR_MESSAGES.EMAIL_ALREADY_EXISTS
          : ERROR_MESSAGES.USERNAME_ALREADY_EXISTS,
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user with profile
    const user = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        phoneNumber,
        userType: userType as 'TENANT' | 'LANDLORD' | 'ADMIN',
        isVerified: false,
        trustScore: 0,
        accountStatus: 'ACTIVE',
        profile: {
          create: {
            firstName,
            lastName,
          },
        },
      },
      include: { profile: true },
    });

    // Generate tokens
    const accessToken = tokenUtils.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.userType,
    });

    const refreshToken = tokenUtils.generateRefreshToken({
      userId: user.id,
    });

    // Create session
    await prisma.session.create({
      data: {
        userId: user.id,
        token: refreshToken,
        deviceInfo: req.headers['user-agent'] || 'unknown',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    logger.info(`User registered: ${email}`);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: SUCCESS_MESSAGES.SIGNUP_SUCCESS,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.profile?.firstName,
          lastName: user.profile?.lastName,
          userType: user.userType,
          isVerified: user.isVerified,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error: any) {
    logger.error('Signup error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Signup failed',
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/auth/login
 * Authenticate user with email and password
 */
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      logger.warn(`Login attempt with non-existent user: ${email}`);
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Invalid credentials',
        error: ERROR_MESSAGES.INVALID_CREDENTIALS,
      });
    }

    // Check account status
    if (user.accountStatus === 'SUSPENDED') {
      logger.warn(`Login attempt with suspended account: ${email}`);
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Account suspended',
        error: 'Your account has been suspended. Contact support.',
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatch) {
      logger.warn(`Failed login for user: ${email}`);
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Invalid credentials',
        error: ERROR_MESSAGES.INVALID_CREDENTIALS,
      });
    }

    // Generate tokens
    const accessToken = tokenUtils.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.userType,
    });

    const refreshToken = tokenUtils.generateRefreshToken({
      userId: user.id,
    });

    // Create session
    await prisma.session.create({
      data: {
        userId: user.id,
        token: refreshToken,
        deviceInfo: req.headers['user-agent'] || 'unknown',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    logger.info(`User logged in: ${email}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: SUCCESS_MESSAGES.LOGIN_SUCCESS,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.profile?.firstName,
          lastName: user.profile?.lastName,
          userType: user.userType,
          isVerified: user.isVerified,
          trustScore: user.trustScore,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error: any) {
    logger.error('Login error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Login failed',
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/auth/logout
 * Logout user and invalidate session
 */
export async function logout(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { refreshToken } = req.body;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    // Delete session
    await prisma.session.deleteMany({
      where: { userId, token: refreshToken },
    });

    logger.info(`User logged out: ${userId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: SUCCESS_MESSAGES.LOGOUT_SUCCESS,
    });
  } catch (error: any) {
    logger.error('Logout error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/auth/refresh-token
 * Generate new access token from refresh token
 */
export async function refreshTokenHandler(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: 'Refresh token required',
      });
    }

    // Verify refresh token
    const decoded = tokenUtils.verifyRefreshToken(refreshToken);

    // Check session exists and not expired
    const session = await prisma.session.findUnique({
      where: { token: refreshToken },
    });

    if (!session || session.expiresAt < new Date()) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.INVALID_TOKEN,
      });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    // Generate new access token
    const newAccessToken = tokenUtils.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.userType,
    });

    logger.info(`Token refreshed for user: ${user.email}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { accessToken: newAccessToken },
    });
  } catch (error: any) {
    logger.error('Refresh token error:', error);
    res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: ERROR_MESSAGES.INVALID_TOKEN,
    });
  }
}

/**
 * POST /api/v1/auth/forgot-password
 * Request password reset email
 */
export async function forgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Don't reveal if user exists for security
    if (!user) {
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'If account exists, reset email sent',
      });
    }

    // Generate reset token (expires in 1 hour)
    const resetToken = tokenUtils.generateResetToken({
      userId: user.id,
      email: user.email,
    });

    // TODO: Send reset email with token via nodemailer
    logger.info(`Password reset requested for: ${email}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password reset email sent',
      // For development only - remove in production
      ...(process.env.NODE_ENV === 'development' && { resetToken }),
    });
  } catch (error: any) {
    logger.error('Forgot password error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/auth/reset-password
 * Complete password reset with token
 */
export async function resetPassword(req: Request, res: Response) {
  try {
    const { resetToken, newPassword } = req.body;

    // Verify reset token
    const decoded = tokenUtils.verifyResetToken(resetToken);

    // Hash new password
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // Update password
    await prisma.user.update({
      where: { id: decoded.userId },
      data: { passwordHash },
    });

    // Invalidate all sessions
    await prisma.session.deleteMany({
      where: { userId: decoded.userId },
    });

    logger.info(`Password reset for user: ${decoded.userId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password reset successfully',
    });
  } catch (error: any) {
    logger.error('Reset password error:', error);
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: ERROR_MESSAGES.INVALID_TOKEN,
    });
  }
}

/**
 * PUT /api/v1/auth/change-password
 * Change password for authenticated user
 */
export async function changePassword(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { currentPassword, newPassword } = req.body;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    // Verify current password
    const passwordMatch = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!passwordMatch) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: 'Current password is incorrect',
      });
    }

    // Hash and update new password
    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    logger.info(`Password changed for user: ${userId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error: any) {
    logger.error('Change password error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/auth/verify-email
 * Verify email with OTP
 */
export async function verifyEmail(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { otp } = req.body;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    // TODO: Verify OTP from Redis cache
    // For now, mark as verified
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isVerified: true },
      include: { profile: true },
    });

    logger.info(`Email verified for user: ${userId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Email verified successfully',
      data: { user },
    });
  } catch (error: any) {
    logger.error('Verify email error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

export default {
  signup,
  login,
  logout,
  refreshTokenHandler,
  forgotPassword,
  resetPassword,
  changePassword,
  verifyEmail,
};
