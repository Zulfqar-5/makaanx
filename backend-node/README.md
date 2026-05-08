# MakaanX Backend - Node.js & Python Microservices

A production-ready backend for MakaanX, a property rental and roommate matching platform. Built with Express.js, PostgreSQL, MongoDB, and Python FastAPI microservices.

## Architecture

### Services
1. **Node.js (Express.js)** - Main REST API server
2. **Python (FastAPI)** - AI microservice for trust scoring, rent prediction, and roommate matching
3. **PostgreSQL** - Relational database for structured data
4. **MongoDB** - NoSQL database for chat, logs, and AI data
5. **Redis** - Caching and real-time data

## Setup Instructions

### Prerequisites
- Node.js v24.15.0+
- Python 3.9+
- PostgreSQL 12+
- MongoDB 4.4+
- Redis 6+

### Node.js Backend Setup

1. **Install dependencies:**
```bash
cd backend-node
npm install
```

2. **Configure environment variables:**
Create a `.env` file in the `backend-node` directory:
```
PORT=3000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=makaanx_db

MONGO_URI=mongodb://localhost:27017/makaanx
REDIS_HOST=localhost
REDIS_PORT=6379

AI_SERVICE_URL=http://localhost:8000
```

3. **Set up PostgreSQL database:**
```bash
psql -U postgres -d makaanx_db -f migrations/init.sql
```

4. **Start the server:**
```bash
npm start
```

Server will run on `http://localhost:3000`

### Python AI Service Setup

1. **Install dependencies:**
```bash
cd ai-service-python
pip install -r requirements.txt
```

2. **Start the FastAPI server:**
```bash
uvicorn main:app --reload --port 8000
```

Service will run on `http://localhost:8000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user and get JWT token

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users/register` - Register new user
- `PUT /api/users/:id` - Update user profile
- `PUT /api/users/:id/trust-score` - Update trust score (admin)
- `PUT /api/users/:id/verify` - Verify user account
- `DELETE /api/users/:id` - Delete user

### Properties
- `GET /api/properties` - Get all available properties
- `GET /api/properties/:id` - Get property by ID
- `GET /api/properties/search?city=...&min_rent=...&max_rent=...&bedrooms=...` - Search properties
- `POST /api/properties` - Create new property (landlord only)
- `PUT /api/properties/:id` - Update property (landlord only)
- `DELETE /api/properties/:id` - Delete property (landlord only)

## Database Schema

### Users Table
- id (PK)
- username (unique)
- email (unique)
- password_hash
- first_name, last_name, phone_number
- user_type (landlord, tenant, admin)
- trust_score (0.00 - 5.00)
- verified
- created_at, updated_at

### Properties Table
- id (PK)
- landlord_id (FK to users)
- title, description, address, city, state, postal_code
- rent_amount, bedrooms, bathrooms, area_sqft
- amenities (JSON), images (JSON)
- status (available, rented, maintenance)
- created_at, updated_at

### Property Inquiries Table
- id (PK)
- property_id (FK), tenant_id (FK), landlord_id (FK)
- message, status (pending, accepted, rejected)
- created_at, updated_at

### Rent Payments Table
- id (PK)
- property_id (FK), tenant_id (FK)
- amount, payment_date, due_date
- status (pending, paid, overdue)
- created_at, updated_at

## Features

✅ User authentication with JWT
✅ User management (registration, profile, verification)
✅ Property management (CRUD operations)
✅ Property search and filtering
✅ PostgreSQL integration with connection pooling
✅ MongoDB integration for chat and logs
✅ Redis caching support
✅ CORS and security middleware
✅ Error handling and validation
✅ AI microservice integration (Python FastAPI)

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- CORS configuration
- Helmet.js security headers
- Input validation
- Database prepared statements (SQL injection prevention)

## Project Structure

```
backend-node/
├── config/
│   ├── database.js       # PostgreSQL connection
│   ├── mongodb.js        # MongoDB connection
│   └── redis.js          # Redis connection
├── routes/
│   ├── auth.js           # Authentication endpoints
│   ├── users.js          # User management endpoints
│   └── properties.js     # Property management endpoints
├── migrations/
│   └── init.sql          # Database initialization script
├── index.js              # Main Express app
├── package.json          # Dependencies
└── .env                  # Environment configuration

ai-service-python/
├── main.py               # FastAPI app
├── requirements.txt      # Python dependencies
└── .env                  # Environment variables
```

## Testing API Endpoints

### Login (Get JWT Token)
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"password123"}'
```

### Register New User
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"username":"newuser","email":"user@example.com","password":"pass123","user_type":"tenant"}'
```

### Search Properties
```bash
curl "http://localhost:3000/api/properties/search?city=New%20York&min_rent=1000&max_rent=3000&bedrooms=2"
```

## Contributing

1. Follow the existing code structure and naming conventions
2. Test all endpoints before committing
3. Add error handling and validation for all routes
4. Document new features in this README

## License

MIT License
