import { Server as SocketIOServer, Socket } from 'socket.io';
import { tokenUtils } from '../utils';
import logger from '../config/logger';
import { SOCKET_EVENTS } from '../constants';

// Track connected users
const connectedUsers: Map<string, string> = new Map(); // userId -> socketId

/**
 * Setup Socket.IO event handlers
 */
export function setupSocketIO(io: SocketIOServer) {
  // Middleware to verify JWT token
  io.use((socket: Socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = tokenUtils.verifyAccessToken(token);
      socket.data.userId = decoded.userId;
      socket.data.userRole = decoded.role;

      next();
    } catch (error: any) {
      logger.error('Socket authentication error:', error);
      next(new Error('Invalid token'));
    }
  });

  // Connection handler
  io.on(SOCKET_EVENTS.CONNECT, (socket: Socket) => {
    const userId = socket.data.userId;
    connectedUsers.set(userId, socket.id);

    logger.info(`User connected: ${userId}`);

    // Join user to their own room for targeted notifications
    socket.join(`user:${userId}`);

    // Emit user online event
    io.emit(SOCKET_EVENTS.USER_ONLINE, { userId });

    // ============= USER EVENTS =============

    /**
     * User profile updated
     * Broadcast to all connected clients
     */
    socket.on(SOCKET_EVENTS.USER_PROFILE_UPDATED, (data) => {
      logger.info(`Profile updated for user: ${userId}`);

      // Broadcast to all clients
      io.emit(SOCKET_EVENTS.SYNC_PROFILE, {
        userId,
        data,
        timestamp: new Date(),
      });
    });

    // ============= NOTIFICATION EVENTS =============

    /**
     * New notification
     * Send to specific user
     */
    socket.on(SOCKET_EVENTS.NOTIFICATION_NEW, (data) => {
      io.to(`user:${data.recipientId}`).emit(SOCKET_EVENTS.NOTIFICATION_NEW, {
        type: data.type,
        title: data.title,
        message: data.message,
        relatedData: data.relatedData,
        timestamp: new Date(),
      });
    });

    /**
     * Mark notification as read
     */
    socket.on(SOCKET_EVENTS.NOTIFICATION_READ, (data) => {
      // Update in database via API call
      logger.info(`Notification read: ${data.notificationId}`);
    });

    // ============= MESSAGE EVENTS =============

    /**
     * New message
     * Send to recipient
     */
    socket.on(SOCKET_EVENTS.MESSAGE_NEW, (data) => {
      const recipientSocketId = connectedUsers.get(data.recipientId);

      if (recipientSocketId) {
        io.to(`user:${data.recipientId}`).emit(SOCKET_EVENTS.MESSAGE_NEW, {
          senderId: userId,
          senderName: data.senderName,
          content: data.content,
          type: data.type,
          timestamp: new Date(),
        });
      }

      logger.info(`Message from ${userId} to ${data.recipientId}`);
    });

    /**
     * User typing indicator
     */
    socket.on(SOCKET_EVENTS.TYPING, (data) => {
      io.to(`user:${data.recipientId}`).emit(SOCKET_EVENTS.TYPING, {
        senderId: userId,
        isTyping: true,
      });
    });

    /**
     * Mark message as read
     */
    socket.on(SOCKET_EVENTS.MESSAGE_READ, (data) => {
      logger.info(`Message read by user: ${userId}`);
    });

    // ============= BOOKING EVENTS =============

    /**
     * New booking request
     * Send to landlord
     */
    socket.on(SOCKET_EVENTS.BOOKING_REQUEST, (data) => {
      io.to(`user:${data.landlordId}`).emit(SOCKET_EVENTS.BOOKING_REQUEST, {
        bookingId: data.bookingId,
        tenantId: userId,
        propertyId: data.propertyId,
        checkInDate: data.checkInDate,
        timestamp: new Date(),
      });

      logger.info(`Booking request from ${userId} for property ${data.propertyId}`);
    });

    /**
     * Booking approved
     * Send to tenant
     */
    socket.on(SOCKET_EVENTS.BOOKING_APPROVED, (data) => {
      io.to(`user:${data.tenantId}`).emit(SOCKET_EVENTS.BOOKING_APPROVED, {
        bookingId: data.bookingId,
        propertyId: data.propertyId,
        timestamp: new Date(),
      });

      logger.info(`Booking approved: ${data.bookingId}`);
    });

    /**
     * Booking rejected
     * Send to tenant
     */
    socket.on(SOCKET_EVENTS.BOOKING_REJECTED, (data) => {
      io.to(`user:${data.tenantId}`).emit(SOCKET_EVENTS.BOOKING_REJECTED, {
        bookingId: data.bookingId,
        reason: data.reason,
        timestamp: new Date(),
      });

      logger.info(`Booking rejected: ${data.bookingId}`);
    });

    // ============= PROPERTY EVENTS =============

    /**
     * Property listing updated
     * Broadcast to all clients
     */
    socket.on(SOCKET_EVENTS.SYNC_LISTING, (data) => {
      io.emit(SOCKET_EVENTS.SYNC_LISTING, {
        propertyId: data.propertyId,
        data,
        timestamp: new Date(),
      });

      logger.info(`Property listing updated: ${data.propertyId}`);
    });

    /**
     * Property updated (images, description, etc.)
     */
    socket.on(SOCKET_EVENTS.SYNC_PROPERTY, (data) => {
      io.emit(SOCKET_EVENTS.SYNC_PROPERTY, {
        propertyId: data.propertyId,
        data,
        timestamp: new Date(),
      });

      logger.info(`Property updated: ${data.propertyId}`);
    });

    // ============= DISCONNECT =============

    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      connectedUsers.delete(userId);

      logger.info(`User disconnected: ${userId}`);

      // Emit user offline event
      io.emit(SOCKET_EVENTS.USER_OFFLINE, { userId });
    });

    // ============= ERROR HANDLING =============

    socket.on('error', (error) => {
      logger.error(`Socket error for user ${userId}:`, error);
    });
  });

  logger.info('Socket.IO initialized');
}

/**
 * Emit event to specific user
 */
export function emitToUser(io: SocketIOServer, userId: string, event: string, data: any) {
  io.to(`user:${userId}`).emit(event, data);
}

/**
 * Broadcast event to all users
 */
export function broadcastEvent(io: SocketIOServer, event: string, data: any) {
  io.emit(event, data);
}

/**
 * Broadcast event to all users except sender
 */
export function broadcastEventExcept(
  io: SocketIOServer,
  event: string,
  data: any,
  excludeUserId: string
) {
  io.emit(event, data); // In production, use socket.broadcast or filter
}

/**
 * Check if user is online
 */
export function isUserOnline(userId: string): boolean {
  return connectedUsers.has(userId);
}

/**
 * Get all connected users
 */
export function getConnectedUsers(): Map<string, string> {
  return connectedUsers;
}

export default { setupSocketIO, emitToUser, broadcastEvent, isUserOnline };
