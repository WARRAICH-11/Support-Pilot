#!/bin/bash

# SupportPilot Deployment Script
# This script builds and deploys the SupportPilot application

set -e

echo "🚀 Starting SupportPilot deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the project root."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js 18+ is required. Current version: $(node --version)"
    exit 1
fi

print_status "Node.js version: $(node --version)"

# Check if environment file exists
if [ ! -f ".env.local" ]; then
    print_warning ".env.local not found. Please create it from env.example"
    print_status "Copying env.example to .env.local..."
    cp env.example .env.local
    print_warning "Please edit .env.local with your actual values before continuing"
    exit 1
fi

# Install dependencies
print_status "Installing dependencies..."
npm ci

# Build widget
print_status "Building embeddable widget..."
cd widget
npm ci
npm run build
cd ..

# Type check
print_status "Running TypeScript type check..."
npm run type-check

# Build application
print_status "Building application..."
npm run build

# Run tests (if available)
if [ -f "jest.config.js" ] || grep -q "test" package.json; then
    print_status "Running tests..."
    npm test
fi

# Database migration (if Supabase CLI is available)
if command -v supabase &> /dev/null; then
    print_status "Running database migrations..."
    npm run db:push
else
    print_warning "Supabase CLI not found. Please run migrations manually:"
    print_warning "npm run db:push"
fi

print_status "✅ Build completed successfully!"

# Deployment options
echo ""
echo "Choose deployment method:"
echo "1) Vercel (recommended)"
echo "2) Manual deployment"
echo "3) Docker"
read -p "Enter your choice (1-3): " choice

case $choice in
    1)
        print_status "Deploying to Vercel..."
        if command -v vercel &> /dev/null; then
            vercel --prod
        else
            print_error "Vercel CLI not found. Please install it first:"
            print_error "npm i -g vercel"
        fi
        ;;
    2)
        print_status "Manual deployment instructions:"
        echo "1. Upload the .next directory to your hosting provider"
        echo "2. Set environment variables on your hosting platform"
        echo "3. Configure your domain and SSL certificates"
        echo "4. Set up a reverse proxy if needed"
        ;;
    3)
        print_status "Building Docker image..."
        if [ -f "Dockerfile" ]; then
            docker build -t support-pilot .
            print_status "Docker image built successfully!"
            print_status "Run with: docker run -p 3000:3000 support-pilot"
        else
            print_error "Dockerfile not found"
        fi
        ;;
    *)
        print_error "Invalid choice"
        exit 1
        ;;
esac

print_status "🎉 Deployment completed!"
print_status "Next steps:"
echo "1. Configure your Shopify app in the Partner Dashboard"
echo "2. Set up webhook endpoints"
echo "3. Test the OAuth flow"
echo "4. Submit for app store review"

echo ""
print_status "For support, visit: https://docs.supportpilot.com"
