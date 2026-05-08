import { Request, Response, NextFunction } from 'express';
import { tokenUtils, roleUtils } from '../utils';
import { ERROR_MESSAGES, USER_ROLES } from '../constants';
import logger from '../config/logger';

// Extend Express Request to include custom properties
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userRole?: string;
      user?: any;
    }
  }
}

/**
 * Authentication middleware - Verify JWT token
 */
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 'error',
        message: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const token = authHeader.substring(7);
    const decoded = tokenUtils.verifyAccessToken(token);

    req.userId = decoded.userId;
    req.userRole = decoded.role;

    next();
  } catch (error: any) {
    logger.error('Authentication error:', error);
    return res.status(401).json({
      status: 'error',
      message: ERROR_MESSAGES.UNAUTHORIZED,
    });
  }
};

/**
 * Authorization middleware - Check user role
 */
export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.userRole) {
      return res.status(401).json({
        status: 'error',
        message: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    if (!allowedRoles.includes(req.userRole)) {
      logger.warn(
        `Unauthorized access attempt by user ${req.userId} with role ${req.userRole}`
      );
      return res.status(403).json({
        status: 'error',
        message: ERROR_MESSAGES.FORBIDDEN,
      });
    }

    next();
  };
};

/**
 * Permission-based authorization middleware
 */
export const hasPermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.userRole) {
      return res.status(401).json({
        status: 'error',
        message: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    if (!roleUtils.hasPermission(req.userRole, permission)) {
      return res.status(403).json({
        status: 'error',
        message: ERROR_MESSAGES.FORBIDDEN,
      });
    }

    next();
  };
};

/**
 * Optional authentication - doesn't fail if no token
 */
export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = tokenUtils.verifyAccessToken(token);
      req.userId = decoded.userId;
      req.userRole = decoded.role;
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

/**
 * Error handling middleware
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Prisma validation error
  if (err.name === 'PrismaClientValidationError') {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid input data',
      errors: err.message,
    });
  }

  // Prisma unique constraint error
  if (err.code === 'P2002') {
    const field = err.meta?.target?.[0] || 'field';
    return res.status(400).json({
      status: 'error',
      message: `${field} already exists`,
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid token',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'error',
      message: 'Token expired',
    });
  }

  // Validation errors (from Joi)
  if (err.isJoi) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation error',
      details: err.details,
    });
  }

  // Custom errors with statusCode
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  // Default error
  res.status(500).json({
    status: 'error',
    message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
  });
};

/**
 * 404 Not Found middleware
 */
export const notFound = (req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`,
  });
};

/**
 * Request validation middleware
 */
export const validateRequest = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((detail: any) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(400).json({
        status: 'error',
        message: 'Validation error',
        details,
      });
    }

    req.body = value;
    next();
  };
};

/**
 * Rate limiting middleware - already handled by express-rate-limit in app setup
 */

/**
 * Request logging middleware
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });

  next();
};

/**
 * CORS middleware - handled by cors package in app setup
 */

/**
 * Security headers middleware - handled by helmet in app setup
 */

/**
 * Request sanitization middleware
 */
export const sanitizeInput = (req: Request, res: Response, next: NextFunction) => {
  // In production, use libraries like 'xss' and 'express-validator'
  // This is a basic example
  Object.keys(req.body).forEach((key) => {
    if (typeof req.body[key] === 'string') {
      // Remove potential XSS
      req.body[key] = req.body[key].trim();
    }
  });

  next();
};

/**
 * Paginate query parameters middleware
 */
export const parsePagination = (req: Request, res: Response, next: NextFunction) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
  const skip = (page - 1) * limit;

  req.body.pagination = { page, limit, skip };
  next();
};

/**
 * Parse query filters middleware
 */
export const parseFilters = (allowedFilters: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const filters: any = {};

    allowedFilters.forEach((filter) => {
      if (req.query[filter]) {
        filters[filter] = req.query[filter];
      }
    });

    req.body.filters = filters;
    next();
  };
};

export default {
  authenticate,
  authorize,
  hasPermission,
  optionalAuth,
  errorHandler,
  notFound,
  validateRequest,
  requestLogger,
  sanitizeInput,
  parsePagination,
  parseFilters,
};
