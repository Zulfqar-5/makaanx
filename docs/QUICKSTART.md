# MakaanX Backend - Quick Start Guide

## Prerequisites

- Node.js v24.15.0+
- Python 3.9+
- Docker & Docker Compose (optional, for containerized setup)
- PostgreSQL, MongoDB, Redis (or use Docker Compose)

## Quick Start (Using Docker Compose)

This is the easiest way to get started:

```bash
# 1. Clone the repository
git clone <repository-url>
cd makaanx-backend

# 2. Start all services
docker-compose up --build

# 3. Services will be available at:
# - API: http://localhost:3000
# - AI Service: http://localhost:8000
# - PostgreSQL: localhost:5432
# - MongoDB: localhost:27017
# - Redis: localhost:6379
```

## Manual Setup (Local Development)

### 1. Install Dependencies

**Node.js Backend:**
```bash
cd backend-node
npm install
```

**Python AI Service:**
```bash
cd ai-service-python
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r requirements.txt
```

### 2. Configure Environment Variables

**backend-node/.env:**
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your_secret_key_here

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

**ai-service-python/.env:**
```env
FASTAPI_ENV=development
API_PORT=8000
DEBUG=True
MONGODB_URI=mongodb://localhost:27017/makaanx
REDIS_URL=redis://localhost:6379/0
```

### 3. Set Up Databases

Make sure PostgreSQL, MongoDB, and Redis are running:

```bash
# PostgreSQL - Create database and run migrations
createdb makaanx_db
psql makaanx_db < backend-node/migrations/init.sql

# MongoDB - Should auto-create on first connection
# Redis - Should start and be ready to use
```

### 4. Start Services

**Terminal 1 - Node.js Backend:**
```bash
cd backend-node
npm start
# Runs on http://localhost:3000
```

**Terminal 2 - Python AI Service:**
```bash
cd ai-service-python
uvicorn main:app --reload --port 8000
# Runs on http://localhost:8000
```

## Testing the API

### Health Checks
```bash
# Backend API
curl http://localhost:3000/api/health

# AI Service
curl http://localhost:8000/api/v1/health
```

### User Registration
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "securepassword123",
    "user_type": "tenant"
  }'
```

### User Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "securepassword123"
  }'
```

### Create Property (Need JWT token from login)
```bash
TOKEN="your_jwt_token_here"
curl -X POST http://localhost:3000/api/properties \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Cozy 2 Bedroom Apartment",
    "description": "Beautiful apartment in downtown",
    "address": "123 Main St",
    "city": "New York",
    "rent_amount": 2500,
    "bedrooms": 2,
    "bathrooms": 1,
    "area_sqft": 1000,
    "amenities": ["wifi", "parking", "gym"],
    "available_from": "2024-06-01"
  }'
```

### Search Properties
```bash
curl "http://localhost:3000/api/properties/search?city=New%20York&min_rent=2000&max_rent=3000&bedrooms=2"
```

### AI Trust Score Calculation
```bash
curl -X POST http://localhost:8000/api/v1/trust-score \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "payment_history": [
      {"date": "2024-01-15", "amount": 1200, "status": "on_time"},
      {"date": "2024-02-15", "amount": 1200, "status": "on_time"}
    ],
    "reviews_count": 5,
    "average_rating": 4.5,
    "violations": 0
  }'
```

### AI Rent Prediction
```bash
curl -X POST http://localhost:8000/api/v1/rent-prediction \
  -H "Content-Type: application/json" \
  -d '{
    "location": "new york",
    "bedrooms": 2,
    "bathrooms": 1,
    "area_sqft": 1000,
    "amenities": ["wifi", "parking", "gym"],
    "property_age": 5
  }'
```

### AI Roommate Matching
```bash
curl -X POST http://localhost:8000/api/v1/roommate-match \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "preferences": {
      "gender": "any",
      "age_range": [20, 35],
      "occupation": "professional",
      "lifestyle": "moderate",
      "pets": false,
      "smoking": false
    },
    "budget": 1500,
    "location": "New York"
  }'
```

## Project Structure

```
makaanx-backend/
├── backend-node/
│   ├── config/          # Database configurations
│   ├── routes/          # API routes
│   ├── migrations/      # Database migrations
│   ├── index.js         # Main app file
│   ├── package.json
│   ├── .env
│   └── README.md
├── ai-service-python/
│   ├── main.py          # FastAPI app
│   ├── requirements.txt
│   ├── .env
│   └── README.md
├── ARCHITECTURE.md      # Detailed architecture docs
├── docker-compose.yml   # Docker setup
└── quick-start.md       # This file
```

## Common Commands

**Database Management:**
```bash
# PostgreSQL
psql makaanx_db                    # Connect to database
\dt                                # List tables
\df                                # List functions

# MongoDB
mongosh
use makaanx
show collections

# Redis
redis-cli
PING                               # Test connection
KEYS *                             # List all keys
```

**Docker Management:**
```bash
# Start services
docker-compose up

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Restart specific service
docker-compose restart backend-api

# Remove all data
docker-compose down -v
```

**Node.js Scripts:**
```bash
npm start           # Start server
npm test            # Run tests
npm run lint        # Run ESLint
npm run format      # Format code
```

**Python Commands:**
```bash
pip install -r requirements.txt        # Install dependencies
uvicorn main:app --reload              # Start development server
python -m pytest                       # Run tests
black .                                # Format code
flake8 .                               # Lint code
```

## Troubleshooting

### Port Already in Use
```bash
# Find and kill process using port 3000
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 npm start
```

### Database Connection Error
```bash
# Check if PostgreSQL is running
psql -U postgres -d makaanx_db

# Check MongoDB
mongosh

# Check Redis
redis-cli PING
```

### Module Not Found
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# For Python
rm -rf venv
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### JWT Token Expired
Get a new token by logging in again:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"securepassword123"}'
```

## Next Steps

1. **Read the Documentation**
   - [Backend README](./backend-node/README.md)
   - [AI Service README](./ai-service-python/README.md)
   - [Architecture Guide](./ARCHITECTURE.md)

2. **Set Up Your IDE**
   - Install ESLint extension for VS Code
   - Install Pylance for Python development
   - Set up code formatting with Prettier/Black

3. **Create Your First Property**
   - Register a landlord account
   - Create a property listing
   - Get AI predictions for the property

4. **Test the AI Features**
   - Calculate trust scores
   - Get rent predictions
   - Find roommate matches

## Support

For issues or questions:
- Check the README files in each service directory
- Review the ARCHITECTURE.md for detailed explanations
- Check logs for error messages: `docker-compose logs -f`

Happy coding! 🚀
