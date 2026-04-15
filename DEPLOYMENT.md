# Deployment Guide

This guide covers deploying the Crypto Top-Up Platform to production.

## Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   PostgreSQL    │
│   (Vercel)      │◄──►│   (AWS/GCP)     │◄──►│   (RDS/CloudSQL)│
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Cloudflare    │    │   Redis         │    │   Monitoring    │
│   (CDN/DDoS)    │    │   (ElastiCache) │    │   (Prometheus)  │
│                 │    │                 │    │   (Grafana)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Prerequisites

### Required Accounts
1. **Vercel** - Frontend hosting
2. **AWS/GCP/Azure** - Backend infrastructure
3. **Reloadly** - Airtime API
4. **BTCPay Server** - Bitcoin payments (self-hosted or hosted)
5. **NOWPayments** - USDC payments
6. **Cloudflare** - CDN & DDoS protection (optional but recommended)

### Required Tools
- Docker & Docker Compose
- Terraform (for infrastructure as code)
- kubectl (if using Kubernetes)
- AWS CLI / gcloud CLI

## Deployment Options

### Option 1: Docker Compose (Simplest)
Best for small deployments and testing.

```bash
# Clone repository
git clone https://github.com/yourusername/crypto-topup.git
cd crypto-topup

# Set up environment
cp .env.example .env
# Edit .env with your production values

# Start services
docker-compose up -d

# Run migrations
docker-compose exec backend alembic upgrade head
```

### Option 2: Kubernetes (Production)
For scalable production deployments.

```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/postgres.yaml
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
kubectl apply -f k8s/ingress.yaml
```

### Option 3: Serverless (AWS/GCP)
For cost-effective scaling.

```bash
# Deploy backend to AWS Lambda
cd backend
sls deploy

# Deploy frontend to Vercel
cd frontend
vercel --prod
```

## Step-by-Step Deployment

### 1. Database Setup

#### PostgreSQL (Production)
```sql
-- Create production database
CREATE DATABASE crypto_topup_prod;
CREATE USER crypto_prod WITH ENCRYPTED PASSWORD 'strong_password';
GRANT ALL PRIVILEGES ON DATABASE crypto_topup_prod TO crypto_prod;

-- Create extensions
\c crypto_topup_prod
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
```

#### Redis (Production)
```bash
# Using AWS ElastiCache
aws elasticache create-cache-cluster \
  --cache-cluster-id crypto-topup-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1 \
  --security-group-ids sg-12345678
```

### 2. Backend Deployment

#### Environment Variables
Create `.env.production`:

```bash
# Application
DEBUG=false
HOST=0.0.0.0
PORT=8000

# Database
DATABASE_URL=postgresql+asyncpg://crypto_prod:password@prod-db.example.com:5432/crypto_topup_prod
REDIS_URL=redis://prod-redis.example.com:6379

# Security
SECRET_KEY=your-production-secret-key
JWT_SECRET=your-production-jwt-secret

# API Keys (Production)
RELOADLY_CLIENT_ID=prod_client_id
RELOADLY_CLIENT_SECRET=prod_client_secret
RELOADLY_MODE=production

# Payment Gateways
BTCPAY_STORE_ID=prod_store_id
BTCPAY_API_KEY=prod_api_key
BTCPAY_HOST=https://btcpay.yourdomain.com

NOWPAYMENTS_API_KEY=prod_nowpayments_key
NOWPAYMENTS_IPN_SECRET=prod_ipn_secret

# CORS
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Other settings
EXCHANGE_RATE_MARGIN=0.02
TRANSACTION_FEE=0.25
MIN_TRANSACTION_AMOUNT=1.0
RATE_LIMIT_REQUESTS=1000
RATE_LIMIT_WINDOW=3600
```

#### Deploy with Docker
```bash
# Build production image
docker build -t crypto-topup-backend:prod -f backend/Dockerfile.prod ./backend

# Push to registry
docker tag crypto-topup-backend:prod yourregistry/crypto-topup-backend:prod
docker push yourregistry/crypto-topup-backend:prod

# Run container
docker run -d \
  --name crypto-topup-backend \
  --env-file .env.production \
  -p 8000:8000 \
  yourregistry/crypto-topup-backend:prod
```

#### Run Database Migrations
```bash
# Using Alembic
alembic upgrade head

# Or using Docker
docker run --rm \
  --env-file .env.production \
  yourregistry/crypto-topup-backend:prod \
  alembic upgrade head
```

### 3. Frontend Deployment

#### Environment Variables for Vercel
In Vercel dashboard, set:

```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_APP_NAME=Crypto Top-Up
NEXT_PUBLIC_DEFAULT_CURRENCY=USD
```

#### Deploy to Vercel
```bash
cd frontend

# Install dependencies
npm install

# Build and deploy
vercel --prod

# Set up custom domain
vercel domains add yourdomain.com
```

### 4. Payment Gateway Setup

#### BTCPay Server
1. **Self-hosted** (Recommended for control):
```bash
# Using Docker
git clone https://github.com/btcpayserver/btcpayserver-docker
cd btcpayserver-docker
./btcpay-setup.sh -i
```

2. **Hosted**: Use [btcpayserver.com](https://btcpayserver.com)

3. **Configure**:
   - Create store
   - Generate API key
   - Set up webhook: `https://api.yourdomain.com/api/v1/webhooks/btcpay`
   - Configure rate settings

#### NOWPayments
1. Create account at [nowpayments.io](https://nowpayments.io)
2. Generate API key
3. Configure IPN (Instant Payment Notification):
   - URL: `https://api.yourdomain.com/api/v1/webhooks/nowpayments`
   - Secret: Set `NOWPAYMENTS_IPN_SECRET` in environment

### 5. Reloadly API Setup

1. Create production account at [reloadly.com](https://reloadly.com)
2. Generate OAuth2 credentials
3. Set `RELOADLY_MODE=production` in environment
4. Configure webhook for delivery status

### 6. SSL/TLS Configuration

#### Using Let's Encrypt with Nginx
```nginx
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;
    
    location / {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### Auto-renewal
```bash
# Add to crontab
0 12 * * * certbot renew --quiet
```

### 7. Monitoring & Logging

#### Prometheus Configuration
```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'crypto-topup-backend'
    static_configs:
      - targets: ['backend:8000']
    metrics_path: '/metrics'
```

#### Grafana Dashboards
Import dashboards from `monitoring/grafana/dashboards/`

#### Log Aggregation
```bash
# Using ELK Stack
docker-compose -f docker-compose.elk.yml up -d

# Or using CloudWatch (AWS)
aws logs create-log-group --log-group-name /crypto-topup/backend
```

### 8. Backup Strategy

#### Database Backups
```bash
# Daily backup script
#!/bin/bash
BACKUP_DIR="/backups/postgres"
DATE=$(date +%Y%m%d_%H%M%S)

pg_dump -h localhost -U crypto_prod crypto_topup_prod | gzip > "$BACKUP_DIR/backup_$DATE.sql.gz"

# Keep 7 days of backups
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +7 -delete
```

#### Redis Backup
```bash
# Enable RDB persistence in redis.conf
save 900 1
save 300 10
save 60 10000
```

### 9. Security Hardening

#### Firewall Rules
```bash
# Allow only necessary ports
ufw allow 22/tcp    # SSH
ufw allow 443/tcp   # HTTPS
ufw allow 8000/tcp  # Backend API
ufw --force enable
```

#### Docker Security
```bash
# Run as non-root user
docker run --user 1000:1000 yourimage

# Enable seccomp profiles
docker run --security-opt seccomp=default.json yourimage
```

#### Application Security
- Enable CORS only for your domains
- Use strong JWT secrets
- Implement rate limiting
- Validate all webhook signatures
- Use prepared statements for SQL queries

### 10. Scaling Considerations

#### Horizontal Scaling
```yaml
# Kubernetes HPA
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

#### Database Connection Pooling
```python
# SQLAlchemy configuration
engine = create_async_engine(
    DATABASE_URL,
    pool_size=20,
    max_overflow=30,
    pool_pre_ping=True,
    pool_recycle=3600,
)
```

#### Redis Caching Strategy
```python
# Cache frequently accessed data
CACHE_TTL = {
    'exchange_rates': 60,      # 1 minute
    'operators': 3600,         # 1 hour
    'countries': 86400,        # 24 hours
}
```

## Testing Production Deployment

### Smoke Tests
```bash
# Test API health
curl https://api.yourdomain.com/health

# Test frontend
curl https://yourdomain.com

# Test database connection
docker-compose exec backend python -c "from database import engine; import asyncio; asyncio.run(engine.connect())"

# Test Redis connection
docker-compose exec backend python -c "import redis; r = redis.from_url('redis://redis:6379'); print(r.ping())"
```

### Load Testing
```bash
# Using k6
k6 run --vus 100 --duration 30s scripts/load-test.js
```

### Security Scan
```bash
# Using OWASP ZAP
docker run -v $(pwd):/zap/wrk/:rw -t owasp/zap2docker-stable zap-baseline.py \
  -t https://api.yourdomain.com \
  -r testreport.html
```

## Maintenance

### Regular Tasks
1. **Daily**: Check logs for errors
2. **Weekly**: Review security logs
3. **Monthly**: Update dependencies
4. **Quarterly**: Security audit

### Update Procedure
```bash
# 1. Pull latest changes
git pull origin main

# 2. Update dependencies
cd backend && pip install -r requirements.txt
cd ../frontend && npm install

# 3. Run tests
pytest
npm test

# 4. Build new images
docker-compose build

# 5. Deploy with zero downtime
docker-compose up -d --scale backend=2
# Wait for new containers to be healthy
docker-compose up -d --scale backend=1
```

## Troubleshooting

### Common Issues

1. **Database connection errors**:
   - Check firewall rules
   - Verify credentials
   - Ensure database is running

2. **Payment gateway issues**:
   - Verify API keys
   - Check webhook configuration
   - Test with sandbox first

3. **Rate limiting issues**:
   - Adjust rate limits in configuration
   - Implement exponential backoff in client

4. **Memory leaks**:
   - Monitor with Prometheus
   - Adjust worker limits
   - Implement connection pooling

### Monitoring Tools
- **Logs**: ELK Stack, CloudWatch, Papertrail
- **Metrics**: Prometheus, Grafana
- **APM**: New Relic, Datadog, Sentry
- **Uptime**: UptimeRobot, Pingdom

## Support

For deployment support:
- Email: devops@crypto-topup.com
- Documentation: https://docs.crypto-topup.com/deployment
- Community: https://discord.gg/crypto-topup

## License

This deployment guide is part of the Crypto Top-Up Platform.
See LICENSE file for details.