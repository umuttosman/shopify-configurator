#!/bin/bash

# Database Migration and Setup Script

echo "🗄️  Starting database migration..."

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Copying from .env.example...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✅ .env file created. Please update with your credentials.${NC}"
fi

# Generate Prisma Client
echo -e "${YELLOW}📦 Generating Prisma Client...${NC}"
npx prisma generate

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Prisma Client generated successfully${NC}"
else
    echo -e "${RED}❌ Failed to generate Prisma Client${NC}"
    exit 1
fi

# Run migrations
echo -e "${YELLOW}🚀 Running database migrations...${NC}"
npx prisma migrate dev --name add_performance_indexes

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Migrations completed successfully${NC}"
else
    echo -e "${RED}❌ Migrations failed${NC}"
    exit 1
fi

# Verify database
echo -e "${YELLOW}🔍 Verifying database schema...${NC}"
npx prisma validate

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Database schema is valid${NC}"
else
    echo -e "${RED}❌ Database schema validation failed${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}✅ Database setup complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Update your .env file with Shopify credentials"
echo "2. Run: npm run dev"
echo "3. (Optional) Run: npx prisma studio (to view database)"
echo ""
