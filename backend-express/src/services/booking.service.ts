import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { ERROR_MESSAGES, BOOKING_STATUSES } from '../constants';

const prisma = new PrismaClient();

/**
 * Booking Service
 * Handles booking creation, updates, and status management
 */

/**
 * Create a booking request
 */
export async function createBooking(data: {
  tenantId: string;
  propertyId: string;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  rentalAgreement?: string;
}): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    // Check if property exists and is available
    const property = await prisma.property.findUnique({
      where: { id: data.propertyId },
    });

    if (!property || property.status !== 'AVAILABLE') {
      return { success: false, error: 'Property is not available' };
    }

    // Check for overlapping bookings
    const existingBooking = await prisma.booking.findFirst({
      where: {
        propertyId: data.propertyId,
        status: { in: ['APPROVED', 'ACTIVE'] },
        OR: [
          {
            checkInDate: { lte: data.checkOutDate },
            checkOutDate: { gte: data.checkInDate },
          },
        ],
      },
    });

    if (existingBooking) {
      return { success: false, error: 'Property is not available for these dates' };
    }

    const booking = await prisma.booking.create({
      data: {
        tenantId: data.tenantId,
        propertyId: data.propertyId,
        checkInDate: data.checkInDate,
        checkOutDate: data.checkOutDate,
        numberOfGuests: data.numberOfGuests,
        rentalAgreement: data.rentalAgreement,
        status: 'PENDING',
        totalPrice: property.price * getDaysBetween(data.checkInDate, data.checkOutDate),
      },
      include: { property: true, tenant: true },
    });

    logger.info(`Booking created: ${booking.id}`);

    return { success: true, data: booking };
  } catch (error: any) {
    logger.error('Create booking error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get booking by ID
 */
export async function getBookingById(bookingId: string): Promise<any> {
  try {
    return await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        property: true,
        tenant: { include: { profile: true } },
        landlord: { include: { profile: true } },
      },
    });
  } catch (error: any) {
    logger.error('Get booking error:', error);
    return null;
  }
}

/**
 * Get user's bookings
 */
export async function getUserBookings(
  userId: string,
  role: 'TENANT' | 'LANDLORD',
  filters?: { status?: string; limit?: number; offset?: number }
): Promise<{
  success: boolean;
  data?: any[];
  error?: string;
}> {
  try {
    const where: any = {};

    if (role === 'TENANT') {
      where.tenantId = userId;
    } else if (role === 'LANDLORD') {
      where.property = { landlordId: userId };
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        property: true,
        tenant: { include: { profile: true } },
      },
      take: filters?.limit || 10,
      skip: filters?.offset || 0,
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, data: bookings };
  } catch (error: any) {
    logger.error('Get user bookings error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Approve booking
 */
export async function approveBooking(bookingId: string): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'APPROVED' },
      include: { property: true, tenant: true },
    });

    logger.info(`Booking approved: ${bookingId}`);

    return { success: true, data: booking };
  } catch (error: any) {
    logger.error('Approve booking error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Reject booking
 */
export async function rejectBooking(
  bookingId: string,
  reason: string
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'REJECTED', rejectionReason: reason },
    });

    logger.info(`Booking rejected: ${bookingId}`);

    return { success: true, data: booking };
  } catch (error: any) {
    logger.error('Reject booking error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Cancel booking
 */
export async function cancelBooking(
  bookingId: string,
  reason: string
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED', cancellationReason: reason },
    });

    logger.info(`Booking cancelled: ${bookingId}`);

    return { success: true, data: booking };
  } catch (error: any) {
    logger.error('Cancel booking error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Helper function to calculate days between dates
 */
function getDaysBetween(startDate: Date, endDate: Date): number {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((endDate.getTime() - startDate.getTime()) / millisecondsPerDay);
}

export default {
  createBooking,
  getBookingById,
  getUserBookings,
  approveBooking,
  rejectBooking,
  cancelBooking,
};
