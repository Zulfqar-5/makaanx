# MakaanX Backend Architecture & Implementation Guide

## Project Overview

MakaanX is a comprehensive property rental and roommate matching platform. This document outlines the complete backend architecture, setup, and implementation details.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                    │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP/REST & WebSocket
                          ↓
┌─────────────────────────────────────────────────────────────┐
│              API Gateway / Load Balancer                      │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┬──────────────┐
        ↓            ↓            ↓              ↓
    ┌────────┐ ┌──────────┐ ┌────────┐ ┌──────────────┐
    │Node.js │ │PostgreSQL│ │MongoDB │ │   Redis      │
    │Express │ │  (SQL)   │ │ (NoSQL)│ │  (Cache)     │
    └────────┘ └──────────┘ └────────┘ └──────────────┘
        │
        └──────────────┬────────────────────┐
                       ↓                    ↓
                  ┌──────────┐      ┌──────────────┐
                  │  Python  │      │   Message    │
                  │ FastAPI  │      │    Queue     │
                  │   (AI)   │      │  (RabbitMQ)  │
                  └──────────┘      └──────────────┘
```

## Technology Stack

### Backend Services
- **Primary API**: Node.js + Express.js
- **AI Microservice**: Python + FastAPI
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: WebSocket via Socket.io

### Databases
- **PostgreSQL**: Relational data (users, properties, payments, inquiries)
- **MongoDB**: NoSQL data (chat messages, logs, AI training data)
- **Redis**: Caching, session management, real-time data

### Security & Infrastructure
- **CORS**: Cross-Origin Resource Sharing
- **Helmet.js**: HTTP security headers
- **bcrypt**: Password hashing
- **Rate Limiting**: API protection
- **SQL Injection Prevention**: Prepared statements

## Database Schema

### PostgreSQL Tables

#### Users Table
```sql
users (
  id PRIMARY KEY,
  username UNIQUE,
  email UNIQUE,
  password_hash,
  first_name, last_name,
  phone_number,
  avatar_url,
  user_type ENUM ('landlord', 'tenant', 'admin'),
  trust_score DECIMAL (0.00-5.00),
  verified BOOLEAN,
  created_at, updated_at
)
```

#### Properties Table
```sql
properties (
  id PRIMARY KEY,
  landlord_id FK (users),
  title, description,
  address, city, state, postal_code, country,
  rent_amount,
  bedrooms, bathrooms, area_sqft,
  amenities JSON,
  images JSON,
  available_from DATE,
  status ENUM ('available', 'rented', 'maintenance'),
  created_at, updated_at
)
```

#### Property Inquiries Table
```sql
property_inquiries (
  id PRIMARY KEY,
  property_id FK (properties),
  tenant_id FK (users),
  landlord_id FK (users),
  message TEXT,
  status ENUM ('pending', 'accepted', 'rejected'),
  created_at, updated_at
)
```

#### Rent Payments Table
```sql
rent_payments (
  id PRIMARY KEY,
  property_id FK (properties),
  tenant_id FK (users),
  amount DECIMAL,
  payment_date DATE,
  due_date DATE,
  status ENUM ('pending', 'paid', 'overdue'),
  created_at, updated_at
)
```

### MongoDB Collections

#### Chat Messages Collection
```json
{
  "_id": ObjectId,
  "sender_id": Number,
  "recipient_id": Number,
  "message": String,
  "timestamp": Date,
  "read": Boolean
}
```

#### Activity Logs Collection
```json
{
  "_id": ObjectId,
  "user_id": Number,
  "action": String,
  "resource": String,
  "details": Object,
  "timestamp": Date,
  "ip_address": String
}
```

#### AI Training Data Collection
```json
{
  "_id": ObjectId,
  "model_type": String,
  "features": Object,
  "target": Mixed,
  "timestamp": Date,
  "version": String
}
```

## API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /login` - User login with username/password
- `POST /register` - New user registration
- `POST /refresh-token` - Refresh JWT token
- `POST /logout` - User logout

### User Management Routes (`/api/users`)
- `GET /` - List all users
- `GET /:id` - Get user profile
- `POST /register` - Register new user
- `PUT /:id` - Update user profile
- `PUT /:id/trust-score` - Update trust score
- `PUT /:id/verify` - Verify user
- `DELETE /:id` - Delete user account

### Property Management Routes (`/api/properties`)
- `GET /` - List available properties
- `GET /:id` - Get property details
- `GET /search` - Search properties by filters
- `POST /` - Create property (landlord)
- `PUT /:id` - Update property (landlord)
- `DELETE /:id` - Delete property (landlord)

### AI Service Routes (`http://localhost:8000/api/v1`)
- `POST /trust-score` - Calculate user trust score
- `POST /rent-prediction` - Predict property rent
- `POST /roommate-match` - Find roommate matches
- `GET /analytics/market-trends` - Get market trends
- `GET /health` - Service health check

## Deployment Checklist

### Pre-deployment
- [ ] Set up PostgreSQL database with proper backups
- [ ] Set up MongoDB cluster
- [ ] Configure Redis server
- [ ] Generate JWT secret key
- [ ] Set up SSL/TLS certificates
- [ ] Configure environment variables
- [ ] Run database migrations
- [ ] Test all API endpoints

### Production Configuration
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Configure rate limiting
- [ ] Set up monitoring/alerting
- [ ] Enable database logging
- [ ] Configure CORS properly
- [ ] Set up CDN for static assets
- [ ] Configure backup strategy

## Performance Optimization

### Caching Strategy
- Cache property listings (1 hour TTL)
- Cache user profiles (30 minutes TTL)
- Cache search results (15 minutes TTL)
- Use Redis for session management

### Database Optimization
- Create indexes on frequently queried columns
- Partition large tables by date
- Use connection pooling
- Monitor slow queries
- Regular VACUUM and ANALYZE

### API Optimization
- Implement pagination for large datasets
- Use database query optimization
- Enable gzip compression
- Minimize JSON payload size
- Implement request batching

## Error Handling

All API responses follow standard format:

**Success Response (200)**
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-05-06T10:30:00Z"
}
```

**Error Response (4xx/5xx)**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": { ... }
  },
  "timestamp": "2024-05-06T10:30:00Z"
}
```

## Security Best Practices

1. **Authentication**
   - JWT tokens expire in 1 hour
   - Refresh tokens expire in 7 days
   - Implement token rotation
   - Store tokens securely (httpOnly cookies)

2. **Authorization**
   - Implement role-based access control (RBAC)
   - Verify ownership before modifications
   - Validate user permissions on each endpoint

3. **Data Protection**
   - Hash passwords with bcrypt (10+ rounds)
   - Use prepared statements for queries
   - Validate all user inputs
   - Implement rate limiting
   - Use HTTPS everywhere

4. **Monitoring**
   - Log all authentication attempts
   - Monitor suspicious activity
   - Alert on failed login attempts
   - Track API usage

## Development Workflow

### Local Development
1. Clone repository
2. Install dependencies: `npm install` & `pip install -r requirements.txt`
3. Create `.env` file with local settings
4. Start databases: `docker-compose up`
5. Run migrations: `npm run migrate`
6. Start services:
   - Node.js: `npm start`
   - Python: `uvicorn main:app --reload`

### Testing
```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# Load testing
npm run test:load
```

### Code Quality
- ESLint for JavaScript
- Prettier for code formatting
- Pre-commit hooks for linting
- Code coverage threshold: 80%

## Monitoring & Logging

### Metrics to Monitor
- Response time (p50, p95, p99)
- Error rate
- Request volume
- Database query time
- Cache hit rate

### Logging
- Info level: Important business events
- Warning level: Unusual but recoverable situations
- Error level: Errors that need investigation
- Debug level: Development debugging

## Troubleshooting

### Common Issues

**PostgreSQL Connection Failed**
- Check database server is running
- Verify credentials in .env
- Check network connectivity
- Verify firewall rules

**MongoDB Connection Failed**
- Check MongoDB server status
- Verify connection string
- Check authentication credentials
- Verify network access

**API Rate Limiting**
- Implement exponential backoff
- Use request queuing
- Check rate limit headers
- Contact support for limit increase

## Future Enhancements

- [ ] GraphQL API
- [ ] Real-time notifications via WebSocket
- [ ] Payment integration (Stripe/PayPal)
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Video calling for property tours
- [ ] Advanced analytics dashboard
- [ ] Machine learning model improvements

## Support & Contact

For issues or questions:
- GitHub Issues: [Repository](https://github.com/makaanx/backend)
- Email: backend-support@makaanx.com
- Slack: [Workspace](https://makaanx.slack.com)

## License

MIT License - See LICENSE file for details
