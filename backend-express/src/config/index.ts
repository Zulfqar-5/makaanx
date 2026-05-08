import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Server
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  apiUrl: process.env.API_URL || 'http://localhost:5000',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Database
  database: {
    url: process.env.DATABASE_URL || 'postgresql://localhost/makaanx_db',
  },

  // Redis
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret',
    expiresIn: process.env.JWT_EXPIRY || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
  },

  // Email
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'noreply@makaanx.com',
  },

  // File storage
  storage: {
    cloudinary: {
      name: process.env.CLOUDINARY_NAME || '',
      key: process.env.CLOUDINARY_API_KEY || '',
      secret: process.env.CLOUDINARY_API_SECRET || '',
    },
    aws: {
      region: process.env.AWS_REGION || 'us-east-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      bucketName: process.env.S3_BUCKET_NAME || 'makaanx-uploads',
    },
  },

  // AI Services
  ai: {
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    serviceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  },

  // Document verification
  verification: {
    ocrApiKey: process.env.OCR_API_KEY || '',
    faceRecognitionKey: process.env.FACE_RECOGNITION_API_KEY || '',
  },

  // Security
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10'),
    maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5'),
    lockTime: process.env.LOCK_TIME || '15m',
    rateLimitWindow: process.env.RATE_LIMIT_WINDOW || '15m',
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  },

  // OAuth
  oauth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    },
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/app.log',
  },

  // CORS
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:3000').split(','),
  },

  // Session
  session: {
    secret: process.env.SESSION_SECRET || 'session-secret-change-in-production',
    expiry: process.env.SESSION_EXPIRY || '7d',
  },

  // Admin
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@makaanx.com',
  },
};

export default config;
