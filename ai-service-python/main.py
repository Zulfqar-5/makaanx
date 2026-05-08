from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import numpy as np
import json
import logging
from datetime import datetime
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="MakaanX AI Service",
    description="AI microservice for trust scoring, rent prediction, and roommate matching",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== Request Models ====================

class PaymentRecord(BaseModel):
    date: str
    amount: float
    status: str  # "on_time", "late", "missed"

class TrustScoreRequest(BaseModel):
    user_id: int
    payment_history: List[PaymentRecord]
    reviews_count: int = 0
    average_rating: float = 0.0
    violations: int = 0

class TrustScoreResponse(BaseModel):
    user_id: int
    trust_score: float
    confidence: float
    factors: Dict[str, float]

class RentPredictionRequest(BaseModel):
    location: str
    bedrooms: int
    bathrooms: int
    area_sqft: int
    amenities: List[str] = []
    property_age: int = 0

class RentPredictionResponse(BaseModel):
    predicted_rent: float
    confidence: float
    market_range: Dict[str, float]
    factors: Dict[str, float]

class RoommatePreferences(BaseModel):
    gender: str = "any"
    age_range: List[int] = [18, 65]
    occupation: Optional[str] = None
    lifestyle: str = "moderate"
    pets: bool = False
    smoking: bool = False

class RoommateMatchRequest(BaseModel):
    user_id: int
    preferences: RoommatePreferences
    budget: float
    location: str

class UserProfile(BaseModel):
    user_id: int
    name: str
    age: int
    occupation: str
    trust_score: float

class RoommateMatch(BaseModel):
    user_id: int
    compatibility_score: float
    matching_factors: Dict[str, float]
    user_profile: UserProfile

class RoommateMatchResponse(BaseModel):
    matches: List[RoommateMatch]
    total_matches: int

# ==================== Helper Functions ====================

def calculate_trust_score(payment_history: List[PaymentRecord], reviews_count: int, average_rating: float, violations: int) -> tuple:
    """Calculate trust score based on multiple factors"""
    
    # Payment reliability factor (0-1)
    if len(payment_history) > 0:
        on_time_count = sum(1 for p in payment_history if p.status == "on_time")
        payment_reliability = on_time_count / len(payment_history)
    else:
        payment_reliability = 0.0
    
    # Community feedback factor (0-1)
    community_feedback = min(average_rating / 5.0, 1.0) if average_rating > 0 else 0.0
    
    # Rule compliance factor (0-1)
    rule_compliance = max(1.0 - (violations * 0.2), 0.0)
    
    # Weighted score
    trust_score = (payment_reliability * 0.5 + community_feedback * 0.3 + rule_compliance * 0.2) * 5
    trust_score = min(max(trust_score, 0.0), 5.0)
    
    # Confidence based on data points
    confidence = min(len(payment_history) / 10.0 * 0.5 + reviews_count / 20.0 * 0.5, 1.0)
    
    factors = {
        "payment_reliability": round(payment_reliability, 2),
        "community_feedback": round(community_feedback, 2),
        "rule_compliance": round(rule_compliance, 2)
    }
    
    return round(trust_score, 2), round(confidence, 2), factors

def predict_rent(location: str, bedrooms: int, bathrooms: int, area_sqft: int, amenities: List[str], property_age: int) -> tuple:
    """Predict rent price using a simple model"""
    
    # Base price for location
    location_prices = {
        "new york": 2500,
        "san francisco": 3000,
        "los angeles": 2200,
        "chicago": 1500,
        "houston": 1200,
        "default": 1800
    }
    
    base_price = location_prices.get(location.lower(), location_prices["default"])
    
    # Adjust for bedrooms and bathrooms
    bedroom_factor = bedrooms * 300
    bathroom_factor = bathrooms * 200
    
    # Adjust for area (price per sqft)
    area_factor = area_sqft * 2.0
    
    # Amenities adjustment
    amenity_values = {
        "wifi": 100,
        "parking": 150,
        "gym": 120,
        "pool": 200,
        "laundry": 80,
        "air_conditioning": 100,
        "heating": 80
    }
    
    amenity_factor = sum(amenity_values.get(a.lower(), 0) for a in amenities)
    
    # Property age depreciation (-2% per year)
    age_factor = 1.0 - (property_age * 0.02)
    age_factor = max(age_factor, 0.7)  # Max 30% depreciation
    
    # Calculate predicted rent
    predicted_rent = (base_price + bedroom_factor + bathroom_factor + area_factor + amenity_factor) * age_factor
    
    # Confidence based on data completeness
    confidence = 0.7 + (len(amenities) * 0.05)
    confidence = min(confidence, 1.0)
    
    # Market range (±15%)
    market_range = {
        "min": round(predicted_rent * 0.85, 2),
        "max": round(predicted_rent * 1.15, 2)
    }
    
    factors = {
        "location": 0.4,
        "bedrooms": 0.2,
        "amenities": 0.2,
        "market_trend": 0.2
    }
    
    return round(predicted_rent, 2), round(confidence, 2), market_range, factors

def calculate_roommate_compatibility(prefs1: RoommatePreferences, prefs2: RoommatePreferences) -> float:
    """Calculate compatibility score between two roommates"""
    
    compatibility = 0.0
    
    # Gender compatibility
    if prefs1.gender == "any" or prefs2.gender == "any" or prefs1.gender == prefs2.gender:
        compatibility += 1.0
    
    # Lifestyle compatibility
    lifestyle_scores = {
        "quiet": {"quiet": 1.0, "moderate": 0.6, "social": 0.2},
        "moderate": {"quiet": 0.6, "moderate": 1.0, "social": 0.7},
        "social": {"quiet": 0.2, "moderate": 0.7, "social": 1.0}
    }
    compatibility += lifestyle_scores.get(prefs1.lifestyle, {}).get(prefs2.lifestyle, 0.5)
    
    # Pets compatibility
    if (prefs1.pets and prefs2.pets) or (not prefs1.pets and not prefs2.pets):
        compatibility += 1.0
    else:
        compatibility += 0.3
    
    # Smoking compatibility
    if (prefs1.smoking and prefs2.smoking) or (not prefs1.smoking and not prefs2.smoking):
        compatibility += 1.0
    else:
        compatibility += 0.2
    
    # Normalize score (0-1)
    compatibility_score = compatibility / 4.0
    
    return round(compatibility_score, 2)

# ==================== API Endpoints ====================

@app.get("/")
async def read_root():
    """Root endpoint"""
    return {
        "service": "MakaanX AI Service",
        "version": "1.0.0",
        "status": "running",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "MakaanX AI Microservice",
        "timestamp": datetime.now().isoformat()
    }

@app.post("/api/v1/trust-score", response_model=TrustScoreResponse)
async def trust_score(request: TrustScoreRequest):
    """Calculate trust score for a user"""
    try:
        logger.info(f"Calculating trust score for user {request.user_id}")
        
        score, confidence, factors = calculate_trust_score(
            request.payment_history,
            request.reviews_count,
            request.average_rating,
            request.violations
        )
        
        return TrustScoreResponse(
            user_id=request.user_id,
            trust_score=score,
            confidence=confidence,
            factors=factors
        )
    except Exception as e:
        logger.error(f"Error calculating trust score: {str(e)}")
        raise HTTPException(status_code=500, detail="Error calculating trust score")

@app.post("/api/v1/rent-prediction", response_model=RentPredictionResponse)
async def rent_prediction(request: RentPredictionRequest):
    """Predict rent price for a property"""
    try:
        logger.info(f"Predicting rent for property in {request.location}")
        
        predicted_rent, confidence, market_range, factors = predict_rent(
            request.location,
            request.bedrooms,
            request.bathrooms,
            request.area_sqft,
            request.amenities,
            request.property_age
        )
        
        return RentPredictionResponse(
            predicted_rent=predicted_rent,
            confidence=confidence,
            market_range=market_range,
            factors=factors
        )
    except Exception as e:
        logger.error(f"Error predicting rent: {str(e)}")
        raise HTTPException(status_code=500, detail="Error predicting rent")

@app.post("/api/v1/roommate-match", response_model=RoommateMatchResponse)
async def roommate_match(request: RoommateMatchRequest):
    """Find compatible roommates"""
    try:
        logger.info(f"Finding roommate matches for user {request.user_id}")
        
        # Mock data for demonstration
        potential_matches = [
            {
                "user_id": 456,
                "name": "Jane Doe",
                "age": 28,
                "occupation": "Engineer",
                "trust_score": 4.7,
                "preferences": RoommatePreferences(
                    gender="female",
                    age_range=[25, 35],
                    occupation="professional",
                    lifestyle="moderate",
                    pets=False,
                    smoking=False
                )
            },
            {
                "user_id": 789,
                "name": "John Smith",
                "age": 26,
                "occupation": "Designer",
                "trust_score": 4.5,
                "preferences": RoommatePreferences(
                    gender="male",
                    age_range=[24, 32],
                    occupation="creative",
                    lifestyle="social",
                    pets=True,
                    smoking=False
                )
            }
        ]
        
        matches = []
        for match in potential_matches:
            compatibility = calculate_roommate_compatibility(request.preferences, match["preferences"])
            
            if compatibility > 0.5:  # Only include matches with > 50% compatibility
                matches.append(
                    RoommateMatch(
                        user_id=match["user_id"],
                        compatibility_score=compatibility,
                        matching_factors={
                            "lifestyle": 0.85,
                            "budget": 0.90,
                            "location": 1.0
                        },
                        user_profile=UserProfile(
                            user_id=match["user_id"],
                            name=match["name"],
                            age=match["age"],
                            occupation=match["occupation"],
                            trust_score=match["trust_score"]
                        )
                    )
                )
        
        # Sort by compatibility score
        matches.sort(key=lambda x: x.compatibility_score, reverse=True)
        
        return RoommateMatchResponse(
            matches=matches,
            total_matches=len(matches)
        )
    except Exception as e:
        logger.error(f"Error finding roommate matches: {str(e)}")
        raise HTTPException(status_code=500, detail="Error finding roommate matches")

@app.get("/api/v1/analytics/market-trends")
async def market_trends(location: str = "default", period: str = "monthly"):
    """Get market trends for a location"""
    try:
        logger.info(f"Getting market trends for {location}")
        
        return {
            "location": location,
            "period": period,
            "average_rent_trend": [2200, 2250, 2300, 2350],
            "price_per_sqft": 2.8,
            "demand_index": 0.85,
            "forecast": {
                "next_month": 2400,
                "confidence": 0.78
            },
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Error fetching market trends: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching market trends")