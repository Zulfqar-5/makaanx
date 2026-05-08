import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { HTTP_STATUS, ERROR_MESSAGES, BOOKING_STATUSES } from '../constants';

const prisma = new PrismaClient();

/**
 * Booking Controller
 * Handles booking requests, approvals, and management
 */

/**
 * POST /api/v1/bookings
 * Create booking request (Tenant only)
 */
export async function createBooking(req: Request, res: Response) {
  try {
    const tenantId = (req as any).user?.id;
    const { propertyId, checkInDate, checkOutDate, message } = req.body;

    if (!tenantId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    // Verify property exists
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Property not found',
      });
    }

    // Check for existing overlapping bookings
    const overlap = await prisma.booking.findFirst({
      where: {
        propertyId,
        status: { in: ['PENDING', 'APPROVED'] },
        AND: [
          { checkInDate: { lte: new Date(checkOutDate) } },
          { checkOutDate: { gte: new Date(checkInDate) } },
        ],
      },
    });

    if (overlap) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        error: 'Property already booked for these dates',
      });
    }

    // Calculate total price
    const nights = Math.ceil(
      (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    const totalPrice = property.price * nights;

    const booking = await prisma.booking.create({
      data: {
        tenantId,
        propertyId,
        landlordId: property.landlordId,
        checkInDate: new Date(checkInDate),
        checkOutDate: new Date(checkOutDate),
        numberOfNights: nights,
        totalPrice,
        message,
        status: 'PENDING',
      },
      include: { property: true, tenant: true, landlord: true },
    });

    // Create notification for landlord
    await prisma.notification.create({
      data: {
        userId: property.landlordId,
        type: 'BOOKING_REQUEST',
        title: 'New booking request',
        content: `New booking request for ${property.title}`,
        data: { bookingId: booking.id },
      },
    });

    logger.info(`Booking created: ${booking.id}`);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Booking request created',
      data: booking,
    });
  } catch (error: any) {
    logger.error('Create booking error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/bookings
 * List user bookings
 */
export async function getBookings(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { status, limit = 10, offset = 0 } = req.query;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const where: any = {
      OR: [{ tenantId: userId }, { landlordId: userId }],
    };

    if (status) {
      where.status = status;
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          property: true,
          tenant: { select: { username: true, profile: true } },
          landlord: { select: { username: true, profile: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: Math.min(parseInt(limit as string) || 10, 50),
        skip: parseInt(offset as string) || 0,
      }),
      prisma.booking.count({ where }),
    ]);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        bookings,
        total,
        hasMore: parseInt(offset as string) + bookings.length < total,
      },
    });
  } catch (error: any) {
    logger.error('Get bookings error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/bookings/:id
 * Get booking details
 */
export async function getBookingById(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { property: true, tenant: true, landlord: true },
    });

    if (!booking) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Booking not found',
      });
    }

    // Check access
    if (booking.tenantId !== userId && booking.landlordId !== userId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You do not have access to this booking',
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: booking,
    });
  } catch (error: any) {
    logger.error('Get booking error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/bookings/:id/approve
 * Approve booking (Landlord only)
 */
export async function approveBooking(req: Request, res: Response) {
  try {
    const landlordId = (req as any).user?.id;
    const { id } = req.params;

    if (!landlordId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const booking = await prisma.booking.findUnique({ where: { id } });

    if (!booking || booking.landlordId !== landlordId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You can only approve your own bookings',
      });
    }

    if (booking.status !== 'PENDING') {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        error: 'Only pending bookings can be approved',
      });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: 'APPROVED' },
      include: { property: true, tenant: true },
    });

    // Notify tenant
    await prisma.notification.create({
      data: {
        userId: booking.tenantId,
        type: 'BOOKING_APPROVED',
        title: 'Booking approved',
        content: `Your booking for ${updated.property.title} has been approved`,
        data: { bookingId: id },
      },
    });

    logger.info(`Booking approved: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Booking approved',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Approve booking error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/bookings/:id/reject
 * Reject booking (Landlord only)
 */
export async function rejectBooking(req: Request, res: Response) {
  try {
    const landlordId = (req as any).user?.id;
    const { id } = req.params;
    const { reason } = req.body;

    if (!landlordId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const booking = await prisma.booking.findUnique({ where: { id } });

    if (!booking || booking.landlordId !== landlordId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You can only reject your own bookings',
      });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: 'REJECTED', rejectionReason: reason },
      include: { property: true, tenant: true },
    });

    // Notify tenant
    await prisma.notification.create({
      data: {
        userId: booking.tenantId,
        type: 'BOOKING_REJECTED',
        title: 'Booking rejected',
        content: `Your booking for ${updated.property.title} has been rejected`,
        data: { bookingId: id },
      },
    });

    logger.info(`Booking rejected: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Booking rejected',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Reject booking error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/bookings/:id/cancel
 * Cancel booking
 */
export async function cancelBooking(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const booking = await prisma.booking.findUnique({ where: { id } });

    if (!booking || (booking.tenantId !== userId && booking.landlordId !== userId)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You cannot cancel this booking',
      });
    }

    if (!['PENDING', 'APPROVED'].includes(booking.status)) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        error: 'Only pending or approved bookings can be cancelled',
      });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    logger.info(`Booking cancelled: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Booking cancelled',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Cancel booking error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

export default {
  createBooking,
  getBookings,
  getBookingById,
  approveBooking,
  rejectBooking,
  cancelBooking,
};
