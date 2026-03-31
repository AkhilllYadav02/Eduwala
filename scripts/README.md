# EduWala Deployment Scripts

This directory contains automation scripts for deploying and managing EduWala on production VPS servers.

## 📋 Scripts Overview

### 1. `vps-deploy.sh` - VPS Initial Setup
**Purpose**: Automate the complete VPS environment setup  
**Size**: ~5KB  
**Execution Time**: 5-10 minutes  
**Runs As**: `sudo`

**What it does:**
- Installs Node.js 20.x and npm
- Installs PM2 globally (process manager)
- Installs PostgreSQL client
- Installs and configures Nginx
- Installs Certbot for SSL certificates
- Creates `deploy` user with proper permissions
- Sets up sudo access for critical commands

**How to use:**
```bash
# Option 1: Download and run
cd /tmp
wget https://raw.githubusercontent.com/YOUR_USERNAME/EduWala/main/scripts/vps-deploy.sh
chmod +x vps-deploy.sh
sudo bash vps-deploy.sh

# Option 2: Run with curl
curl -fsSL https://raw.githubusercontent.com/YOUR_USERNAME/EduWala/main/scripts/vps-deploy.sh | sudo bash
```

**Prerequisites:**
- Fresh Ubuntu 20.04+ or Debian 11+ server
- Root SSH access
- 2GB+ RAM available

**What to do next:**
1. Clone the repository
2. Configure .env files
3. Run `setup-nginx.sh`
4. Start services with PM2

---

### 2. `setup-nginx.sh` - Nginx & SSL Configuration
**Purpose**: Configure Nginx as reverse proxy with SSL/TLS  
**Size**: ~5KB  
**Execution Time**: 3-5 minutes  
**Runs As**: `sudo`

**What it does:**
- Creates Nginx configuration for frontend and API
- Sets up HTTP → HTTPS redirect
- Configures reverse proxy to backend (port 3001)
- Configures frontend serving (port 3000)
- Installs SSL certificate with Let's Encrypt
- Enables certificate auto-renewal
- Adds security headers (HSTS, X-Frame-Options, etc.)

**How to use:**
```bash
# Syntax: bash setup-nginx.sh your-domain.com
sudo bash scripts/setup-nginx.sh example.com

# Example
sudo bash scripts/setup-nginx.sh eduwala.com
```

**Prerequisites:**
- `vps-deploy.sh` must be run first
- Domain DNS records must point to VPS IP
- Backend and frontend services running on localhost:3001 and localhost:3000
- Port 80 and 443 must be open

**What it creates:**
- Nginx config: `/etc/nginx/sites-available/eduwala`
- SSL certificates: `/etc/letsencrypt/live/your-domain/`
- Auto-renewal timer: `certbot.timer`

**Domains handled:**
- `your-domain.com` → Frontend (HTTPS)
- `www.your-domain.com` → Frontend (HTTPS)
- `api.your-domain.com` → Backend API (HTTPS)

---

### 3. `setup-production-db.sh` - Database Configuration
**Purpose**: Configure PostgreSQL connection and run migrations  
**Size**: ~3KB  
**Execution Time**: 2-5 minutes  
**Runs As**: User (deploy user typically)

**What it does:**
- Tests PostgreSQL connection
- Generates Prisma client
- Runs pending database migrations
- Verifies database integrity

**How to use:**
```bash
# Before running, set DATABASE_URL
export DATABASE_URL="postgresql://user:pass@host:5432/eduwala_prod"

# Then run
bash scripts/setup-production-db.sh
```

**Prerequisites:**
- `DATABASE_URL` environment variable set
- PostgreSQL database created and accessible
- Prisma installed in backend directory

**What to do after:**
- Verify database populated: `SELECT COUNT(*) FROM "User";`
- Check migrations: `npx prisma migrate status`

---

### 4. `deploy.sh` - Existing Deployment Script
**Purpose**: General deployment automation  
**Created By**: Previous deployment setup  
**Status**: Part of existing infrastructure

**Note**: See main deployment guides for usage:
- `DEPLOYMENT_GUIDE.md`
- `QUICK_DEPLOY_REFERENCE.md`

---

## 🚀 Quick Deployment Sequence

Run these scripts in order:

### Step 1: VPS Setup (One-time)
```bash
ssh root@your-vps-ip
sudo bash /var/www/eduwala/scripts/vps-deploy.sh
```

### Step 2: Configure Nginx & SSL (One-time)
```bash
sudo bash /var/www/eduwala/scripts/setup-nginx.sh your-domain.com
```

### Step 3: Configure Database (Per deployment)
```bash
export DATABASE_URL="postgresql://user:pass@host:5432/eduwala_prod"
bash /var/www/eduwala/scripts/setup-production-db.sh
```

### Step 4: Start Services (One-time initial, then restart as needed)
```bash
cd /var/www/eduwala
pm2 start ecosystem.config.js --env production
pm2 save
```

---

## 🔧 Environment Variables for Scripts

### Required for all deployments
```bash
export NODE_ENV=production
export DATABASE_URL="postgresql://user:pass@host:5432/eduwala_prod"
```

### Used by vps-deploy.sh (optional overrides)
```bash
export DEPLOY_USER=deploy              # Default: deploy
export DEPLOY_DIR=/var/www/eduwala    # Default: /var/www/eduwala
export NODE_VERSION=20                 # Default: 20
```

### Used by setup-nginx.sh
```bash
# Passed as argument
bash setup-nginx.sh your-domain.com
```

---

## 📝 Script Customization

### Modify vps-deploy.sh
Edit these sections to customize:
- Node.js version: Change `NODE_VERSION="20"` to desired version
- Deploy user: Change `DEPLOY_USER="deploy"` 
- Deploy directory: Change `DEPLOY_DIR="/var/www/eduwala"`

### Modify setup-nginx.sh
Edit these sections to customize:
- Backend port: Change `BACKEND_PORT="3001"`
- Frontend port: Change `FRONTEND_PORT="3000"`
- Timeouts: Adjust proxy timeouts for your app
- Caching: Modify cache settings for static assets

---

## ✅ Verification Checklist

### After vps-deploy.sh
```bash
node --version        # Should be v20+
npm --version         # Should be 10+
pm2 --version         # Should be installed
nginx -v              # Should show version
psql --version        # Should show version
id deploy             # Should exist
```

### After setup-nginx.sh
```bash
sudo nginx -t                                    # Should say "ok"
sudo systemctl status nginx                      # Should be active
sudo certbot certificates                        # Should show certificate
curl -L https://your-domain.com                  # Should redirect properly
curl -L https://api.your-domain.com/health       # Should return JSON
```

### After setup-production-db.sh
```bash
psql "$DATABASE_URL" -c "SELECT COUNT(*) FROM \"User\";"
npx prisma migrate status                        # Should show all deployed
```

---

## 🆘 Troubleshooting

### Script fails with "permission denied"
```bash
# Make scripts executable
chmod +x scripts/*.sh

# Run with bash explicitly
bash scripts/vps-deploy.sh
sudo bash scripts/setup-nginx.sh your-domain.com
```

### vps-deploy.sh hangs during apt-get
```bash
# Press Ctrl+C and retry
# May have interactive prompts - watch terminal
```

### setup-nginx.sh fails to get SSL certificate
```bash
# Ensure domain DNS is configured
nslookup your-domain.com

# Ensure ports 80 & 443 are open
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Run again
sudo bash scripts/setup-nginx.sh your-domain.com

# Or manually with more prompts
sudo certbot --nginx
```

### setup-production-db.sh fails with DATABASE_URL error
```bash
# Verify DATABASE_URL is set correctly
echo $DATABASE_URL

# Test connection manually
psql "$DATABASE_URL" -c "SELECT version();"

# Set and retry
export DATABASE_URL="postgresql://user:pass@host:5432/db"
bash scripts/setup-production-db.sh
```

---

## 📚 Related Documentation

- **VPS_DEPLOYMENT_MANUAL.md** - Complete step-by-step guide
- **VPS_DEPLOYMENT_CHECKLIST.md** - Pre/post deployment checklist
- **VPS_TROUBLESHOOTING.md** - Common issues and solutions
- **QUICK_DEPLOY_REFERENCE.md** - Quick command reference
- **DEPLOYMENT_GUIDE.md** - Original detailed guide

---

## 🔐 Security Notes

### Scripts use:
- HTTPS enforcement for all traffic
- Let's Encrypt free certificates
- Security headers (HSTS, CSP, etc.)
- Proper file permissions (600 for .env)
- Non-root deploy user for services
- Firewall-ready configuration

### You should add:
```bash
# Setup firewall
sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Install fail2ban
sudo apt-get install -y fail2ban
sudo systemctl enable fail2ban
```

---

## 🔄 Redeployment (After Code Changes)

```bash
cd /var/www/eduwala

# Update code
git pull origin main

# Rebuild if needed
cd backend && npm run build && cd ..
cd frontend && npm run build && cd ..

# Restart services
pm2 restart ecosystem.config.js

# Check logs
pm2 logs
```

---

## 📊 Script Dependencies

```
vps-deploy.sh
├── curl (for downloading)
├── sudo (for elevation)
└── apt-get (Ubuntu/Debian)

setup-nginx.sh
├── nginx (installed by vps-deploy.sh)
├── certbot (installed by vps-deploy.sh)
└── systemctl

setup-production-db.sh
├── psql (PostgreSQL client)
├── npx (npm)
└── node (Node.js)

All scripts assume:
├── Ubuntu 20.04+ or Debian 11+
├── Internet connectivity
└── Port 80, 443, 3000, 3001 availability
```

---

## 📞 Support

For issues with:
- **Installation**: See VPS_DEPLOYMENT_MANUAL.md Phase 1
- **Configuration**: See VPS_DEPLOYMENT_MANUAL.md Phase 2-3
- **SSL/Nginx**: See VPS_TROUBLESHOOTING.md → Nginx section
- **Database**: See VPS_TROUBLESHOOTING.md → Database section

---

**Version**: 1.0  
**Last Updated**: March 30, 2026  
**Status**: ✅ Production Ready
