# MakaanX Backend - Quick Start Guide

**⏱️ Time to Get Running: 10 minutes**

---

## Step 1: Install Dependencies (2 minutes)

```bash
cd c:\Users\HP\OneDrive\Desktop\makanX\backend-express
pnpm install
```

This installs all 30 dependencies for production and development.

---

## Step 2: Set Up Environment Variables (2 minutes)

**Create `.env` file:**
```bash
cp .env.example .env
```

**Edit `.env` with these minimum values:**
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database - PostgreSQL (REQUIRED)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/makaanx_db

# JWT Secrets (Use random strings, min 32 characters)
JWT_SECRET=your-super-secret-jwt-key-here-minimum-32-characters-long-12345678
REFRESH_TOKEN_SECRET=your-super-secret-refresh-key-here-minimum-32-chars-long-12345
RESET_TOKEN_SECRET=your-super-secret-reset-key-here-minimum-32-chars-long-1234567

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Optional Services (for now)
# REDIS_URL=redis://localhost:6379
# CLOUDINARY_CLOUD_NAME=your-cloudinary
# CLOUDINARY_API_KEY=your-key
# CLOUDINARY_API_SECRET=your-secret
```

---

## Step 3: Set Up PostgreSQL Database (3 minutes)

### Option A: Using Local PostgreSQL

**macOS:**
```bash
brew install postgresql
brew services start postgresql
createdb makaanx_db
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install postgresql
sudo systemctl start postgresql
sudo -u postgres createdb makaanx_db
```

**Windows (using WSL):**
```bash
wsl
sudo apt-get install postgresql
sudo service postgresql start
createdb makaanx_db
```

### Option B: Using Docker (Recommended for quick setup)

```bash
docker run -d \
  --name makaanx-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=makaanx_db \
  -p 5432:5432 \
  postgres:14
```

### Verify Database Connection

```bash
psql -U postgres -h localhost -d makaanx_db -c "SELECT 1;"
```

Should output: `?column?` = 1

---

## Step 4: Run Database Migrations (2 minutes)

```bash
cd c:\Users\HP\OneDrive\Desktop\makanX\backend-express

# Generate Prisma client
npx prisma generate

# Run migrations (creates all tables)
npx prisma migrate dev --name init
```

This will:
- Create all 13 database tables
- Generate TypeScript types
- Show migration output

**Expected Output:**
```
✔ Prisma schema loaded from prisma/schema.prisma
✔ Database connection successful
✔ Migrations applied successfully
✔ Prisma client generated
```

---

## Step 5: Start Development Server (1 minute)

```bash
# From backend-express directory
pnpm run dev
```

**Expected Output:**
```
Server running on port 5000
Environment: development
Frontend URL: http://localhost:3000

✓ Socket.IO initialized
✓ Ready for connections
```

Server is now running on: **http://localhost:5000**

---

## Step 6: Verify Setup (1 minute)

**Test health endpoint:**
```bash
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "status": "success",
  "message": "Server is running",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

✅ **Backend is running!**

---

## Common Issues & Solutions

### ❌ Issue: "Database connection failed"
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution:**
1. Check PostgreSQL is running: `psql --version`
2. Verify DATABASE_URL in .env
3. Create database: `createdb makaanx_db`

### ❌ Issue: "Port 5000 already in use"
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:**
```bash
# Find process using port 5000
lsof -i :5000
# Kill process (replace PID with actual process ID)
kill -9 PID
```

### ❌ Issue: "Prisma client not found"
```
Error: Cannot find module '@prisma/client'
```
**Solution:**
```bash
npx prisma generate
pnpm install
```

### ❌ Issue: "JWT_SECRET not long enough"
```
Error: JWT secret must be at least 32 characters
```
**Solution:**
Edit `.env` and make JWT secrets longer (min 32 chars)

---

## Next: Test Authentication Endpoints

### 1. Test Signup

```bash
curl -X POST http://localhost:5000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "SecurePass123",
    "username": "testuser",
    "firstName": "Test",
    "lastName": "User",
    "phoneNumber": "+923001234567",
    "userType": "TENANT"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "id": "uuid...",
      "email": "testuser@example.com",
      "username": "testuser",
      "userType": "TENANT",
      "isVerified": false
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 2. Test Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "SecurePass123"
  }'
```

### 3. Test Health Check

```bash
curl http://localhost:5000/health
```

---

## Development Workflow

### Watch Mode for Development
Server automatically restarts when you edit files (via nodemon):
```bash
pnpm run dev
```

### Build for Production
```bash
pnpm run build
```
Creates `dist/` folder with compiled JavaScript

### Run Production Build
```bash
pnpm start
```

### View Database with Prisma Studio
```bash
npx prisma studio
```
Opens GUI at `http://localhost:5555`

### Run Linter
```bash
pnpm run lint
```

### Run Tests
```bash
pnpm run test
```

---

## Database Schema Inspection

### View All Tables
```bash
# Using psql
psql -U postgres -d makaanx_db -c "\dt"
```

### View Table Structure
```bash
# Using psql
psql -U postgres -d makaanx_db -c "\d users"
```

### Use Prisma Studio (GUI)
```bash
npx prisma studio
```

---

## Troubleshooting Database Issues

### Reset Database Completely
```bash
# WARNING: This deletes all data!
dropdb makaanx_db
createdb makaanx_db
npx prisma migrate dev --name init
```

### Check Database Connection
```bash
psql -U postgres -h localhost -d makaanx_db -c "SELECT COUNT(*) FROM users;"
```

### View Migrations
```bash
npx prisma migrate status
```

---

## Frontend Integration

### Update Frontend to Use Backend

**In `lib/api-client.ts`:**
```typescript
const API_URL = 'http://localhost:5000/api/v1';
```

**In `lib/socket.ts` (create this file):**
```typescript
import io from 'socket.io-client';

export const socket = io('http://localhost:5000', {
  auth: { token: localStorage.getItem('token') }
});
```

### Update Next.js Environment
Create or update `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

---

## File Structure Reference

```
backend-express/
├── src/
│   ├── app.ts              # Express app setup
│   ├── index.ts            # Server entry point
│   ├── config/
│   │   ├── index.ts        # Config management
│   │   └── logger.ts       # Winston logger
│   ├── middleware/
│   │   └── index.ts        # Auth, validation, errors
│   ├── controllers/        # HTTP handlers
│   ├── services/           # Business logic
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── property.service.ts
│   │   ├── booking.service.ts
│   │   ├── message.service.ts
│   │   ├── notification.service.ts
│   │   └── verification.service.ts
│   ├── routes/
│   │   └── auth.routes.ts
│   ├── validators/         # Joi schemas
│   ├── utils/              # Helpers
│   ├── constants/          # Enums & messages
│   ├── socket/             # Real-time events
│   └── prisma/
│       └── schema.prisma   # Database schema
├── .env.example            # Environment template
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript config
└── README.md               # Documentation
```

---

## Environment Checklist

Before running backend, verify:

- [ ] Node.js 18+ installed: `node --version`
- [ ] pnpm installed: `pnpm --version`
- [ ] PostgreSQL running: `psql --version`
- [ ] Database created: `createdb makaanx_db`
- [ ] `.env` file created with DATABASE_URL
- [ ] JWT secrets set (min 32 chars each)
- [ ] Dependencies installed: `pnpm install`
- [ ] Prisma client generated: `npx prisma generate`
- [ ] Migrations applied: `npx prisma migrate dev --name init`

---

## Ports Reference

| Service | Port | URL |
|---------|------|-----|
| Backend | 5000 | http://localhost:5000 |
| Frontend | 3000 | http://localhost:3000 |
| PostgreSQL | 5432 | localhost:5432 |
| Prisma Studio | 5555 | http://localhost:5555 |
| Redis | 6379 | localhost:6379 (optional) |

---

## Next Steps After Setup

1. ✅ Backend running on port 5000
2. ⏳ Update frontend to connect to backend
3. ⏳ Test auth endpoints
4. ⏳ Implement additional controllers
5. ⏳ Add property management endpoints
6. ⏳ Connect Socket.IO to frontend
7. ⏳ Test real-time synchronization

---

## Documentation Reference

| Document | Purpose |
|----------|---------|
| `README.md` | Full backend documentation |
| `BACKEND_SETUP_CHECKLIST.md` | Phase-by-phase implementation checklist |
| `BACKEND_IMPLEMENTATION_GUIDE.md` | Detailed implementation guide with code examples |
| `BACKEND_COMPLETION_SUMMARY.md` | Summary of what's been built |

---

## Quick Commands Reference

```bash
# Setup
pnpm install                           # Install dependencies
cp .env.example .env                   # Create environment file

# Database
npx prisma generate                    # Generate Prisma client
npx prisma migrate dev --name init     # Run migrations
npx prisma studio                      # Open database GUI

# Development
pnpm run dev                           # Start dev server
pnpm run build                         # Build for production
pnpm start                             # Start production server
pnpm run lint                          # Run linter
pnpm run test                          # Run tests

# Docker
pnpm run docker:build                  # Build Docker image
pnpm run docker:run                    # Run in Docker
```

---

## Getting Help

If something doesn't work:

1. Check `.env` file is correct
2. Verify PostgreSQL is running
3. Check port 5000 is available
4. Review error messages in terminal
5. Check logs in `logs/` directory
6. Read `README.md` for more info
7. Check `BACKEND_IMPLEMENTATION_GUIDE.md` for examples

---

## Success Indicators

✅ You know everything is working when:

1. Backend starts with no errors
2. Health endpoint returns 200
3. Database tables are created
4. Signup endpoint works
5. Login endpoint works
6. Token is returned
7. Frontend can call backend
8. Real-time events work (Socket.IO)

---

**Status**: ✅ Ready to Run!

Everything is set up and ready to go. Just follow these 6 steps and you'll have a production-grade backend running!

**Total Time**: ~15 minutes  
**Questions?**: Check the documentation files in `docs/` folder
