#!/bin/bash

# Crypto Top-Up Platform Vercel Deployment Script

set -e

echo "🚀 Deploying Crypto Top-Up Platform to Vercel..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI is not installed. Installing..."
    npm install -g vercel
fi

# Check if user is logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔑 Please log in to Vercel..."
    vercel login
fi

# Deploy frontend
echo "🎨 Deploying frontend..."
cd frontend

# Create vercel.json if it doesn't exist
if [ ! -f vercel.json ]; then
    cat > vercel.json << 'EOF'
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "outputDirectory": ".next",
  "regions": ["iad1"],
  "env": {
    "NEXT_PUBLIC_API_URL": "https://api.crypto-topup.com"
  }
}
EOF
fi

# Deploy to Vercel
echo "📦 Building and deploying..."
vercel --prod --yes

# Get deployment URL
DEPLOYMENT_URL=$(vercel --prod --yes 2>&1 | grep -o 'https://[^ ]*\.vercel\.app' | head -1)

echo ""
echo "✅ Deployment complete!"
echo "🌐 Frontend deployed to: $DEPLOYMENT_URL"
echo ""
echo "🔧 Next steps:"
echo "   1. Set up custom domain in Vercel dashboard"
echo "   2. Configure environment variables in Vercel"
echo "   3. Set up backend API deployment"
echo ""
echo "📋 Required environment variables for Vercel:"
echo "   NEXT_PUBLIC_API_URL=https://your-api-domain.com"
echo "   NEXT_PUBLIC_APP_NAME=Crypto Top-Up"
echo "   NEXT_PUBLIC_DEFAULT_CURRENCY=USD"
echo ""
echo "🚀 To deploy backend API, see backend/README.md for deployment options."