# 🚀 EduWala VPS Deployment Complete Guide

## Overview
This guide provides step-by-step instructions to deploy EduWala to production on a VPS. The deployment uses:
- **Node.js 20** for backend and frontend runtime
- **NestJS** backend on port 3001
- **Next.js** frontend on port 3000
- **PM2** for process management
- **Nginx** as reverse proxy
- **Let's Encrypt** for SSL/TLS
- **PostgreSQL** for database

## Prerequisites

### On Your Local Machine
- [ ] Git configured with SSH keys
- [ ] GitHub repository access
- [ ] Environment variables documented

### On Your VPS
- [ ] Ubuntu 20.04+ or Debian 11+
- [ ] sudo access
- [ ] At least 2GB RAM (4GB+ recommended)
- [ ] 20GB disk space minimum
- [ ] A registered domain name

---

## Phase 1: VPS Initial Setup (30 minutes)

### 1.1 SSH Access Configuration

**Generate SSH key pair (on your local machine):**
```bash
ssh-keygen -t ed25519 -C "your-email@example.com" -f ~/.ssh/eduwala-deploy
```

**Add public key to VPS:**
```bash
# From your local machine
ssh-copy-id -i ~/.ssh/eduwala-deploy.pub root@your-vps-ip
```

**Or manually add it:**
```bash
ssh root@your-vps-ip
mkdir -p ~/.ssh
echo "your-public-key-content" >> ~/.ssh/authorized_keys
chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys
```

**Test SSH access:**
```bash
ssh -i ~/.ssh/eduwala-deploy root@your-vps-ip
```

### 1.2 Run Automated Deployment Setup

**SSH into VPS:**
```bash
ssh -i ~/.ssh/eduwala-deploy root@your-vps-ip
```

**Download and run setup script:**
```bash
cd /tmp
wget https://raw.githubusercontent.com/YOUR_USERNAME/EduWala/main/scripts/vps-deploy.sh
chmod +x vps-deploy.sh
sudo bash vps-deploy.sh
```

**Or clone and run locally:**
```bash
git clone https://github.com/YOUR_USERNAME/EduWala.git /var/www/eduwala
cd /var/www/eduwala
sudo bash scripts/vps-deploy.sh
```

### 1.3 Verify Setup
```bash
node --version      # Should be v20+
npm --version       # Should be 10+
pm2 --version       # Should be installed
nginx -v            # Should show nginx version
psql --version      # Should show PostgreSQL client
```

---

## Phase 2: Repository Configuration (15 minutes)

### 2.1 Clone Repository
```bash
sudo su - deploy
cd /var/www/eduwala
git clone https://github.com/YOUR_USERNAME/EduWala.git .
```

**Or if already cloned, update permissions:**
```bash
sudo chown -R deploy:deploy /var/www/eduwala
```

### 2.2 Configure Backend Environment
```bash
cd /var/www/eduwala/backend

# Copy production template
cp .env.production .env

# Edit with your production credentials
nano .env
```

**Required Backend Variables:**
```env
# Database
DATABASE_URL="postgresql://user:password@db-host:5432/eduwala_prod"

# JWT & Security
JWT_SECRET="$(openssl rand -base64 32)"

# External APIs
OPENROUTER_API_KEY="sk-or-v1-your-key-here"
RAZORPAY_KEY_ID="rzp_live_your_key"
RAZORPAY_KEY_SECRET="your-secret-key"

# Email
EMAIL_PASS="your-email-app-password"
EMAIL_USER="noreply@eduwala.com"

# Application URLs
FRONTEND_URL="https://your-domain.com"
BACKEND_URL="https://api.your-domain.com"

# Node Environment
NODE_ENV="production"
PORT=3001
```

### 2.3 Configure Frontend Environment
```bash
cd /var/www/eduwala/frontend

# Copy production template
cp .env.production .env.local

# Edit with your production credentials
nano .env.local
```

**Required Frontend Variables:**
```env
# API Configuration
NEXT_PUBLIC_API_URL="https://api.your-domain.com"

# NextAuth Configuration
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"

# OAuth (Google)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Application
NEXT_PUBLIC_FRONTEND_URL="https://your-domain.com"
NEXT_PUBLIC_APP_NAME="EduWala"
```

### 2.4 Set Proper File Permissions
```bash
# Secure environment files
chmod 600 /var/www/eduwala/backend/.env
chmod 600 /var/www/eduwala/frontend/.env.local

# Ensure deploy user owns everything
sudo chown -R deploy:deploy /var/www/eduwala
```

---

## Phase 3: Database Setup (10 minutes)

### 3.1 PostgreSQL Connection Test
```bash
# Test database connection
psql "$DATABASE_URL" -c "SELECT 1 AS connection_ok;"
```

**If connection fails:**
- Verify DATABASE_URL format: `postgresql://user:pass@host:port/dbname`
- Check PostgreSQL is running on remote host
- Verify firewall rules allow port 5432
- Check credentials are correct

### 3.2 Run Database Migrations
```bash
cd /var/www/eduwala/backend

# Generate Prisma client
npx prisma generate

# Run pending migrations
npx prisma migrate deploy

# Verify database
npx prisma db execute --stdin < <(echo "SELECT COUNT(*) FROM \"User\";")
```

**If migrations fail:**
```bash
# Check migration status
npx prisma migrate status

# View pending migrations
ls prisma/migrations/

# Reset (⚠️ WARNING: Deletes all data)
npx prisma migrate reset --force
```

---

## Phase 4: Build Applications (20 minutes)

### 4.1 Build Backend
```bash
cd /var/www/eduwala/backend

# Clean install
rm -rf node_modules package-lock.json
npm install --production=false

# Build
npm run build

# Verify build
ls -la dist/main.js
```

### 4.2 Build Frontend
```bash
cd /var/www/eduwala/frontend

# Clean install
rm -rf node_modules package-lock.json
npm install --production=false

# Build
npm run build

# Verify build
ls -la .next/
```

---

## Phase 5: Start Services with PM2 (10 minutes)

### 5.1 Configure PM2
```bash
cd /var/www/eduwala

# Update ecosystem.config.js if needed
cat ecosystem.config.js
```

**Verify ecosystem.config.js has:**
```javascript
module.exports = {
  apps: [
    {
      name: 'eduwala-backend',
      script: 'dist/main.js',
      cwd: './backend',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'eduwala-frontend',
      script: 'server.js',
      cwd: './frontend',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
```

### 5.2 Start Services
```bash
# Start all services
pm2 start ecosystem.config.js --env production

# Verify running
pm2 list

# Expected output:
# ┌─────────────────────┬─────┬─────────┬──────┐
# │ Name                │ PID │ Status  │ Mode │
# ├─────────────────────┼─────┼─────────┼──────┤
# │ eduwala-backend     │ ... │ online  │ ... │
# │ eduwala-frontend    │ ... │ online  │ ... │
# └─────────────────────┴─────┴─────────┴──────┘
```

### 5.3 Configure Auto-Start on Reboot
```bash
# Setup PM2 to start on reboot
pm2 startup
pm2 save

# Verify
pm2 dump
```

---

## Phase 6: Configure Nginx & SSL (15 minutes)

### 6.1 Setup Nginx Reverse Proxy
```bash
cd /var/www/eduwala

# Run Nginx setup script
sudo bash scripts/setup-nginx.sh your-domain.com
```

**What this does:**
- Creates Nginx configuration for HTTP → HTTPS redirect
- Sets up frontend server block (port 3000)
- Sets up API server block (port 3001)
- Configures SSL certificates with Let's Encrypt
- Sets security headers

### 6.2 Verify Nginx Configuration
```bash
# Test configuration
sudo nginx -t

# Check if sites are enabled
ls -l /etc/nginx/sites-enabled/

# View logs
sudo tail -f /var/log/nginx/error.log
```

### 6.3 Verify SSL Certificate
```bash
# Check certificate details
sudo certbot certificates

# Expected output shows cert for your-domain.com, api.your-domain.com, www.your-domain.com
```

### 6.4 Enable Auto-Renewal
```bash
# Check certbot is set to auto-renew
sudo systemctl status certbot.timer

# If not enabled:
sudo systemctl enable certbot.timer
```

---

## Phase 7: Verification & Health Checks (10 minutes)

### 7.1 Verify Services Are Running
```bash
# Check PM2 processes
pm2 list

# Check Nginx
sudo systemctl status nginx

# Check ports are listening
sudo netstat -tlnp | grep -E ':(3000|3001|80|443)'
```

### 7.2 Test API Endpoint
```bash
# Backend health check
curl https://api.your-domain.com/health

# Expected response:
# {"status":"ok","timestamp":"2024-03-30T..."}
```

### 7.3 Test Frontend
```bash
# Frontend health check
curl https://your-domain.com/

# Should return HTML content
```

### 7.4 View Live Logs
```bash
# Backend logs
pm2 logs eduwala-backend --lines 50

# Frontend logs
pm2 logs eduwala-frontend --lines 50

# All logs
pm2 logs

# Follow logs in real-time
pm2 logs --follow
```

---

## Daily Operations

### Check System Status
```bash
# Process status
pm2 status

# Resource usage
pm2 monit

# Process details
pm2 info eduwala-backend
pm2 info eduwala-frontend
```

### View Logs
```bash
# Last 100 lines
pm2 logs eduwala-backend --lines 100

# Last 50 lines of errors
pm2 logs eduwala-backend --lines 50 | grep error

# Real-time monitoring
pm2 logs --watch
```

### Restart Services
```bash
# Restart both
pm2 restart ecosystem.config.js

# Restart specific
pm2 restart eduwala-backend
pm2 restart eduwala-frontend

# Stop services
pm2 stop eduwala-backend

# Start services
pm2 start eduwala-backend
```

---

## Troubleshooting

### Frontend Shows Blank Page
```bash
# Verify API URL configuration
grep NEXT_PUBLIC_API_URL /var/www/eduwala/frontend/.env.local

# Check frontend logs
pm2 logs eduwala-frontend

# Restart frontend
pm2 restart eduwala-frontend

# Clear PM2 cache
pm2 kill && pm2 resurrect
```

### Backend Connection Error
```bash
# Test database connection
psql "$DATABASE_URL" -c "SELECT 1;"

# Check backend environment
cat /var/www/eduwala/backend/.env | grep DATABASE_URL

# View backend logs
pm2 logs eduwala-backend --lines 100

# Restart backend
pm2 restart eduwala-backend
```

### Port Already in Use
```bash
# Find process on port 3000
sudo lsof -i :3000

# Find process on port 3001
sudo lsof -i :3001

# Kill process by PID
sudo kill -9 <PID>

# Alternative: kill by port
sudo fuser -k 3000/tcp
```

### Database Migration Failed
```bash
# Check migration status
cd /var/www/eduwala/backend
npx prisma migrate status

# If stuck, view pending migrations
ls prisma/migrations/

# Reset database (⚠️ DATA LOSS!)
npx prisma migrate reset --force

# Re-run migrations
npx prisma migrate deploy
```

### SSL Certificate Issues
```bash
# View certificate info
sudo certbot certificates

# Renew certificate manually
sudo certbot renew

# Test renewal
sudo certbot renew --dry-run

# Check cert expiration
echo | openssl s_client -servername api.your-domain.com -connect api.your-domain.com:443 2>/dev/null | openssl x509 -noout -enddate
```

### Nginx Not Starting
```bash
# Test configuration
sudo nginx -t

# Check logs
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx

# Check status
sudo systemctl status nginx
```

---

## Backup & Recovery

### Database Backup
```bash
# Full backup
pg_dump "$DATABASE_URL" > /backups/eduwala-$(date +%Y%m%d-%H%M%S).sql

# Compress backup
pg_dump "$DATABASE_URL" | gzip > /backups/eduwala-$(date +%Y%m%d-%H%M%S).sql.gz

# Restore backup
psql "$DATABASE_URL" < /backups/eduwala-backup.sql
```

### Application Backup
```bash
# Backup application code
tar -czf /backups/eduwala-code-$(date +%Y%m%d).tar.gz /var/www/eduwala

# Backup PM2 config
pm2 dump /backups/pm2-dump-$(date +%Y%m%d).json
```

### Auto-backup Script
```bash
# Create backup script: /home/deploy/backup.sh
#!/bin/bash
BACKUP_DIR="/var/backups/eduwala"
mkdir -p $BACKUP_DIR
DATE=$(date +%Y%m%d-%H%M%S)

# Database backup
pg_dump "$DATABASE_URL" | gzip > $BACKUP_DIR/db-$DATE.sql.gz

# Keep only last 7 days
find $BACKUP_DIR -name "db-*.sql.gz" -mtime +7 -delete

# Add to crontab: 
# 0 2 * * * /home/deploy/backup.sh  # Daily at 2 AM
```

---

## Performance Optimization

### Enable Compression
```bash
# In backend/.env
COMPRESSION=true

# Already configured in Nginx: 
sudo grep -n "gzip" /etc/nginx/nginx.conf
```

### Set Up Caching
```bash
# Nginx already configured with:
# - Cache for static assets (1 year)
# - Cache for API responses (configurable)
```

### Monitor Resource Usage
```bash
# Real-time monitoring
pm2 monit

# Check memory/CPU
free -h
top -b -n 1

# Disk usage
df -h
du -sh /var/www/eduwala
```

---

## Security Checklist

- [ ] SSH keys configured (key-based authentication only)
- [ ] Firewall enabled with UFW
- [ ] Only ports 22, 80, 443 open
- [ ] .env files have 600 permissions
- [ ] DB backups encrypted and stored securely
- [ ] SSL/TLS enabled for all traffic
- [ ] Security headers in place
- [ ] Regular updates: `sudo apt update && sudo apt upgrade`
- [ ] Fail2ban installed to prevent brute-force
- [ ] Log rotation configured

```bash
# Setup firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Install fail2ban
sudo apt-get install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

---

## Monitoring & Alerts

### Setup PM2 Monitoring
```bash
# Enable PM2 Plus (optional, free tier)
pm2 link

# Or setup custom monitoring
pm2 trigger eduwala-backend 'threshold:usedheap:500' restart
```

### Create Health Check Script
```bash
#!/bin/bash
# Save as: /home/deploy/health-check.sh

# Check backend
curl -s https://api.your-domain.com/health || echo "Backend DOWN"

# Check frontend
curl -s https://your-domain.com/ | grep -q "html" || echo "Frontend DOWN"

# Check database
psql "$DATABASE_URL" -c "SELECT 1" || echo "Database DOWN"

# Add to crontab for every 5 minutes:
# */5 * * * * /home/deploy/health-check.sh
```

---

## Support & Resources

- **PM2 Docs**: https://pm2.keymetrics.io/
- **Nginx Docs**: https://nginx.org/en/docs/
- **Prisma Docs**: https://www.prisma.io/docs/
- **Next.js Docs**: https://nextjs.org/docs
- **NestJS Docs**: https://docs.nestjs.com

---

**Last Updated**: March 30, 2026  
**Status**: 🚀 Production Ready
