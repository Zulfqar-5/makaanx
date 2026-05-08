import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import config from '../config';
import { USER_ROLES } from '../constants';

/**
 * JWT Token generation and validation
 */
export const tokenUtils = {
  generateAccessToken: (userId: string, role: string) => {
    return jwt.sign(
      { userId, role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  },

  generateRefreshToken: (userId: string) => {
    return jwt.sign(
      { userId },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn }
    );
  },

  verifyAccessToken: (token: string) => {
    try {
      return jwt.verify(token, config.jwt.secret) as any;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  },

  verifyRefreshToken: (token: string) => {
    try {
      return jwt.verify(token, config.jwt.refreshSecret) as any;
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  },

  generateTokenPair: (userId: string, role: string) => {
    return {
      accessToken: tokenUtils.generateAccessToken(userId, role),
      refreshToken: tokenUtils.generateRefreshToken(userId),
    };
  },
};

/**
 * Password hashing and verification
 */
export const passwordUtils = {
  hashPassword: async (password: string): Promise<string> => {
    return bcrypt.hash(password, config.security.bcryptRounds);
  },

  verifyPassword: async (password: string, hash: string): Promise<boolean> => {
    return bcrypt.compare(password, hash);
  },

  generateTempPassword: (): string => {
    return Math.random().toString(36).slice(-12);
  },
};

/**
 * Validation utilities
 */
export const validationUtils = {
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  isValidPhone: (phone: string): boolean => {
    const phoneRegex = /^(\+92|0)[0-9]{10}$/; // Pakistan phone format
    return phoneRegex.test(phone.replace(/\s+/g, ''));
  },

  isValidCNIC: (cnic: string): boolean => {
    const cnicRegex = /^[0-9]{5}-[0-9]{7}-[0-9]{1}$/; // Format: XXXXX-XXXXXXX-X
    return cnicRegex.test(cnic);
  },

  isValidPassword: (password: string): boolean => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  },

  isStrongPassword: (password: string): boolean => {
    return password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password);
  },
};

/**
 * String utilities
 */
export const stringUtils = {
  generateOTP: (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  },

  generateSlug: (text: string): string => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/^-+|-+$/g, '');
  },

  sanitizeString: (text: string): string => {
    return text.replace(/[<>\"'&]/g, (char) => {
      const escapeMap: { [key: string]: string } = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '&': '&amp;',
      };
      return escapeMap[char];
    });
  },

  truncate: (text: string, length: number): string => {
    return text.length > length ? text.substring(0, length) + '...' : text;
  },
};

/**
 * Date utilities
 */
export const dateUtils = {
  addHours: (date: Date, hours: number): Date => {
    const result = new Date(date);
    result.setHours(result.getHours() + hours);
    return result;
  },

  addDays: (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  addMinutes: (date: Date, minutes: number): Date => {
    const result = new Date(date);
    result.setMinutes(result.getMinutes() + minutes);
    return result;
  },

  isExpired: (date: Date): boolean => {
    return new Date() > date;
  },

  formatDate: (date: Date, format: string = 'YYYY-MM-DD'): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return format.replace('YYYY', String(year)).replace('MM', month).replace('DD', day);
  },
};

/**
 * Number utilities
 */
export const numberUtils = {
  formatCurrency: (amount: number, currency: string = 'PKR'): string => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency,
    }).format(amount);
  },

  roundToTwo: (num: number): number => {
    return Math.round(num * 100) / 100;
  },

  generateRandomNumber: (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },
};

/**
 * Object utilities
 */
export const objectUtils = {
  deepClone: (obj: any): any => {
    return JSON.parse(JSON.stringify(obj));
  },

  pickProperties: (obj: any, keys: string[]): any => {
    const result: any = {};
    keys.forEach((key) => {
      if (key in obj) {
        result[key] = obj[key];
      }
    });
    return result;
  },

  omitProperties: (obj: any, keys: string[]): any => {
    const result = { ...obj };
    keys.forEach((key) => {
      delete result[key];
    });
    return result;
  },
};

/**
 * URL utilities
 */
export const urlUtils = {
  buildUrl: (baseUrl: string, path: string, params?: Record<string, any>): string => {
    let url = `${baseUrl}${path}`;
    if (params) {
      const queryString = new URLSearchParams(params).toString();
      url = `${url}?${queryString}`;
    }
    return url;
  },

  getDistinctFileName: (originalName: string): string => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    const name = originalName.split('.')[0];
    const ext = originalName.split('.').pop();
    return `${name}-${timestamp}-${random}.${ext}`;
  },
};

/**
 * Role utilities
 */
export const roleUtils = {
  hasRole: (userRole: string, requiredRole: string | string[]): boolean => {
    if (Array.isArray(requiredRole)) {
      return requiredRole.includes(userRole);
    }
    return userRole === requiredRole;
  },

  hasPermission: (userRole: string, permission: string): boolean => {
    const rolePermissions: { [key: string]: string[] } = {
      [USER_ROLES.ADMIN]: ['*'], // All permissions
      [USER_ROLES.LANDLORD]: [
        'create:property',
        'edit:property',
        'delete:property',
        'view:bookings',
        'manage:bookings',
      ],
      [USER_ROLES.TENANT]: [
        'view:properties',
        'create:booking',
        'manage:bookings',
        'view:profile',
        'edit:profile',
      ],
    };

    const permissions = rolePermissions[userRole] || [];
    return permissions.includes('*') || permissions.includes(permission);
  },
};

export default {
  tokenUtils,
  passwordUtils,
  validationUtils,
  stringUtils,
  dateUtils,
  numberUtils,
  objectUtils,
  urlUtils,
  roleUtils,
};
