"""
Database configuration and models for Crypto Top-Up Platform
"""

from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, JSON, ForeignKey, Text, BigInteger, Numeric, Index
from sqlalchemy.sql import func
from datetime import datetime, timezone
import uuid

from config import settings

# Create async engine
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    pool_size=20,
    max_overflow=30,
    pool_pre_ping=True,
)

# Create async session factory
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)

# Base class for models
Base = declarative_base()

def generate_uuid():
    """Generate a UUID string"""
    return str(uuid.uuid4())

class User(Base):
    """User model"""
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=True, index=True)
    phone = Column(String(20), unique=True, nullable=True, index=True)
    wallet_address = Column(String(255), nullable=True, index=True)
    
    # Authentication
    hashed_password = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    
    # KYC
    kyc_level = Column(Integer, default=0)  # 0: none, 1: basic, 2: full
    kyc_data = Column(JSON, nullable=True)
    
    # Limits
    daily_limit = Column(Numeric(10, 2), default=1000.00)
    monthly_limit = Column(Numeric(10, 2), default=5000.00)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    transactions = relationship("Transaction", back_populates="user")
    rate_limits = relationship("RateLimit", back_populates="user")
    
    __table_args__ = (
        Index('idx_user_email_phone', 'email', 'phone'),
    )

class Transaction(Base):
    """Transaction model - Core transaction tracking"""
    __tablename__ = "transactions"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True, index=True)
    user_phone = Column(String(20), nullable=False)
    country_code = Column(String(5), nullable=False)
    operator_id = Column(String(50), nullable=False)
    operator_name = Column(String(100))
    
    # Crypto details
    crypto_currency = Column(String(10), nullable=False)  # 'BTC', 'BTC-LN', 'USDC'
    crypto_amount = Column(Numeric(18, 8), nullable=False)
    crypto_address = Column(String(255))
    tx_hash = Column(String(255), index=True)
    confirmations = Column(Integer, default=0)
    
    # Fiat equivalent
    fiat_currency = Column(String(3), default='USD')
    fiat_amount = Column(Numeric(10, 2), nullable=False)
    exchange_rate = Column(Numeric(10, 4), nullable=False)
    
    # Payment gateway
    payment_gateway = Column(String(20))  # 'btcpay', 'nowpayments'
    invoice_id = Column(String(255), index=True)
    payment_status = Column(String(20), default='pending')  # pending, paid, confirmed, failed, expired
    
    # Airtime delivery
    reloadly_transaction_id = Column(String(255), index=True)
    delivery_status = Column(String(20), default='pending')  # pending, processing, success, failed
    delivery_response = Column(JSON)
    
    # Fees
    service_fee = Column(Numeric(10, 2), default=0.25)
    network_fee = Column(Numeric(10, 2), default=0.00)
    total_fee = Column(Numeric(10, 2), default=0.25)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    paid_at = Column(DateTime(timezone=True), nullable=True)
    confirmed_at = Column(DateTime(timezone=True), nullable=True)
    delivered_at = Column(DateTime(timezone=True), nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="transactions")
    
    __table_args__ = (
        Index('idx_transaction_status', 'payment_status', 'delivery_status'),
        Index('idx_transaction_created', 'created_at'),
        Index('idx_transaction_user_phone', 'user_phone'),
    )

class RateLimit(Base):
    """Rate limiting and fraud prevention"""
    __tablename__ = "rate_limits"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True, index=True)
    ip_address = Column(String(45))  # Supports IPv6
    action = Column(String(50), nullable=False)  # 'topup', 'invoice_create', 'login'
    count = Column(Integer, default=1)
    window_start = Column(DateTime(timezone=True), server_default=func.now())
    window_end = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("User", back_populates="rate_limits")
    
    __table_args__ = (
        Index('idx_rate_limit_user_action', 'user_id', 'action'),
        Index('idx_rate_limit_ip_action', 'ip_address', 'action'),
        Index('idx_rate_limit_window', 'window_end'),
    )

class ExchangeRate(Base):
    """Exchange rate cache"""
    __tablename__ = "exchange_rates"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    base_currency = Column(String(10), nullable=False)  # 'BTC', 'USDC'
    target_currency = Column(String(10), nullable=False)  # 'USD', 'EUR'
    rate = Column(Numeric(18, 8), nullable=False)
    source = Column(String(50), nullable=False)  # 'coinbase', 'binance', 'kraken'
    valid_until = Column(DateTime(timezone=True), nullable=False, index=True)
    
    __table_args__ = (
        Index('idx_exchange_rate_unique', 'base_currency', 'target_currency', 'source', unique=True),
    )

class Operator(Base):
    """Mobile network operator cache"""
    __tablename__ = "operators"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    operator_id = Column(String(50), nullable=False, unique=True, index=True)
    name = Column(String(100), nullable=False)
    country_code = Column(String(5), nullable=False, index=True)
    country_name = Column(String(100))
    
    # Reloadly data
    reloadly_data = Column(JSON)
    
    # Pricing
    suggested_amounts = Column(JSON)  # List of suggested amounts
    min_amount = Column(Numeric(10, 2))
    max_amount = Column(Numeric(10, 2))
    
    # Status
    is_active = Column(Boolean, default=True)
    last_updated = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    __table_args__ = (
        Index('idx_operator_country', 'country_code', 'is_active'),
    )

class WebhookLog(Base):
    """Webhook log for debugging"""
    __tablename__ = "webhook_logs"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    source = Column(String(50), nullable=False)  # 'btcpay', 'nowpayments', 'reloadly'
    event_type = Column(String(100), nullable=False)
    payload = Column(JSON, nullable=False)
    headers = Column(JSON)
    ip_address = Column(String(45))
    
    # Processing status
    processed = Column(Boolean, default=False)
    processing_error = Column(Text)
    
    # Timestamps
    received_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    processed_at = Column(DateTime(timezone=True), nullable=True)
    
    __table_args__ = (
        Index('idx_webhook_source_event', 'source', 'event_type'),
        Index('idx_webhook_processed', 'processed'),
    )

# Dependency to get database session
async def get_db():
    """Get database session"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()

# Export
__all__ = [
    "Base",
    "engine",
    "AsyncSessionLocal",
    "get_db",
    "User",
    "Transaction",
    "RateLimit",
    "ExchangeRate",
    "Operator",
    "WebhookLog",
]