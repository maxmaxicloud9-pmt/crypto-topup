#!/bin/bash

# Crypto Top-Up Platform Setup Script
# This script sets up the development environment

set -e

echo "🚀 Setting up Crypto Top-Up Platform..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p logs
mkdir -p docker/postgres
mkdir -p docker/nginx/ssl
mkdir -p docker/prometheus
mkdir -p docker/grafana/provisioning

# Copy environment files
echo "⚙️  Setting up environment variables..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "⚠️  Please update .env file with your API keys"
else
    echo "✅ .env file already exists"
fi

# Setup backend
echo "🔧 Setting up backend..."
cd backend
if [ ! -f requirements.txt ]; then
    echo "📦 Creating Python virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
    pip install --upgrade pip
    pip install fastapi uvicorn sqlalchemy asyncpg redis python-dotenv pydantic-settings
    pip freeze > requirements.txt
else
    echo "✅ Backend dependencies already installed"
fi
cd ..

# Setup frontend
echo "🎨 Setting up frontend..."
cd frontend
if [ ! -f package.json ]; then
    echo "📦 Installing Node.js dependencies..."
    npm init -y
    npm install next react react-dom tailwindcss autoprefixer postcss axios @tanstack/react-query
    npm install --save-dev typescript @types/node @types/react @types/react-dom eslint prettier
else
    echo "✅ Frontend dependencies already installed"
fi
cd ..

# Create Docker configuration files
echo "🐳 Creating Docker configuration..."

# PostgreSQL init script
cat > docker/postgres/init.sql << 'EOF'
-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create additional roles if needed
-- CREATE ROLE read_only;
-- CREATE ROLE read_write;
EOF

# Prometheus configuration
cat > docker/prometheus/prometheus.yml << 'EOF'
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'crypto-topup-backend'
    static_configs:
      - targets: ['backend:8000']
    metrics_path: '/metrics'

  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']
EOF

# Nginx configuration
cat > docker/nginx/nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:8000;
    }

    upstream frontend {
        server frontend:3000;
    }

    server {
        listen 80;
        server_name localhost;

        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Backend API
        location /api/ {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # WebSocket support
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
        }

        # Health checks
        location /health {
            proxy_pass http://backend/health;
        }

        # Metrics
        location /metrics {
            proxy_pass http://backend/metrics;
        }
    }
}
EOF

# Grafana provisioning
mkdir -p docker/grafana/provisioning/datasources
cat > docker/grafana/provisioning/datasources/prometheus.yml << 'EOF'
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
EOF

echo "✅ Setup complete!"

# Start services
echo "🚀 Starting services with Docker Compose..."
docker-compose up -d

echo ""
echo "🎉 Crypto Top-Up Platform is now running!"
echo ""
echo "📊 Services:"
echo "   Frontend:      http://localhost:3000"
echo "   Backend API:   http://localhost:8000"
echo "   API Docs:      http://localhost:8000/docs"
echo "   PostgreSQL:    localhost:5432"
echo "   Redis:         localhost:6379"
echo "   Prometheus:    http://localhost:9090"
echo "   Grafana:       http://localhost:3001 (admin/admin)"
echo ""
echo "🔧 To stop services: docker-compose down"
echo "📈 To view logs:    docker-compose logs -f"
echo ""
echo "⚠️  Don't forget to update .env file with your API keys!"
echo "   - Reloadly API credentials"
echo "   - BTCPay Server configuration"
echo "   - NOWPayments API key"