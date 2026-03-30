#!/bin/bash
# Production Database Setup & Migration Script
# Run this on your VPS after uploading the backend

set -e

echo "=== EduWala Production Database Setup ==="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${RED}ERROR: .env file not found!${NC}"
    echo "Please create .env file with production environment variables first."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    npm install
fi

# Run Prisma migrations
echo -e "${YELLOW}Running database migrations...${NC}"
npx prisma migrate deploy

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database migrations completed successfully${NC}"
else
    echo -e "${RED}✗ Database migrations failed!${NC}"
    exit 1
fi

# Generate Prisma client
echo -e "${YELLOW}Generating Prisma client...${NC}"
npx prisma generate

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Prisma client generated${NC}"
else
    echo -e "${RED}✗ Prisma client generation failed!${NC}"
    exit 1
fi

# Run optional seed (if seed.ts exists)
if [ -f "prisma/seed.ts" ]; then
    echo -e "${YELLOW}Running database seed...${NC}"
    npm run seed
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Database seed completed${NC}"
    fi
fi

echo ""
echo -e "${GREEN}=== Database Setup Complete ===${NC}"
echo ""
echo "Next steps:"
echo "1. Verify database connection: npm run test"
echo "2. Start the backend: npm run start:prod"
echo "3. Check logs: tail -f .log"
