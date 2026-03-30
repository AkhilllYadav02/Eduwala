#!/bin/bash
# Quick Deployment Commands Reference
# Save this to your VPS as: ~/eduwala-deploy.sh
# Usage: bash ~/eduwala-deploy.sh

set -e

echo "=========================================="
echo "EduWala Production Deployment Commands"
echo "=========================================="
echo ""

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Menu
echo -e "${BLUE}Select an action:${NC}"
echo "1) Setup new deployment"
echo "2) Deploy updated code"
echo "3) View backend logs"
echo "4) View frontend logs"
echo "5) Restart services"
echo "6) Stop services"
echo "7) Check service status"
echo "8) Database migration only"
echo "0) Exit"
echo ""
read -p "Enter choice [0-8]: " choice

case $choice in
    1)
        echo -e "${YELLOW}Setting up new deployment...${NC}"
        cd /var/www/eduwala
        git pull origin main
        
        echo -e "${BLUE}Building backend...${NC}"
        cd backend
        npm install
        npm run build
        
        echo -e "${BLUE}Running migrations...${NC}"
        npx prisma migrate deploy
        npx prisma generate
        
        cd ../frontend
        echo -e "${BLUE}Building frontend...${NC}"
        npm install
        npm run build
        
        echo -e "${BLUE}Starting services...${NC}"
        pm2 start ecosystem.config.js --env production
        pm2 save
        
        echo -e "${GREEN}✓ Deployment complete!${NC}"
        pm2 list
        ;;
    2)
        echo -e "${YELLOW}Deploying updated code...${NC}"
        cd /var/www/eduwala
        git pull origin main
        
        cd backend && npm run build && cd ..
        cd frontend && npm run build && cd ..
        
        pm2 restart eduwala-backend eduwala-frontend
        echo -e "${GREEN}✓ Services restarted${NC}"
        ;;
    3)
        echo -e "${BLUE}Backend logs (last 50 lines):${NC}"
        pm2 logs eduwala-backend --lines 50
        ;;
    4)
        echo -e "${BLUE}Frontend logs (last 50 lines):${NC}"
        pm2 logs eduwala-frontend --lines 50
        ;;
    5)
        echo -e "${YELLOW}Restarting services...${NC}"
        pm2 restart ecosystem.config.js
        echo -e "${GREEN}✓ Services restarted${NC}"
        pm2 list
        ;;
    6)
        echo -e "${YELLOW}Stopping services...${NC}"
        pm2 stop ecosystem.config.js
        echo -e "${GREEN}✓ Services stopped${NC}"
        ;;
    7)
        echo -e "${BLUE}Service status:${NC}"
        pm2 list
        echo ""
        echo -e "${BLUE}Disk usage:${NC}"
        df -h /var/www/eduwala
        echo ""
        echo -e "${BLUE}Memory usage:${NC}"
        pm2 monit &
        sleep 5
        pkill -f "pm2 monit"
        ;;
    8)
        echo -e "${YELLOW}Running database migration...${NC}"
        cd /var/www/eduwala/backend
        npx prisma migrate deploy
        npx prisma generate
        echo -e "${GREEN}✓ Migration complete${NC}"
        ;;
    0)
        echo "Exiting..."
        exit 0
        ;;
    *)
        echo -e "${RED}Invalid option!${NC}"
        exit 1
        ;;
esac

