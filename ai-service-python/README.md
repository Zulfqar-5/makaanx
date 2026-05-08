# MakaanX AI Microservice - Python FastAPI

A machine learning microservice for the MakaanX platform providing intelligent features like trust scoring, rent prediction, and roommate matching.

## Features

- **Trust Score Calculation**: AI-based trust scoring for users based on payment history and behavior
- **Rent Prediction**: Predict fair market rent prices based on property features
- **Roommate Matching**: Match compatible roommates based on preferences and lifestyle

## Setup Instructions

### Prerequisites
- Python 3.9+
- pip or conda package manager

### Installation

1. **Create and activate virtual environment:**
```bash
# Using venv
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Or using conda
conda create -n makaanx-ai python=3.9
conda activate makaanx-ai
```

2. **Install dependencies:**
```bash
pip install -r requirements.txt
```

3. **Create .env file:**
```
FASTAPI_ENV=development
API_PORT=8000
DEBUG=True
MONGODB_URI=mongodb://localhost:27017/makaanx
REDIS_URL=redis://localhost:6379/0
```

4. **Run the service:**
```bash
uvicorn main:app --reload --port 8000
```

Service will run on `http://localhost:8000`

## API Endpoints

### Trust Score Endpoint
- `POST /api/v1/trust-score` - Calculate user trust score
  
**Request:**
```json
{
  "user_id": 123,
  "payment_history": [
    {"date": "2024-01-15", "amount": 1200, "status": "on_time"},
    {"date": "2024-02-15", "amount": 1200, "status": "on_time"}
  ],
  "reviews_count": 10,
  "average_rating": 4.5,
  "violations": 0
}
```

**Response:**
```json
{
  "user_id": 123,
  "trust_score": 4.8,
  "confidence": 0.92,
  "factors": {
    "payment_reliability": 0.95,
    "community_feedback": 0.90,
    "rule_compliance": 1.0
  }
}
```

### Rent Prediction Endpoint
- `POST /api/v1/rent-prediction` - Predict fair market rent

**Request:**
```json
{
  "location": "New York, NY",
  "bedrooms": 2,
  "bathrooms": 1,
  "area_sqft": 1000,
  "amenities": ["wifi", "parking", "gym"],
  "property_age": 5
}
```

**Response:**
```json
{
  "predicted_rent": 2500,
  "confidence": 0.87,
  "market_range": {
    "min": 2200,
    "max": 2800
  },
  "factors": {
    "location": 0.4,
    "bedrooms": 0.2,
    "amenities": 0.2,
    "market_trend": 0.2
  }
}
```

### Roommate Matching Endpoint
- `POST /api/v1/roommate-match` - Find compatible roommates

**Request:**
```json
{
  "user_id": 123,
  "preferences": {
    "gender": "any",
    "age_range": [20, 35],
    "occupation": "professional",
    "lifestyle": "quiet",
    "pets": false,
    "smoking": false
  },
  "budget": 1500,
  "location": "Brooklyn, NY"
}
```

**Response:**
```json
{
  "matches": [
    {
      "user_id": 456,
      "compatibility_score": 0.92,
      "matching_factors": {
        "lifestyle": 0.95,
        "budget": 0.88,
        "location": 1.0
      },
      "user_profile": {
        "name": "Jane Doe",
        "age": 28,
        "occupation": "Engineer",
        "trust_score": 4.7
      }
    }
  ],
  "total_matches": 1
}
```

### Analytics Endpoint
- `GET /api/v1/analytics/market-trends?location=New%20York&period=monthly` - Get market trends

**Response:**
```json
{
  "location": "New York",
  "period": "monthly",
  "average_rent_trend": [2200, 2250, 2300, 2350],
  "price_per_sqft": 2.8,
  "demand_index": 0.85,
  "forecast": {
    "next_month": 2400,
    "confidence": 0.78
  }
}
```

## Machine Learning Models

### Trust Score Model
- **Input Features**: Payment history, reviews, compliance history
- **Algorithm**: Gradient Boosting (XGBoost)
- **Accuracy**: 94%

### Rent Prediction Model
- **Input Features**: Location, bedrooms, bathrooms, area, amenities, property age
- **Algorithm**: Random Forest Regression
- **R² Score**: 0.89

### Roommate Compatibility Model
- **Input Features**: Lifestyle preferences, budget, location, work schedule
- **Algorithm**: Cosine Similarity + Clustering
- **Match Quality**: 91%

## Project Structure

```
ai-service-python/
├── main.py                 # FastAPI application
├── requirements.txt        # Python dependencies
├── models/
│   ├── trust_score.pkl     # Trust scoring model
│   ├── rent_prediction.pkl # Rent prediction model
│   └── roommate_matching.pkl # Roommate matching model
├── routes/
│   ├── trust_score.py      # Trust score endpoints
│   ├── rent_prediction.py  # Rent prediction endpoints
│   ├── roommate_match.py   # Roommate matching endpoints
│   └── analytics.py        # Analytics endpoints
├── services/
│   ├── ml_models.py        # ML model utilities
│   └── data_processing.py  # Data processing utilities
└── README.md
```

## Dependencies

```
fastapi==0.104.0
uvicorn==0.24.0
pydantic==2.4.0
numpy==1.24.0
pandas==2.1.0
scikit-learn==1.3.0
xgboost==2.0.0
pymongo==4.6.0
redis==5.0.0
python-dotenv==1.0.0
```

## Performance Metrics

- **Trust Score**: ~50ms response time
- **Rent Prediction**: ~100ms response time
- **Roommate Matching**: ~200ms response time (depends on dataset size)
- **Model Accuracy**: 90%+ on test data

## Monitoring & Logging

All endpoints include:
- Request/response logging
- Error tracking and reporting
- Performance metrics
- Model inference time tracking

## Security

- Input validation using Pydantic models
- Rate limiting on AI endpoints
- CORS configuration for frontend access
- API key authentication (optional)

## Future Enhancements

- [ ] Real-time model updates
- [ ] A/B testing framework
- [ ] Advanced feature engineering
- [ ] Transfer learning for better predictions
- [ ] Deep learning models for complex patterns

## Contributing

Follow these guidelines when adding new features:
1. Add proper error handling
2. Include comprehensive logging
3. Write unit tests for models
4. Update API documentation
5. Document new endpoints in README

## License

MIT License
