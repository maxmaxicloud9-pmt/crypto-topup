# ⚡ Crypto Mobile Top-Up Platform

A crypto-native mobile recharge platform that allows users to pay with Bitcoin (Lightning) or USDC to recharge SIM cards globally.

## 🚀 Features

- **Multi-Currency Support**: Bitcoin (Lightning & on-chain), USDC (Polygon)
- **Global Coverage**: 150+ countries via Reloadly API
- **Instant Delivery**: Average 2-5 second delivery time
- **Secure Payments**: BTCPay Server & NOWPayments integration
- **Real-time Tracking**: Live transaction status updates

## 🏗️ Architecture

```
Frontend (Next.js 16) → Backend (FastAPI) → Payment Gateways → Reloadly API → Mobile Networks
        ↑                    ↑                    ↑                    ↑
     User Browser        PostgreSQL           BTCPay Server        Global Carriers
                        Redis Cache          NOWPayments
```

## 🛠️ Tech Stack

**Frontend:**
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- React Query
- WalletConnect v3

**Backend:**
- FastAPI (Python 3.11+)
- PostgreSQL 16
- Redis 7
- Celery
- Docker

**Payment Processing:**
- BTCPay Server (Bitcoin)
- NOWPayments (USDC)
- Reloadly Airtime API

## 📦 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Docker & Docker Compose
- PostgreSQL 16
- Redis 7

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/crypto-topup.git
cd crypto-topup
```

2. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your API keys
```

3. **Start with Docker:**
```bash
docker-compose up -d
```

4. **Or run manually:**
```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload

# Frontend
cd frontend
npm install
npm run dev
```

## 🔧 Configuration

### API Keys Required

1. **Reloadly API**: Get from [Reloadly Dashboard](https://dashboard.reloadly.com)
2. **BTCPay Server**: Self-hosted or use [BTCPay Server](https://btcpayserver.org)
3. **NOWPayments**: Get from [NOWPayments Dashboard](https://nowpayments.io)
4. **Database**: PostgreSQL connection string

### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/crypto_topup
REDIS_URL=redis://localhost:6379

# API Keys
RELOADLY_CLIENT_ID=your_client_id
RELOADLY_CLIENT_SECRET=your_client_secret
RELOADLY_MODE=sandbox # or production

# Payment Gateways
BTCPAY_STORE_ID=your_store_id
BTCPAY_API_KEY=your_api_key
NOWPAYMENTS_API_KEY=your_nowpayments_key

# Security
SECRET_KEY=your_secret_key
JWT_SECRET=your_jwt_secret
```

## 📊 Database Schema

Key tables:
- `transactions`: Core transaction tracking
- `users`: User accounts and preferences
- `rate_limits`: Fraud prevention
- `exchange_rates`: Crypto-fiat conversion cache
- `operators`: Mobile network operators

## 🔐 Security Features

- Rate limiting per IP/user
- Webhook signature verification
- JWT authentication
- SQL injection prevention
- XSS protection
- CSRF tokens
- HTTPS enforcement

## 🚢 Deployment

### Vercel (Frontend)
```bash
npm run build
vercel --prod
```

### Backend (Docker)
```bash
docker build -t crypto-topup-backend .
docker run -p 8000:8000 crypto-topup-backend
```

### Database Migrations
```bash
alembic upgrade head
```

## 📈 Monitoring

- Prometheus metrics at `/metrics`
- Health checks at `/health`
- Transaction dashboard at `/admin`
- Error tracking with Sentry

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

- Documentation: [docs.cryptotopup.com](https://docs.cryptotopup.com)
- Issues: [GitHub Issues](https://github.com/yourusername/crypto-topup/issues)
- Email: support@cryptotopup.com

## 🎯 Roadmap

- [ ] Phase 1: MVP with 5 countries
- [ ] Phase 2: Add 20+ countries
- [ ] Phase 3: Mobile app release
- [ ] Phase 4: DeFi integration
- [ ] Phase 5: White-label solution

---

Built with ❤️ by the Crypto Top-Up Team