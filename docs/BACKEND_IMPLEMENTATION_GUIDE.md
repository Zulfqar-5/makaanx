# MakaanX Backend Implementation Guide

## Phase 1: Project Setup & Database Connection (Current)

### Step 1: Initialize Dependencies
```bash
cd backend-express
pnpm install
```

### Step 2: Configure Environment Variables
Create `.env` file with:
```env
# Server
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/makaanx_db

# JWT
JWT_SECRET=your-super-secret-jwt-key-here-min-32-chars
REFRESH_TOKEN_SECRET=your-super-secret-refresh-key-min-32-chars
RESET_TOKEN_SECRET=your-super-secret-reset-key-min-32-chars

# Frontend
FRONTEND_URL=http://localhost:3000

# Redis (optional)
REDIS_URL=redis://localhost:6379

# File Upload
CLOUDINARY_CLOUD_NAME=your-cloudinary-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# AI Service
AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_API_KEY=your-ai-api-key

# Email Service (for password reset, notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Third-party APIs
GOOGLE_VISION_API_KEY=for-ocr
AWS_REKOGNITION_KEY=for-face-detection
```

### Step 3: Set Up PostgreSQL Database

**Option A: Local PostgreSQL**
```bash
# macOS
brew install postgresql
brew services start postgresql

# Linux
sudo apt-get install postgresql
sudo systemctl start postgresql

# Windows
# Download from https://www.postgresql.org/download/windows/
```

**Option B: Docker PostgreSQL**
```bash
docker run -d \
  --name makaanx-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=makaanx_db \
  -p 5432:5432 \
  postgres:14
```

### Step 4: Run Prisma Migrations
```bash
# Create migration files
npx prisma migrate dev --name init

# This will:
# 1. Create database tables
# 2. Generate Prisma client
# 3. Seed data (if seed file exists)
```

### Step 5: Start Development Server
```bash
pnpm run dev
```

Server should start on `http://localhost:5000`

---

## Phase 2: Complete Authentication Implementation

### Services to Implement

#### AuthService (src/services/auth.service.ts)
Already skeleton created. Complete implementation includes:

**Methods to implement:**
1. ✅ `signup()` - User registration with profile creation
2. ✅ `login()` - Credential verification with token generation
3. ✅ `refreshToken()` - Generate new access token from refresh token
4. ✅ `logout()` - Invalidate sessions
5. ✅ `requestPasswordReset()` - Email password reset link
6. ✅ `resetPassword()` - Complete password reset
7. ✅ `changePassword()` - Update password (authenticated)
8. ✅ `verifyEmail()` - Email verification with OTP

**Key Features:**
- Password hashing with bcrypt
- JWT token generation and verification
- Session tracking in database
- Account lockout after failed attempts
- Audit logging

### Controllers to Implement

Create `src/controllers/auth.controller.ts`:
```typescript
export async function signup(req: Request, res: Response) {
  const { email, password, username, firstName, lastName, phoneNumber, userType } = req.body;
  
  const result = await AuthService.signup({
    email,
    password,
    username,
    firstName,
    lastName,
    phoneNumber,
    userType
  });
  
  if (!result.success) {
    return res.status(400).json(result);
  }
  
  res.status(201).json(result);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  
  const result = await AuthService.login({ email, password });
  
  if (!result.success) {
    return res.status(401).json(result);
  }
  
  // Set refresh token in httpOnly cookie
  res.cookie('refreshToken', result.data.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  
  res.json(result);
}

// ... more controllers
```

### Routes to Implement

Update `src/routes/auth.routes.ts`:
```typescript
import express from 'express';
import * as authController from '../controllers/auth.controller';
import { validate } from '../middleware';
import { signupSchema, loginSchema } from '../validators';

const router = express.Router();

router.post('/signup', validate(signupSchema), authController.signup);
router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.post('/refresh-token', authController.refreshToken);
router.post('/forgot-password', authController.requestPasswordReset);
router.post('/reset-password', authController.resetPassword);
router.put('/change-password', authController.changePassword);
router.post('/verify-email', authController.verifyEmail);

export default router;
```

### Testing Authentication

```bash
# Test signup
curl -X POST http://localhost:5000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123",
    "username": "testuser",
    "firstName": "Test",
    "lastName": "User",
    "userType": "TENANT"
  }'

# Test login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123"
  }'
```

---

## Phase 3: User Management Implementation

### UserService (src/services/user.service.ts)

**Methods to implement:**
1. `getUserById()` - Fetch user profile
2. `updateProfile()` - Update user information
3. `getUserByEmail()` - Find by email
4. `deleteUser()` - Soft delete
5. `suspendUser()` - Admin suspension
6. `getTrustScore()` - Calculate user trust score

### UserController (src/controllers/user.controller.ts)

```typescript
export async function getProfile(req: Request, res: Response) {
  const userId = req.user.id;
  
  const user = await UserService.getUserById(userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({ success: true, data: user });
}

export async function updateProfile(req: Request, res: Response) {
  const userId = req.user.id;
  const { firstName, lastName, bio, profileImage, address, phone } = req.body;
  
  const updated = await UserService.updateProfile(userId, {
    firstName,
    lastName,
    bio,
    profileImage,
    address,
    phone
  });
  
  // Emit Socket.IO event for real-time sync
  io.emit('sync:profile', { userId, data: updated });
  
  res.json({ success: true, data: updated });
}

// ... more controllers
```

### Routes (src/routes/user.routes.ts)

```typescript
router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, userController.updateProfile);
router.get('/:id', userController.getPublicProfile);
router.delete('/account', authenticate, userController.deleteAccount);
```

---

## Phase 4: Document Verification Implementation

### VerificationService (src/services/verification.service.ts)

Already created with methods:
1. ✅ `uploadVerificationDocument()` - Store document
2. ✅ `getUserVerificationDocuments()` - List documents
3. ✅ `processOCR()` - Extract text from CNIC
4. ✅ `performFaceVerification()` - Compare selfie with CNIC
5. ✅ `approveVerification()` - Admin approval
6. ✅ `rejectVerification()` - Admin rejection
7. ✅ `getPendingVerifications()` - Admin queue

### Integration Points

**1. Google Vision API for OCR**
```typescript
const vision = require('@google-cloud/vision');
const client = new vision.ImageAnnotatorClient();

async function extractCNICData(imageUrl: string) {
  const request = {
    image: { source: { imageUri: imageUrl } },
  };
  
  const [result] = await client.textDetection(request);
  const detections = result.textAnnotations;
  
  // Parse CNIC number, name, DOB from text
  return parseCNICData(detections);
}
```

**2. AWS Rekognition for Face Verification**
```typescript
const AWS = require('aws-sdk');
const rekognition = new AWS.Rekognition();

async function comparefaces(cnicImageUrl: string, selfieImageUrl: string) {
  const params = {
    SourceImage: { S3Object: { Bucket: 'bucket', Name: 'cnic.jpg' } },
    TargetImage: { S3Object: { Bucket: 'bucket', Name: 'selfie.jpg' } },
    SimilarityThreshold: 85
  };
  
  return rekognition.compareFaces(params).promise();
}
```

### Verification Routes (src/routes/verification.routes.ts)

```typescript
router.post('/upload', authenticate, uploadDocument);
router.get('/status', authenticate, getVerificationStatus);
router.get('/documents', authenticate, getUserDocuments);
router.post('/face-verify', authenticate, performFaceVerification);

// Admin routes
router.get('/admin/pending', authenticate, authorize('ADMIN'), getPendingVerifications);
router.put('/admin/approve/:id', authenticate, authorize('ADMIN'), approveVerification);
router.put('/admin/reject/:id', authenticate, authorize('ADMIN'), rejectVerification);
```

---

## Phase 5: Property Management Implementation

### PropertyService (src/services/property.service.ts)

Already created with methods:
1. ✅ `createProperty()` - Create listing
2. ✅ `getProperties()` - List with filters
3. ✅ `getPropertyById()` - Get details
4. ✅ `updateProperty()` - Edit listing
5. ✅ `deleteProperty()` - Remove listing
6. ✅ `searchProperties()` - Advanced search

### PropertyController

```typescript
export async function createProperty(req: Request, res: Response) {
  const landlordId = req.user.id;
  const { title, description, address, latitude, longitude, bedrooms, bathrooms, area, price, amenities } = req.body;
  
  // Validate landlord is LANDLORD role
  if (req.user.role !== 'LANDLORD') {
    return res.status(403).json({ error: 'Only landlords can create properties' });
  }
  
  const result = await PropertyService.createProperty({
    landlordId,
    title,
    description,
    address,
    latitude,
    longitude,
    bedrooms,
    bathrooms,
    area,
    price,
    amenities,
    images: []
  });
  
  if (result.success) {
    // Emit Socket.IO event
    io.emit('sync:listing', { propertyId: result.data.id, data: result.data });
  }
  
  res.status(201).json(result);
}

export async function getProperties(req: Request, res: Response) {
  const { landlordId, propertyType, minPrice, maxPrice, bedrooms, limit, offset } = req.query;
  
  const result = await PropertyService.getProperties({
    landlordId: landlordId as string,
    propertyType: propertyType as string,
    minPrice: minPrice ? parseInt(minPrice as string) : undefined,
    maxPrice: maxPrice ? parseInt(maxPrice as string) : undefined,
    bedrooms: bedrooms ? parseInt(bedrooms as string) : undefined,
    limit: limit ? parseInt(limit as string) : 10,
    offset: offset ? parseInt(offset as string) : 0
  });
  
  res.json(result);
}

export async function searchProperties(req: Request, res: Response) {
  const { searchTerm, location, minPrice, maxPrice, propertyType, bedrooms } = req.query;
  
  const result = await PropertyService.searchProperties({
    searchTerm: searchTerm as string,
    location: location as string,
    minPrice: minPrice ? parseInt(minPrice as string) : undefined,
    maxPrice: maxPrice ? parseInt(maxPrice as string) : undefined,
    propertyType: propertyType as string,
    bedrooms: bedrooms ? parseInt(bedrooms as string) : undefined
  });
  
  res.json(result);
}
```

### Property Image Upload

```typescript
import multer from 'multer';
import cloudinary from 'cloudinary';

const upload = multer({ storage: multer.memoryStorage() });

export async function uploadPropertyImages(req: Request, res: Response) {
  const propertyId = req.params.id;
  
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }
  
  const uploadPromises = (req.files as any[]).map(file => {
    return new Promise((resolve, reject) => {
      cloudinary.v2.uploader.upload_stream(
        { folder: `makaanx/properties/${propertyId}` },
        (error, result) => {
          if (error) reject(error);
          else resolve(result?.secure_url);
        }
      ).end(file.buffer);
    });
  });
  
  const imageUrls = await Promise.all(uploadPromises);
  
  const result = await PropertyService.addPropertyImage(propertyId, imageUrls[0]);
  
  res.json(result);
}
```

---

## Phase 6: Real-Time Synchronization (Socket.IO)

### Socket Events Setup

Already created in `src/socket/index.ts` with event handlers:

**Profile Updates:**
```typescript
socket.on('user:profile:updated', (data) => {
  // Broadcast to all clients
  io.emit('sync:profile', {
    userId: socket.data.userId,
    data,
    timestamp: new Date()
  });
});
```

**Property Updates:**
```typescript
socket.on('sync:listing', (data) => {
  // Broadcast property changes
  io.emit('sync:listing', {
    propertyId: data.propertyId,
    data,
    timestamp: new Date()
  });
});
```

**Messaging:**
```typescript
socket.on('message:new', (data) => {
  // Send to specific recipient
  io.to(`user:${data.recipientId}`).emit('message:new', {
    senderId: socket.data.userId,
    content: data.content,
    timestamp: new Date()
  });
});
```

**Booking Events:**
```typescript
socket.on('booking:request', (data) => {
  // Send to landlord
  io.to(`user:${data.landlordId}`).emit('booking:request', {
    bookingId: data.bookingId,
    tenantId: socket.data.userId,
    propertyId: data.propertyId
  });
});
```

### Frontend Integration

Update Next.js frontend to connect to Socket.IO:

```typescript
// lib/socket.ts
import io from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

let socket: any = null;

export function connectSocket(token: string) {
  if (socket) return socket;
  
  socket = io(SOCKET_URL, {
    auth: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5
  });
  
  // Listen for profile updates
  socket.on('sync:profile', (data) => {
    // Update global state or component
    window.dispatchEvent(new CustomEvent('profileUpdated', { detail: data }));
  });
  
  // Listen for messages
  socket.on('message:new', (data) => {
    window.dispatchEvent(new CustomEvent('messageReceived', { detail: data }));
  });
  
  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnect() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
```

---

## Phase 7: Booking & Rental Workflow

### BookingService (src/services/booking.service.ts)

Already created with methods:
1. ✅ `createBooking()` - Submit request
2. ✅ `getBookingById()` - Get details
3. ✅ `getUserBookings()` - List user bookings
4. ✅ `approveBooking()` - Accept (landlord)
5. ✅ `rejectBooking()` - Decline (landlord)
6. ✅ `cancelBooking()` - Cancel request

### Booking States & Transitions

```
PENDING → APPROVED → ACTIVE → COMPLETED
       ↘ REJECTED
       
ACTIVE → CANCELLED (anytime)
```

### BookingController

```typescript
export async function createBooking(req: Request, res: Response) {
  const tenantId = req.user.id;
  const { propertyId, checkInDate, checkOutDate, numberOfGuests } = req.body;
  
  const result = await BookingService.createBooking({
    tenantId,
    propertyId,
    checkInDate: new Date(checkInDate),
    checkOutDate: new Date(checkOutDate),
    numberOfGuests
  });
  
  if (result.success) {
    // Notify landlord via Socket.IO
    const property = result.data.property;
    io.to(`user:${property.landlordId}`).emit('booking:request', {
      bookingId: result.data.id,
      tenantId,
      propertyId,
      checkInDate: checkInDate,
      timestamp: new Date()
    });
    
    // Create notification
    await NotificationService.createNotification({
      userId: property.landlordId,
      type: 'BOOKING_REQUEST',
      title: 'New Booking Request',
      message: `New booking request for ${property.title}`,
      relatedData: { bookingId: result.data.id }
    });
  }
  
  res.status(201).json(result);
}

export async function approveBooking(req: Request, res: Response) {
  const landlordId = req.user.id;
  const bookingId = req.params.id;
  
  const result = await BookingService.approveBooking(bookingId);
  
  if (result.success) {
    // Notify tenant
    io.to(`user:${result.data.tenantId}`).emit('booking:approved', {
      bookingId: result.data.id,
      propertyId: result.data.propertyId
    });
    
    // Create notification
    await NotificationService.createNotification({
      userId: result.data.tenantId,
      type: 'BOOKING_APPROVED',
      title: 'Booking Approved',
      message: 'Your booking has been approved!'
    });
  }
  
  res.json(result);
}
```

---

## Phase 8: Messaging & Notifications

### MessageService (src/services/message.service.ts)

Already created with methods for sending messages and managing conversations.

### NotificationService (src/services/notification.service.ts)

Already created with methods for creating and managing notifications.

### Real-time Message Delivery

```typescript
socket.on('message:new', async (data) => {
  // Save to database
  const message = await MessageService.sendMessage({
    senderId: socket.data.userId,
    recipientId: data.recipientId,
    content: data.content
  });
  
  // Send to recipient in real-time
  io.to(`user:${data.recipientId}`).emit('message:new', {
    senderId: socket.data.userId,
    senderName: socket.data.userName,
    content: data.content,
    timestamp: new Date(),
    messageId: message.data.id
  });
  
  // Create notification
  await NotificationService.createNotification({
    userId: data.recipientId,
    type: 'NEW_MESSAGE',
    title: 'New Message',
    message: `${socket.data.userName}: ${data.content.substring(0, 50)}...`
  });
});
```

---

## Phase 9: Admin Panel Implementation

### Admin Routes (src/routes/admin.routes.ts)

```typescript
router.get('/users', authenticate, authorize('ADMIN'), adminController.getUsers);
router.get('/users/:id', authenticate, authorize('ADMIN'), adminController.getUserDetails);
router.put('/users/:id/suspend', authenticate, authorize('ADMIN'), adminController.suspendUser);
router.put('/users/:id/freeze', authenticate, authorize('ADMIN'), adminController.freezeUser);

router.get('/verifications/pending', authenticate, authorize('ADMIN'), adminController.getPendingVerifications);
router.put('/verifications/:id/approve', authenticate, authorize('ADMIN'), adminController.approveVerification);
router.put('/verifications/:id/reject', authenticate, authorize('ADMIN'), adminController.rejectVerification);

router.get('/bookings', authenticate, authorize('ADMIN'), adminController.getAllBookings);
router.get('/disputes', authenticate, authorize('ADMIN'), adminController.getDisputes);

router.get('/analytics', authenticate, authorize('ADMIN'), adminController.getAnalytics);
router.get('/audit-logs', authenticate, authorize('ADMIN'), adminController.getAuditLogs);
```

---

## Phase 10: Testing & Deployment

### Unit Tests

```bash
pnpm run test
```

Example test file `tests/auth.service.test.ts`:
```typescript
import { signup, login } from '../src/services/auth.service';

describe('AuthService', () => {
  test('signup should create new user', async () => {
    const result = await signup({
      email: 'test@example.com',
      password: 'TestPass123',
      username: 'testuser',
      userType: 'TENANT'
    });
    
    expect(result.success).toBe(true);
    expect(result.data.user.email).toBe('test@example.com');
  });
  
  test('login should return tokens', async () => {
    const result = await login({
      email: 'test@example.com',
      password: 'TestPass123'
    });
    
    expect(result.success).toBe(true);
    expect(result.data.accessToken).toBeDefined();
  });
});
```

### Docker Deployment

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

COPY . .

RUN pnpm run build
RUN npx prisma generate

EXPOSE 5000

CMD ["pnpm", "start"]
```

### Database Backup

```bash
pg_dump -U postgres makaanx_db > backup.sql
```

---

## Troubleshooting

### Database Connection Issues
```bash
# Check connection
psql -U postgres -h localhost -d makaanx_db -c "SELECT 1;"

# Reset database
dropdb makaanx_db
createdb makaanx_db
npx prisma migrate dev --name init
```

### JWT Token Issues
- Ensure `JWT_SECRET` is set and >32 chars
- Check token expiration
- Verify CORS allows credentials

### Socket.IO Connection Issues
- Check CORS origin matches frontend URL
- Verify socket middleware authentication
- Check browser console for connection errors

---

## Next Steps

1. ✅ Complete Phase 1-4 (Auth, Users, Verification, Properties)
2. Complete Phase 5-6 (Bookings, Real-time)
3. Implement Phase 7-8 (Messaging, Notifications)
4. Build Phase 9 (Admin Panel)
5. Deploy Phase 10 (Testing & Production)

Each phase takes 2-4 hours depending on complexity.
