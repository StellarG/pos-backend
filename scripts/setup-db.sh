#!/bin/bash

# POS Backend Database Setup Script
echo "🚀 Setting up POS Backend Database..."

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
    echo "✅ Environment variables loaded"
else
    echo "⚠️  .env file not found, using default DATABASE_URL"
fi

# Check if PostgreSQL is running
echo "🔍 Checking PostgreSQL connection..."

# Skip connection check and proceed directly to setup
echo "⚠️  Skipping connection check - proceeding with database setup..."
echo "   Make sure PostgreSQL-18 is running: sudo systemctl start postgresql-18"

# Generate Prisma client
echo "📦 Generating Prisma client..."
npx prisma generate

if [ $? -ne 0 ]; then
    echo "❌ Failed to generate Prisma client"
    exit 1
fi

echo "✅ Prisma client generated"

# Run migrations
echo "🔄 Running database migrations..."
npx prisma migrate dev --name init

if [ $? -ne 0 ]; then
    echo "❌ Database migration failed"
    echo "Please check your database connection in .env file"
    exit 1
fi

echo "✅ Database migrations completed"

# Run seed
echo "🌱 Seeding database with sample data..."
bun prisma/seed.ts

if [ $? -ne 0 ]; then
    echo "❌ Database seeding failed"
    exit 1
fi

echo "✅ Database seeding completed"

echo ""
echo "🎉 Database setup completed successfully!"
echo ""
echo "📋 What was created:"
echo "   👥 3 users (1 admin, 2 cashiers)"
echo "   📦 20 products across 6 categories"
echo "   💰 3 sample transactions"
echo ""
echo "🔑 Login credentials:"
echo "   Admin: username='admin', password='password123'"
echo "   Cashier: username='cashier', password='password123'"
echo "   Cashier2: username='cashier2', password='password123'"
echo ""
echo "🌐 You can now start the server with: bun run dev"
echo "📚 View API docs at: http://localhost:3001/swagger"