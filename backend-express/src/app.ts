import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Server as SocketIOServer } from 'socket.io';
import { createServer } from 'http';

import config from './config';
import logger from './config/logger';
import { errorHandler, notFound, requestLogger, sanitizeInput, authenticate } from './middleware';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import propertyRoutes from './routes/property.routes';
import bookingRoutes from './routes/booking.routes';
import messageRoutes from './routes/message.routes';
import notificationRoutes from './routes/notification.routes';
import verificationRoutes from './routes/verification.routes';
import adminRoutes from './routes/admin.routes';
import aiRoutes from './routes/ai.routes';
import { setupSocketIO } from './socket';

/**
 * Initialize Express app
 */
export function createApp(): Express {
  const app = express();

  // Trust proxy
  app.set('trust proxy', 1);

  // ============= SECURITY MIDDLEWARE =============

  // Helmet for security headers
  app.use(helmet());

  // CORS
  app.use(
    cors({
      origin: config.cors.origin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/', limiter);

  // ============= BODY PARSING MIDDLEWARE =============

  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ limit: '10kb', extended: true }));

  // ============= REQUEST MIDDLEWARE =============

  // Request logging
  app.use(requestLogger);

  // Input sanitization
  app.use(sanitizeInput);

  // ============= STATIC FILES =============

  app.use('/public', express.static('public'));
  app.use('/uploads', express.static('uploads'));

  // ============= ROUTES =============

  // Health check
  app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'success',
      message: 'Server is running',
      timestamp: new Date().toISOString(),
    });
  });

  // API v1 routes
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/properties', propertyRoutes);
  app.use('/api/v1/bookings', bookingRoutes);
  app.use('/api/v1/messages', messageRoutes);
  app.use('/api/v1/notifications', notificationRoutes);
  app.use('/api/v1/verification', verificationRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/ai', aiRoutes);

  // API documentation
  app.get('/api/docs', (req: Request, res: Response) => {
    res.json({
      message: 'API Documentation',
      version: '1.0.0',
      endpoints: {
        auth: '/api/v1/auth',
        users: '/api/v1/users',
        properties: '/api/v1/properties',
        bookings: '/api/v1/bookings',
      },
    });
  });

  // ============= ERROR HANDLING =============

  // 404 Not Found
  app.use(notFound);

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
}

/**
 * Start server with Socket.IO
 */
export function startServer() {
  const app = createApp();
  const httpServer = createServer(app);

  // Setup Socket.IO
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: config.cors.origin,
      credentials: true,
    },
  });

  setupSocketIO(io);

  // Start listening
  httpServer.listen(config.port, () => {
    logger.info(`Server running on port ${config.port}`);
    logger.info(`Environment: ${config.nodeEnv}`);
    logger.info(`Frontend URL: ${config.frontendUrl}`);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    httpServer.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully');
    httpServer.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  });

  // Unhandled rejection
  process.on('unhandledRejection', (reason: any) => {
    logger.error('Unhandled Rejection:', reason);
    process.exit(1);
  });

  return httpServer;
}

export default createApp;
