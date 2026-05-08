# MakaanX Backend Documentation

## Overview

This is the production-grade backend for MakaanX, an AI-powered rental management system built with Express.js, TypeScript, PostgreSQL, and Socket.IO for real-time synchronization.

## Architecture

### Directory Structure

```
backend-express/
├── src/
│   ├── config/           # Configuration management (env, logger, constants)
│   ├── middleware/       # Express middleware (auth, validation, error handling)
│   ├── controllers/      # HTTP request handlers
│   ├── services/         # Business logic layer
│   ├── routes/           # API endpoint definitions
│   ├── validators/       # Joi validation schemas
│   ├── utils/            # Utility functions (tokens, passwords, dates, etc.)
│   ├── constants/        # Application constants and enums
│   ├── prisma/           # Database schema (schema.prisma)
│   ├── socket/           # Socket.IO event handlers for real-time sync
│   ├── types/            # TypeScript type definitions
│   └── app.ts            # Express app configuration and startup
├── .env.example          # Environment variables template
├── package.json          # Project dependencies
├── tsconfig.json         # TypeScript configuration
└── docker-compose.yml    # Docker configuration (planned)
```

## Key Features

### 1. Authentication & Authorization
- **JWT-based authentication** with access and refresh tokens
- **Role-based access control (RBAC)** for Tenant, Landlord, and Admin roles
- **Password hashing** using bcrypt with salt rounds
- **Session management** with token expiration
- **Multi-factor verification** support

### 2. User Verification System
- **CNIC document verification** with OCR extraction
- **Face detection and verification** using AI
- **Selfie matching** against CNIC photo
- **Admin approval workflow** with audit logs
- **Fraud detection** flags and risk scoring

### 3. Real-Time Synchronization (Socket.IO)
- **Live profile updates** across all connected devices
- **Instant property listing sync** when landlord updates
- **Real-time notifications** for bookings, messages, and alerts
- **User presence tracking** (online/offline status)
- **Typing indicators** for chat
- **Message delivery** confirmation

### 4. Property Management
- **CRUD operations** for properties
- **Advanced filtering and search** (price, bedrooms, location)
- **Image management** with upload support
- **Amenities and features** tracking
- **Availability calendar** management
- **Dynamic pricing** support

### 5. Booking & Rental System
- **Booking request workflow** with approval/rejection
- **Date conflict detection** for double-booking prevention
- **Automatic price calculation** based on duration
- **Rental agreement** storage
- **Booking lifecycle** tracking (Pending → Approved → Active → Completed)

### 6. Messaging System
- **Private messaging** between users
- **Message history** retrieval
- **Read status** tracking
- **File attachments** support
- **Typing indicators** via Socket.IO

### 7. Notification System
- **In-app notifications** for all events
- **Notification types**: Booking requests, approvals, rejections, messages, verification updates
- **Read/unread** status tracking
- **Bulk notifications** for admin announcements
- **Real-time delivery** via Socket.IO

### 8. Database Design
- **PostgreSQL** with Prisma ORM
- **13 core models**: User, Role, UserProfile, VerificationDocument, Property, Booking, Message, Notification, Session, AuditLog, AIChatHistory, Payment, Rating
- **Relational integrity** with foreign keys and cascading rules
- **Soft delete strategy** for data retention
- **Comprehensive indexing** for query performance

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL (v14+)
- Redis (optional, for caching)
- npm or pnpm package manager

### Installation

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Fill in the required values:
   - `DATABASE_URL`: PostgreSQL connection string
   - `JWT_SECRET`: Secret for signing JWT tokens
   - `REFRESH_TOKEN_SECRET`: Secret for refresh tokens
   - `FRONTEND_URL`: Next.js frontend URL
   - API keys for third-party services (Cloudinary, AWS, etc.)

3. **Set up database**
   ```bash
   npx prisma migrate dev --name init
   ```
   This creates all database tables

4. **Generate Prisma client**
   ```bash
   npx prisma generate
   ```

5. **Start development server**
   ```bash
   pnpm run dev
   ```
   Server runs on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/logout` - Logout user
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password` - Reset password with token

### Users
- `GET /api/v1/users/profile` - Get current user profile
- `PUT /api/v1/users/profile` - Update profile
- `GET /api/v1/users/:id` - Get user public profile
- `DELETE /api/v1/users/account` - Delete user account

### Properties
- `POST /api/v1/properties` - Create property (landlord)
- `GET /api/v1/properties` - List properties with filters
- `GET /api/v1/properties/:id` - Get property details
- `PUT /api/v1/properties/:id` - Update property
- `DELETE /api/v1/properties/:id` - Delete property
- `POST /api/v1/properties/:id/images` - Upload property images

### Bookings
- `POST /api/v1/bookings` - Create booking request
- `GET /api/v1/bookings` - Get user bookings
- `GET /api/v1/bookings/:id` - Get booking details
- `PUT /api/v1/bookings/:id/approve` - Approve booking (landlord)
- `PUT /api/v1/bookings/:id/reject` - Reject booking (landlord)
- `PUT /api/v1/bookings/:id/cancel` - Cancel booking

### Messages
- `POST /api/v1/messages` - Send message
- `GET /api/v1/messages/:recipientId` - Get conversation
- `GET /api/v1/messages/:id/read` - Mark message as read
- `GET /api/v1/messages/conversations` - Get user conversations

### Notifications
- `GET /api/v1/notifications` - Get user notifications
- `PUT /api/v1/notifications/:id/read` - Mark as read
- `DELETE /api/v1/notifications/:id` - Delete notification
- `PUT /api/v1/notifications/read-all` - Mark all as read

### Verification
- `POST /api/v1/verification/upload` - Upload verification document
- `GET /api/v1/verification/status` - Get verification status
- `GET /api/v1/verification/documents` - Get user documents
- `POST /api/v1/verification/face-check` - Perform face verification

## Socket.IO Events

### Client → Server (Listening)
```javascript
socket.emit('user:profile:updated', { profileData });
socket.emit('message:new', { recipientId, content });
socket.emit('booking:request', { propertyId, dates });
socket.emit('typing', { recipientId, isTyping: true });
```

### Server → Client (Emitting)
```javascript
io.emit('sync:profile', { userId, data });
io.emit('message:new', { senderId, content });
io.emit('booking:request', { bookingId, tenantId });
io.emit('notification:new', { type, message });
io.emit('user:online', { userId });
io.emit('user:offline', { userId });
```

## Services

### AuthService
- `signup()` - Create new user account
- `login()` - Authenticate user
- `refreshToken()` - Generate new access token
- `logout()` - Invalidate session
- `resetPassword()` - Reset forgotten password
- `verifyEmail()` - Verify email with OTP

### UserService
- `getUserById()` - Fetch user profile
- `updateProfile()` - Update user information
- `getUserByEmail()` - Find user by email
- `deleteUser()` - Delete user account

### PropertyService
- `createProperty()` - List new property
- `getProperties()` - Retrieve properties with filters
- `updateProperty()` - Modify property details
- `deleteProperty()` - Remove property listing
- `searchProperties()` - Advanced search functionality

### BookingService
- `createBooking()` - Submit booking request
- `getBookingById()` - Fetch booking details
- `getUserBookings()` - Get user's bookings
- `approveBooking()` - Accept booking request
- `rejectBooking()` - Decline booking request
- `cancelBooking()` - Cancel existing booking

### MessageService
- `sendMessage()` - Send new message
- `getConversation()` - Retrieve message history
- `markMessageAsRead()` - Update read status
- `getUserConversations()` - List user conversations

### NotificationService
- `createNotification()` - Create new notification
- `getUserNotifications()` - Fetch user notifications
- `markNotificationAsRead()` - Mark as read
- `markAllNotificationsAsRead()` - Read all notifications
- `deleteNotification()` - Remove notification

### VerificationService
- `uploadVerificationDocument()` - Upload CNIC/selfie
- `processOCR()` - Extract text from documents
- `performFaceVerification()` - Compare face images
- `approveVerification()` - Admin approval
- `rejectVerification()` - Admin rejection
- `getPendingVerifications()` - List pending docs

## Error Handling

All endpoints return standardized responses:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Operation failed",
  "error": "Error details",
  "statusCode": 400
}
```

## Security Best Practices

1. **Password Security**
   - Hashed with bcrypt (10 salt rounds)
   - Minimum 8 characters with uppercase, lowercase, numbers

2. **Token Management**
   - Access tokens expire in 1 hour
   - Refresh tokens expire in 7 days
   - Tokens stored in httpOnly cookies

3. **Request Validation**
   - Input sanitization middleware
   - Joi schema validation on all endpoints
   - Rate limiting (100 requests per 15 minutes)

4. **CORS & Security Headers**
   - Helmet.js for security headers
   - CORS configured for frontend origin
   - Content Security Policy enabled

5. **Database Security**
   - Connection pooling
   - Parameterized queries (via Prisma)
   - Sensitive data encryption at rest

## Testing

Run test suite:
```bash
pnpm run test
```

Generate coverage:
```bash
pnpm run test:coverage
```

## Deployment

### Docker Deployment
```bash
docker-compose up -d
```

### Environment Setup
Update `.env` with production values:
- Production database URL
- Strong JWT secrets
- Frontend production URL
- CDN/file storage URLs

### Database Migration
```bash
npx prisma migrate deploy
```

## Performance Optimization

1. **Database Indexing**
   - User email and username indexed
   - Property landlord ID indexed
   - Booking property/tenant IDs indexed

2. **Caching**
   - Redis for session storage
   - Property listings cache (30 minutes TTL)
   - User profile cache (1 hour TTL)

3. **Query Optimization**
   - Selective field retrieval
   - Relationship eager loading
   - Pagination on list endpoints

## Monitoring & Logging

- **Winston Logger**: Structured logging to console and files
- **Log Levels**: error, warn, info, debug
- **Log Files**: `logs/combined.log` and `logs/error.log`
- **Request Logging**: All API requests logged with timestamps

## Future Enhancements

1. **AI Integration**
   - FastAPI microservice for AI chat
   - Smart property recommendations
   - Fraud detection model

2. **Payment Processing**
   - Stripe integration
   - Invoice generation
   - Payment tracking

3. **Advanced Features**
   - Video tours for properties
   - Virtual tours with 3D models
   - Automated lease agreements
   - Rent payment automation

4. **Mobile App**
   - React Native mobile client
   - Push notifications
   - Offline-first sync

## Support & Contact

For questions or issues:
- GitHub Issues: [MakaanX Repository]
- Email: support@makaanx.com
- Documentation: [Full docs URL]

## License

Proprietary - MakaanX
