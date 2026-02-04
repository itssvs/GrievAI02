#!/bin/bash

# GrievAI Setup Script
# Quick setup for local development

echo "🏛️  GrievAI - Citizen Grievance Intelligence & Warning System"
echo "=================================================="
echo ""

# Check Node.js version
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi
echo "✅ Dependencies installed"
echo ""

# Check for .env file
if [ ! -f .env ]; then
    echo "⚙️  Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env and set your DATABASE_URL"
    echo "   Example: postgresql://user:password@localhost:5432/GrievAI?schema=public"
    echo ""
    read -p "Press Enter after setting DATABASE_URL in .env..."
else
    echo "✅ .env file exists"
fi
echo ""

# Check if DATABASE_URL is set
if ! grep -q "DATABASE_URL=" .env || grep -q 'DATABASE_URL=""' .env; then
    echo "❌ DATABASE_URL not set in .env file"
    echo "   Please set it to your PostgreSQL connection string"
    exit 1
fi

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate
if [ $? -ne 0 ]; then
    echo "❌ Failed to generate Prisma client"
    exit 1
fi
echo "✅ Prisma client generated"
echo ""

# Push database schema
echo "📊 Pushing database schema..."
npx prisma db push
if [ $? -ne 0 ]; then
    echo "❌ Failed to push database schema"
    echo "   Check your DATABASE_URL and ensure PostgreSQL is running"
    exit 1
fi
echo "✅ Database schema created"
echo ""

# Seed database
echo "🌱 Seeding database with sample data..."
npm run db:seed
if [ $? -ne 0 ]; then
    echo "⚠️  Seeding failed (this is optional)"
else
    echo "✅ Database seeded with sample data"
fi
echo ""

# All done!
echo "=================================================="
echo "🎉 Setup complete!"
echo ""
echo "To start the development server:"
echo "  npm run dev"
echo ""
echo "Then visit:"
echo "  http://localhost:3000"
echo ""
echo "Useful commands:"
echo "  npm run dev          - Start development server"
echo "  npm run build        - Build for production"
echo "  npx prisma studio    - Open database GUI"
echo "  npm run db:seed      - Reseed database"
echo ""
echo "📖 Read README.md for full documentation"
echo "=================================================="
