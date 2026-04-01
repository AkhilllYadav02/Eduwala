#!/bin/bash

###############################################################################
# EduWala VPS Deployment Script
# This script automates the complete VPS setup and deployment process
# Run this on your VPS after SSH access is configured
###############################################################################

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DEPLOY_USER="${DEPLOY_USER:-deploy}"
DEPLOY_DIR="${DEPLOY_DIR:-/var/www/eduwala}"
NODE_VERSION="20"

echo -e "${BLUE}=== EduWala VPS Deployment Script ===${NC}"
echo ""

###############################################################################
# Step 1: System Dependencies
###############################################################################
echo -e "${BLUE}Step 1: Installing System Dependencies${NC}"

# Update package manager
sudo apt-get update -qq
echo -e "${GREEN}✓ Package lists updated${NC}"

# Install Node.js and npm
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | sudo -E bash -
    sudo apt-get install -y nodejs
    echo -e "${GREEN}✓ Node.js ${NODE_VERSION} installed${NC}"
else
    echo -e "${GREEN}✓ Node.js already installed$(node --version)${NC}"
fi

# Install PM2 globally
if ! command -v pm2 &> /dev/null; then
    sudo npm install -g pm2
    echo -e "${GREEN}✓ PM2 installed${NC}"
else
    echo -e "${GREEN}✓ PM2 already installed${NC}"
fi

# Install PostgreSQL client
if ! command -v psql &> /dev/null; then
    sudo apt-get install -y postgresql-client
    echo -e "${GREEN}✓ PostgreSQL client installed${NC}"
else
    echo -e "${GREEN}✓ PostgreSQL client already installed${NC}"
fi

# Install Nginx
if ! command -v nginx &> /dev/null; then
    sudo apt-get install -y nginx
    echo -e "${GREEN}✓ Nginx installed${NC}"
else
    echo -e "${GREEN}✓ Nginx already installed${NC}"
fi

# Install Certbot for SSL
if ! command -v certbot &> /dev/null; then
    sudo apt-get install -y certbot python3-certbot-nginx
    echo -e "${GREEN}✓ Certbot installed${NC}"
else
    echo -e "${GREEN}✓ Certbot already installed${NC}"
fi

echo ""

###############################################################################
# Step 2: Create Deploy User (if it doesn't exist)
###############################################################################
echo -e "${BLUE}Step 2: Setting up Deploy User${NC}"

if ! id "$DEPLOY_USER" &>/dev/null; then
    sudo useradd -m -s /bin/bash "$DEPLOY_USER"
    echo -e "${GREEN}✓ Deploy user '$DEPLOY_USER' created${NC}"
else
    echo -e "${GREEN}✓ Deploy user '$DEPLOY_USER' already exists${NC}"
fi

# Grant sudo access without password for npm/pm2
echo "$DEPLOY_USER ALL=(ALL) NOPASSWD: /usr/local/bin/pm2, /usr/bin/pm2, /usr/local/bin/npm, /usr/bin/npm, /usr/sbin/nginx, /bin/systemctl" | sudo tee /etc/sudoers.d/$DEPLOY_USER > /dev/null
sudo chmod 440 /etc/sudoers.d/$DEPLOY_USER
echo -e "${GREEN}✓ Deploy user sudo permissions configured${NC}"

echo ""

###############################################################################
# Step 3: Repository Setup
###############################################################################
echo -e "${BLUE}Step 3: Setting up Repository${NC}"

# Create deployment directory
if [ ! -d "$DEPLOY_DIR" ]; then
    sudo mkdir -p "$DEPLOY_DIR"
    sudo chown $DEPLOY_USER:$DEPLOY_USER "$DEPLOY_DIR"
    echo -e "${GREEN}✓ Deployment directory created: $DEPLOY_DIR${NC}"
else
    echo -e "${GREEN}✓ Deployment directory exists: $DEPLOY_DIR${NC}"
fi

echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Clone the repository:"
echo "   cd $DEPLOY_DIR"
echo "   git clone https://github.com/AkhilllYadav02/EduWala.git ."
echo ""
echo "2. Configure environment variables:"
echo "   cp backend/.env.production backend/.env"
echo "   nano backend/.env"
echo "   cp frontend/.env.production frontend/.env.local"
echo "   nano frontend/.env.local"
echo ""
echo "3. Install dependencies and build:"
echo "   cd backend && npm install && npm run build && npx prisma migrate deploy && cd .."
echo "   cd frontend && npm install && npm run build && cd .."
echo ""
echo "4. Start services:"
echo "   pm2 start ecosystem.config.js --env production"
echo "   pm2 save"
echo ""
echo "5. Configure Nginx and SSL:"
echo "   sudo bash scripts/setup-nginx.sh your-domain.com"
echo ""

echo -e "${GREEN}✓ VPS Base Setup Complete!${NC}"
