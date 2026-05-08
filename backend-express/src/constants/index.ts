// User roles
export const USER_ROLES = {
  TENANT: 'TENANT',
  LANDLORD: 'LANDLORD',
  ADMIN: 'ADMIN',
};

// Verification statuses
export const VERIFICATION_STATUSES = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
};

// Verification types
export const VERIFICATION_TYPES = {
  CNIC: 'CNIC',
  SELFIE: 'SELFIE',
  FACE_MATCH: 'FACE_MATCH',
};

// Booking statuses
export const BOOKING_STATUSES = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

// Property types
export const PROPERTY_TYPES = {
  APARTMENT: 'APARTMENT',
  HOUSE: 'HOUSE',
  STUDIO: 'STUDIO',
  SHARED_ROOM: 'SHARED_ROOM',
  OTHER: 'OTHER',
};

// Notification types
export const NOTIFICATION_TYPES = {
  BOOKING_REQUEST: 'BOOKING_REQUEST',
  BOOKING_APPROVED: 'BOOKING_APPROVED',
  BOOKING_REJECTED: 'BOOKING_REJECTED',
  PROFILE_UPDATE: 'PROFILE_UPDATE',
  VERIFICATION_APPROVED: 'VERIFICATION_APPROVED',
  VERIFICATION_REJECTED: 'VERIFICATION_REJECTED',
  NEW_MESSAGE: 'NEW_MESSAGE',
  PAYMENT_RECEIVED: 'PAYMENT_RECEIVED',
  SYSTEM_ALERT: 'SYSTEM_ALERT',
};

// Message types
export const MESSAGE_TYPES = {
  TEXT: 'TEXT',
  IMAGE: 'IMAGE',
  FILE: 'FILE',
  LOCATION: 'LOCATION',
};

// Error messages
export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_NOT_FOUND: 'User not found',
  EMAIL_ALREADY_EXISTS: 'Email already exists',
  USERNAME_ALREADY_EXISTS: 'Username already exists',
  ACCOUNT_LOCKED: 'Account is locked. Try again after 15 minutes',
  ACCOUNT_SUSPENDED: 'Your account has been suspended',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Forbidden',
  NOT_FOUND: 'Resource not found',
  INTERNAL_SERVER_ERROR: 'Internal server error',
  INVALID_FILE_TYPE: 'Invalid file type',
  FILE_TOO_LARGE: 'File is too large',
  VALIDATION_ERROR: 'Validation error',
};

// Success messages
export const SUCCESS_MESSAGES = {
  SIGNUP_SUCCESS: 'Account created successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logged out successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  EMAIL_VERIFIED: 'Email verified successfully',
  PHONE_VERIFIED: 'Phone verified successfully',
};

// API endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH_SIGNUP: '/api/v1/auth/signup',
  AUTH_LOGIN: '/api/v1/auth/login',
  AUTH_LOGOUT: '/api/v1/auth/logout',
  AUTH_REFRESH: '/api/v1/auth/refresh',
  AUTH_FORGOT_PASSWORD: '/api/v1/auth/forgot-password',
  AUTH_RESET_PASSWORD: '/api/v1/auth/reset-password',
  
  // Users
  USERS_PROFILE: '/api/v1/users/profile',
  USERS_UPDATE_PROFILE: '/api/v1/users/profile',
  
  // Properties
  PROPERTIES_LIST: '/api/v1/properties',
  PROPERTIES_CREATE: '/api/v1/properties',
  PROPERTIES_GET: '/api/v1/properties/:id',
  PROPERTIES_UPDATE: '/api/v1/properties/:id',
  PROPERTIES_DELETE: '/api/v1/properties/:id',
  
  // Bookings
  BOOKINGS_LIST: '/api/v1/bookings',
  BOOKINGS_CREATE: '/api/v1/bookings',
  BOOKINGS_UPDATE: '/api/v1/bookings/:id',
  
  // Messages
  MESSAGES_LIST: '/api/v1/messages',
  MESSAGES_SEND: '/api/v1/messages',
  
  // Verification
  VERIFICATION_UPLOAD: '/api/v1/verification/upload',
  VERIFICATION_STATUS: '/api/v1/verification/status',
};

// Socket.IO events
export const SOCKET_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  
  // User
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  USER_PROFILE_UPDATED: 'user:profileUpdated',
  
  // Notifications
  NOTIFICATION_NEW: 'notification:new',
  NOTIFICATION_READ: 'notification:read',
  
  // Messages
  MESSAGE_NEW: 'message:new',
  MESSAGE_READ: 'message:read',
  TYPING: 'typing',
  
  // Bookings
  BOOKING_REQUEST: 'booking:request',
  BOOKING_APPROVED: 'booking:approved',
  BOOKING_REJECTED: 'booking:rejected',
  
  // Real-time sync
  SYNC_PROFILE: 'sync:profile',
  SYNC_PROPERTY: 'sync:property',
  SYNC_LISTING: 'sync:listing',
};

// File size limits (in bytes)
export const FILE_LIMITS = {
  IMAGE_MAX_SIZE: 5 * 1024 * 1024, // 5MB
  DOCUMENT_MAX_SIZE: 10 * 1024 * 1024, // 10MB
  VIDEO_MAX_SIZE: 50 * 1024 * 1024, // 50MB
};

// Allowed file types
export const ALLOWED_FILE_TYPES = {
  IMAGES: ['image/jpeg', 'image/png', 'image/webp'],
  DOCUMENTS: ['image/jpeg', 'image/png', 'application/pdf'],
  VIDEOS: ['video/mp4', 'video/webm', 'video/quicktime'],
};

// Cache keys
export const CACHE_KEYS = {
  USER: (id: string) => `user:${id}`,
  PROPERTY: (id: string) => `property:${id}`,
  PROPERTIES_LIST: (filters: string) => `properties:list:${filters}`,
  USER_PROFILE: (id: string) => `user:profile:${id}`,
};

// Cache TTL (in seconds)
export const CACHE_TTL = {
  SHORT: 5 * 60, // 5 minutes
  MEDIUM: 30 * 60, // 30 minutes
  LONG: 2 * 60 * 60, // 2 hours
  VERY_LONG: 24 * 60 * 60, // 24 hours
};
