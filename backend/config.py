"""
Configuration settings for the Crypto Top-Up Platform
"""

import os
from typing import List, Optional
from pydantic_settings import BaseSettings
from pydantic import validator
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class Settings(BaseSettings):
    """Application settings"""
    
    # Application
    APP_NAME: str = "Crypto Top-Up Platform"
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql+asyncpg://user:password@localhost:5432/crypto_topup")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379")
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "your-jwt-secret-change-in-production")
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3001",
        "https://crypto-topup.vercel.app",
    ]
    
    # API Keys
    RELOADLY_CLIENT_ID: str = os.getenv("RELOADLY_CLIENT_ID", "")
    RELOADLY_CLIENT_SECRET: str = os.getenv("RELOADLY_CLIENT_SECRET", "")
    RELOADLY_MODE: str = os.getenv("RELOADLY_MODE", "sandbox")  # sandbox or production
    
    # Payment Gateways
    BTCPAY_STORE_ID: str = os.getenv("BTCPAY_STORE_ID", "")
    BTCPAY_API_KEY: str = os.getenv("BTCPAY_API_KEY", "")
    BTCPAY_HOST: str = os.getenv("BTCPAY_HOST", "https://btcpay.example.com")
    
    NOWPAYMENTS_API_KEY: str = os.getenv("NOWPAYMENTS_API_KEY", "")
    NOWPAYMENTS_IPN_SECRET: str = os.getenv("NOWPAYMENTS_IPN_SECRET", "")
    
    # Rates and Fees
    EXCHANGE_RATE_MARGIN: float = float(os.getenv("EXCHANGE_RATE_MARGIN", "0.02"))  # 2%
    TRANSACTION_FEE: float = float(os.getenv("TRANSACTION_FEE", "0.25"))  # $0.25 flat fee
    MIN_TRANSACTION_AMOUNT: float = float(os.getenv("MIN_TRANSACTION_AMOUNT", "1.0"))  # $1 minimum
    
    # Rate Limiting
    RATE_LIMIT_REQUESTS: int = int(os.getenv("RATE_LIMIT_REQUESTS", "100"))
    RATE_LIMIT_WINDOW: int = int(os.getenv("RATE_LIMIT_WINDOW", "3600"))  # 1 hour
    
    # Webhooks
    WEBHOOK_SECRET: str = os.getenv("WEBHOOK_SECRET", "")
    
    # Logging
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
    LOG_FILE: Optional[str] = os.getenv("LOG_FILE")
    
    # Cache
    CACHE_TTL: int = int(os.getenv("CACHE_TTL", "300"))  # 5 minutes
    
    @validator("CORS_ORIGINS", pre=True)
    def parse_cors_origins(cls, v):
        if isinstance(v, str):
            return [origin.strip() for origin in v.split(",")]
        return v
    
    @validator("DATABASE_URL")
    def validate_database_url(cls, v):
        if not v:
            raise ValueError("DATABASE_URL is required")
        return v
    
    @validator("RELOADLY_CLIENT_ID", "RELOADLY_CLIENT_SECRET")
    def validate_reloadly_credentials(cls, v, values):
        if values.get("RELOADLY_MODE") == "production" and not v:
            raise ValueError(f"{v} is required for production mode")
        return v
    
    class Config:
        env_file = ".env"
        case_sensitive = True

# Create settings instance
settings = Settings()

# Export settings
__all__ = ["settings"]