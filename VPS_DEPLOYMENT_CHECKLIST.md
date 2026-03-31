# VPS Deployment Checklist

## Pre-Deployment (Complete Before Deployment)

### Local Preparation
- [ ] All code committed and pushed to main branch
- [ ] Tests passing locally
- [ ] Build successful (`npm run build` in backend & frontend)
- [ ] No TypeScript errors (`npm run lint`)
- [ ] Environment variables documented

### VPS Provider Setup
- [ ] VPS instance created (Ubuntu 20.04+, 2GB+ RAM, 20GB+ disk)
- [ ] Public IP assigned
- [ ] SSH access verified
- [ ] Domain name purchased and DNS configured
- [ ] DNS A records pointing to VPS IP:
  - [ ] your-domain.com → VPS IP
  - [ ] www.your-domain.com → VPS IP
  - [ ] api.your-domain.com → VPS IP

### Credentials Ready
- [ ] PostgreSQL credentials obtained
- [ ] API keys collected:
  - [ ] OPENROUTER_API_KEY
  - [ ] RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET
  - [ ] GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET
  - [ ] EMAIL_PASS for email service
- [ ] JWT_SECRET generated: `openssl rand -base64 32`
- [ ] NEXTAUTH_SECRET generated: `openssl rand -base64 32`

---

## Phase 1: VPS Initial Setup

### SSH & System Setup
- [ ] SSH key pair generated locally
- [ ] Public key added to VPS
- [ ] SSH access tested
- [ ] Download and run `vps-deploy.sh`:
```bash
sudo bash scripts/vps-deploy.sh
```

### Verify Installation
- [ ] Node.js v20+ installed: `node --version`
- [ ] npm 10+ installed: `npm --version`
- [ ] PM2 installed: `pm2 --version`
- [ ] Nginx installed: `nginx -v`
- [ ] PostgreSQL client: `psql --version`
- [ ] Deploy user created and has permissions

---

## Phase 2: Repository & Environment

### Clone Repository
- [ ] Repository cloned to `/var/www/eduwala`
- [ ] Correct permissions set: `sudo chown -R deploy:deploy /var/www/eduwala`

### Backend Configuration
- [ ] `backend/.env.production` copied to `backend/.env`
- [ ] All required variables filled in:
  - [ ] DATABASE_URL
  - [ ] JWT_SECRET
  - [ ] OPENROUTER_API_KEY
  - [ ] RAZORPAY_KEY_ID & KEY_SECRET
  - [ ] EMAIL_PASS & EMAIL_USER
  - [ ] FRONTEND_URL
  - [ ] NODE_ENV=production
- [ ] File permissions secure: `chmod 600 backend/.env`

### Frontend Configuration
- [ ] `frontend/.env.production` copied to `frontend/.env.local`
- [ ] All required variables filled in:
  - [ ] NEXT_PUBLIC_API_URL
  - [ ] NEXTAUTH_URL
  - [ ] NEXTAUTH_SECRET
  - [ ] GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET
- [ ] File permissions secure: `chmod 600 frontend/.env.local`

---

## Phase 3: Database & Build

### Database Setup
- [ ] Database connection tested: `psql "$DATABASE_URL" -c "SELECT 1;"`
- [ ] Prisma generated: `npx prisma generate` (in backend/)
- [ ] Migrations deployed: `npx prisma migrate deploy`
- [ ] Database verified with sample query

### Build Applications
- [ ] Backend installed & built:
```bash
cd backend && npm install && npm run build && cd ..
```
- [ ] `backend/dist/main.js` exists and is executable
- [ ] Frontend installed & built:
```bash
cd frontend && npm install && npm run build && cd ..
```
- [ ] `frontend/.next/` directory exists

---

## Phase 4: Services & Reverse Proxy

### PM2 Setup
- [ ] `ecosystem.config.js` reviewed and configured
- [ ] Services started: `pm2 start ecosystem.config.js --env production`
- [ ] Both services show "online" status: `pm2 list`
- [ ] PM2 configured for auto-restart:
```bash
pm2 startup
pm2 save
```

### Nginx Configuration
- [ ] Nginx setup script run: `sudo bash scripts/setup-nginx.sh your-domain.com`
- [ ] Nginx configuration valid: `sudo nginx -t`
- [ ] Site enabled: `ls -l /etc/nginx/sites-enabled/eduwala`
- [ ] SSL certificate installed by Let's Encrypt

---

## Phase 5: Verification

### Service Health
- [ ] Backend running on port 3001: `curl http://localhost:3001/health`
- [ ] Frontend running on port 3000: `curl http://localhost:3000/`
- [ ] Nginx listening on 80 & 443: `sudo netstat -tlnp | grep nginx`

### SSL/TLS
- [ ] HTTPS redirect working: `curl -L http://your-domain.com`
- [ ] Certificate valid: `sudo certbot certificates`
- [ ] Auto-renewal enabled: `sudo systemctl status certbot.timer`

### End-to-End Tests
- [ ] Frontend loads at https://your-domain.com
- [ ] API accessible at https://api.your-domain.com
- [ ] API returns data: `curl https://api.your-domain.com/health`
- [ ] Database connectivity working (check backend logs)

### Logs Check
- [ ] No errors in PM2 logs: `pm2 logs`
- [ ] No errors in Nginx logs: `sudo tail -f /var/log/nginx/error.log`
- [ ] Application functionality verified via UI

---

## Post-Deployment

### Monitoring Setup
- [ ] PM2 monitoring configured
- [ ] Log rotation set up for application logs
- [ ] Backup script created and tested
- [ ] Health check script in cron

### Security Hardening
- [ ] Firewall (UFW) configured:
```bash
sudo ufw allow 22,80,443/tcp
sudo ufw enable
```
- [ ] SSH password login disabled (key-only)
- [ ] Fail2ban installed and running
- [ ] System updates current: `sudo apt update && sudo apt upgrade`
- [ ] .env files have 600 permissions: `chmod 600 backend/.env frontend/.env.local`

### Documentation
- [ ] Deployment completion documented
- [ ] Credentials securely stored (not in repo)
- [ ] Access instructions shared with team
- [ ] Runbook created for common tasks

---

## Ongoing Maintenance

### Weekly
- [ ] Check application health: `pm2 monit`
- [ ] Review error logs
- [ ] Verify database backups

### Monthly
- [ ] Security updates: `sudo apt update && sudo apt upgrade`
- [ ] Check SSL certificate expiry (should auto-renew)
- [ ] Review and update dependencies if needed

### Quarterly
- [ ] Full security audit
- [ ] Performance review
- [ ] Database optimization
- [ ] Disaster recovery test

---

## Rollback Plan (If Needed)

1. Stop services: `pm2 stop ecosystem.config.js`
2. Revert code: `git checkout previous-stable-version`
3. Rebuild: `cd backend && npm run build && cd ../frontend && npm run build && cd ..`
4. Re-migrate if needed: `cd backend && npx prisma migrate deploy && cd ..`
5. Restart services: `pm2 restart ecosystem.config.js`

---

## Quick Command Reference

```bash
# Status & Logs
pm2 list                          # Show all processes
pm2 logs eduwala-backend         # View backend logs
pm2 logs eduwala-frontend        # View frontend logs
pm2 monit                         # Real-time monitoring

# Control Services
pm2 restart ecosystem.config.js  # Restart all
pm2 stop ecosystem.config.js     # Stop all
pm2 start ecosystem.config.js    # Start all

# Database
psql "$DATABASE_URL" -c "SELECT version();"  # Check DB
pg_dump "$DATABASE_URL" > backup.sql         # Backup DB

# Nginx
sudo systemctl status nginx      # Check Nginx status
sudo nginx -t                    # Test config
sudo systemctl restart nginx     # Restart Nginx

# SSL
sudo certbot certificates        # View certificates
sudo certbot renew              # Renew certificates

# System
df -h                           # Disk usage
free -h                         # Memory usage
top -b -n 1                     # Process overview
```

---

## Support Contacts

- VPS Provider Support
- Domain Registrar Support
- GitHub Repository Issues
- Team Lead / DevOps Team

---

**Deployment Checklist Version**: 1.0  
**Last Updated**: March 30, 2026  
**Status**: ✅ Ready for Production Deployment
