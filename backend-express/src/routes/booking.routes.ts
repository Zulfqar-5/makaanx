import express from 'express';
import * as bookingController from '../controllers/booking.controller';
import { authenticate, validateRequest } from '../middleware';
import { bookingValidators } from '../validators';

const router = express.Router();

/**
 * Booking Routes - /api/v1/bookings
 */

// POST /api/v1/bookings
router.post(
  '/',
  authenticate,
  validateRequest(bookingValidators.createBooking),
  bookingController.createBooking
);

// GET /api/v1/bookings
router.get('/', authenticate, bookingController.getBookings);

// GET /api/v1/bookings/:id
router.get('/:id', authenticate, bookingController.getBookingById);

// PUT /api/v1/bookings/:id/approve
router.put(
  '/:id/approve',
  authenticate,
  bookingController.approveBooking
);

// PUT /api/v1/bookings/:id/reject
router.put(
  '/:id/reject',
  authenticate,
  validateRequest(bookingValidators.rejectBooking),
  bookingController.rejectBooking
);

// PUT /api/v1/bookings/:id/cancel
router.put(
  '/:id/cancel',
  authenticate,
  bookingController.cancelBooking
);

export default router;
