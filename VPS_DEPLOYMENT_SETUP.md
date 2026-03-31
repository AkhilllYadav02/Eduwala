# 🚀 EduWala VPS Deployment - Complete Setup Package

## 📦 What's Included

Your project is now fully prepared for VPS deployment! Here's everything that's been created:

### 📄 Documentation Files

1. **VPS_DEPLOYMENT_MANUAL.md** (14KB)
   - Complete step-by-step deployment guide
   - 7 phases of deployment
   - Daily operations and troubleshooting
   - Security checklist
   - Backup & recovery procedures

2. **VPS_DEPLOYMENT_CHECKLIST.md** (7KB)
   - Pre-deployment verification checklist
   - Phase-by-phase completion tracking
   - Post-deployment tasks
   - Ongoing maintenance schedule
   - Quick command reference

3. **VPS_TROUBLESHOOTING.md** (10KB)
   - Solutions for 10+ common issues
   - Emergency procedures
   - Health check script
   - Debugging commands
   - Where to look for errors

4. **QUICK_DEPLOY_REFERENCE.md** (Existing)
   - Quick reference for experienced users
   - PM2 commands
   - Common issues and fixes

### 🔧 Automation Scripts

1. **scripts/vps-deploy.sh** (5KB)
   - Automated VPS setup
   - Installs: Node.js 20, PM2, Nginx, PostgreSQL client, Certbot
   - Creates deploy user with proper permissions
   - Guides through next steps

2. **scripts/setup-nginx.sh** (5KB)
   - Automated Nginx configuration
   - Reverse proxy setup for frontend & API
   - SSL/TLS with Let's Encrypt
   - Security headers
   - Auto-renewal configuration

### 📋 Existing Resources

- `DEPLOYMENT_GUIDE.md` - Original comprehensive guide
- `ecosystem.config.js` - PM2 process configuration
- `backend/.env.production` - Backend environment template
- `frontend/.env.production` - Frontend environment template
- `README.md` - Project overview

---

## 🎯 Quick Start (For VPS Deployment)

### Step 1: Prepare Your VPS (5 minutes)
```bash
# SSH into your VPS
ssh root@your-vps-ip

# Run automated setup
cd /tmp
curl -fsSL https://raw.githubusercontent.com/YOUR_USERNAME/EduWala/main/scripts/vps-deploy.sh | sudo bash
```

### Step 2: Clone & Configure (10 minutes)
```bash
sudo su - deploy
cd /var/www/eduwala

# Clone repository
git clone https://github.com/YOUR_USERNAME/EduWala.git .

# Configure backend
cp backend/.env.production backend/.env
nano backend/.env  # Fill in credentials

# Configure frontend
cp frontend/.env.production frontend/.env.local
nano frontend/.env.local  # Fill in credentials
```

### Step 3: Build & Deploy (15 minutes)
```bash
# Database setup
cd backend
npx prisma migrate deploy
npm run build
cd ..

# Frontend build
cd frontend
npm run build
cd ..

# Start services
pm2 start ecosystem.config.js --env production
pm2 save
```

### Step 4: SSL & Reverse Proxy (10 minutes)
```bash
# Configure Nginx & SSL
sudo bash scripts/setup-nginx.sh your-domain.com
```

**Done! Your app is live at https://your-domain.com** ✨

---

## 📚 Which Document to Read?

### 👤 I'm a Developer (First Time Deploying)
→ **Read VPS_DEPLOYMENT_MANUAL.md**
- Phase-by-phase walkthrough
- Detailed explanations
- Troubleshooting included

### 🎯 I'm a DevOps/Experienced Developer
→ **Read VPS_DEPLOYMENT_CHECKLIST.md**
- Quick checklist format
- All commands ready to copy/paste
- Post-deployment tasks

### 🔥 Something's Broken
→ **Read VPS_TROUBLESHOOTING.md**
- Diagnosis steps for each issue
- Quick solutions
- Emergency procedures

### ⚡ I Just Need the Commands
→ **Read QUICK_DEPLOY_REFERENCE.md**
- 10-minute deployment
- Key commands only
- No explanations

---

## 🔑 Required Credentials (Gather Before Deployment)

### Database
- [ ] PostgreSQL host, user, password, database name
- [ ] Connection string format: `postgresql://user:pass@host:5432/dbname`

### Backend Services
- [ ] `JWT_SECRET` - Generate: `openssl rand -base64 32`
- [ ] `OPENROUTER_API_KEY` - From https://openrouter.ai
- [ ] `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` - From Razorpay dashboard
- [ ] `EMAIL_PASS` - App password for email service

### Frontend Services
- [ ] `NEXTAUTH_SECRET` - Generate: `openssl rand -base64 32`
- [ ] `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` - From Google Console

### Domain
- [ ] Domain name purchased
- [ ] DNS A records created pointing to VPS IP

---

## 🚀 Deployment Process Summary

```
┌─────────────────────────────────────────────┐
│  VPS Initial Setup (scripts/vps-deploy.sh)  │
│  - Node.js, npm, PM2, Nginx, PostgreSQL    │
│  - Deploy user created                      │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│  Clone Repository & Configure Environment  │
│  - backend/.env with credentials           │
│  - frontend/.env.local with credentials    │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│  Build Applications                         │
│  - Database migrations (Prisma)             │
│  - Backend compilation                      │
│  - Frontend build (Next.js)                 │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│  Start Services with PM2                    │
│  - Backend on port 3001                     │
│  - Frontend on port 3000                    │
│  - Auto-restart on reboot                   │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│  Configure Reverse Proxy (scripts/setup-nginx.sh)
│  - HTTP → HTTPS redirect                    │
│  - Frontend: your-domain.com                │
│  - API: api.your-domain.com                 │
│  - SSL/TLS with Let's Encrypt               │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│  Verify & Monitor                           │
│  - Health checks                            │
│  - Log monitoring                           │
│  - Auto-backups                             │
└─────────────────────────────────────────────┘
```

---

## 📊 Project Architecture

```
Your VPS
├── Frontend (Next.js)
│   ├── Port: 3000
│   ├── Access: Via Nginx on port 443 (HTTPS)
│   └── URL: https://your-domain.com
│
├── Backend (NestJS)
│   ├── Port: 3001
│   ├── Access: Via Nginx on port 443 (HTTPS)
│   └── URL: https://api.your-domain.com
│
├── Database (PostgreSQL)
│   ├── Remote or Local
│   └── Accessed by backend only
│
├── Process Manager (PM2)
│   ├── Manages frontend & backend
│   └── Auto-restart on reboot
│
└── Reverse Proxy (Nginx)
    ├── HTTPS termination
    ├── Request routing
    └── Static file serving
```

---

## ✅ Pre-Deployment Checklist

Before you deploy, verify:

- [ ] VPS provisioned (Ubuntu 20.04+, 2GB+ RAM)
- [ ] Domain registered and DNS configured
- [ ] Repository pushed to GitHub with deployment branch
- [ ] All credentials collected (database, API keys, etc.)
- [ ] SSH keys generated and configured
- [ ] .env files will not contain secrets (use .env.production templates)
- [ ] Database created and empty (migrations will populate it)

---

## 🔐 Security Features Included

✓ **HTTPS/TLS** - Automatic Let's Encrypt certificates  
✓ **Security Headers** - HSTS, X-Frame-Options, etc.  
✓ **Environment Isolation** - Secrets in .env files  
✓ **Process Management** - PM2 security features  
✓ **Automatic Renewal** - SSL certificate auto-renewal  
✓ **Firewall Ready** - UFW rules documented  
✓ **Backup Procedures** - Database backup scripts  

---

## 📈 Performance Optimizations

✓ **Node Clustering** - Backend runs on multiple cores  
✓ **Nginx Caching** - Static assets cached for 1 year  
✓ **Gzip Compression** - API responses compressed  
✓ **Connection Pooling** - Efficient database connections  
✓ **Process Monitoring** - PM2 tracks memory/CPU  

---

## 🛠️ Useful Commands After Deployment

```bash
# View all processes
pm2 list

# Real-time monitoring
pm2 monit

# View logs
pm2 logs eduwala-backend
pm2 logs eduwala-frontend

# Restart services
pm2 restart ecosystem.config.js

# Restart on reboot
pm2 startup
pm2 save

# Check Nginx status
sudo systemctl status nginx

# View SSL certificate
sudo certbot certificates

# Database backup
pg_dump "$DATABASE_URL" > backup.sql

# System health
df -h
free -h
```

---

## 🆘 Common Pitfalls to Avoid

❌ **Don't** commit .env files to Git  
✓ **Do** use .env.production templates instead

❌ **Don't** use weak secrets (JWT_SECRET, NEXTAUTH_SECRET)  
✓ **Do** generate with: `openssl rand -base64 32`

❌ **Don't** skip database migrations  
✓ **Do** run: `npx prisma migrate deploy`

❌ **Don't** deploy to production without testing  
✓ **Do** test locally first: `npm run build && npm start`

❌ **Don't** use default SSH passwords  
✓ **Do** use SSH keys only

❌ **Don't** ignore SSL certificates  
✓ **Do** set up Let's Encrypt (automated in setup scripts)

❌ **Don't** forget backups  
✓ **Do** automate with cron jobs

---

## 📞 Need Help?

1. **Check Logs First**
   ```bash
   pm2 logs
   sudo tail -f /var/log/nginx/error.log
   ```

2. **Read Troubleshooting Guide**
   - VPS_TROUBLESHOOTING.md has solutions for 10+ issues

3. **Verify Configuration**
   ```bash
   cat backend/.env | head -20
   cat frontend/.env.local | head -20
   ```

4. **Test Direct Connection**
   ```bash
   curl http://localhost:3001/health
   curl http://localhost:3000/
   ```

---

## 🎉 Next Steps After Successful Deployment

1. **Monitor Application**
   - Set up PM2 monitoring
   - Configure health check alerts
   - Review logs daily for first week

2. **Setup Backups**
   - Database backups every 6 hours
   - Application code backups daily
   - Test restore procedures

3. **Team Communication**
   - Document access procedures
   - Share deployment runbook
   - Create incident response plan

4. **Ongoing Maintenance**
   - Weekly: Review logs & metrics
   - Monthly: Security updates
   - Quarterly: Performance review

---

## 📖 Document Versions

- **VPS_DEPLOYMENT_MANUAL.md** - v1.0 (14KB)
- **VPS_DEPLOYMENT_CHECKLIST.md** - v1.0 (7KB)
- **VPS_TROUBLESHOOTING.md** - v1.0 (10KB)
- **scripts/vps-deploy.sh** - v1.0 (5KB)
- **scripts/setup-nginx.sh** - v1.0 (5KB)

**Last Updated**: March 30, 2026  
**Status**: ✅ Ready for Production Deployment

---

## 📦 Files Summary

```
EduWala/
├── 📄 VPS_DEPLOYMENT_MANUAL.md          (Complete guide)
├── 📄 VPS_DEPLOYMENT_CHECKLIST.md       (Checklist)
├── 📄 VPS_TROUBLESHOOTING.md            (Troubleshooting)
├── 📄 QUICK_DEPLOY_REFERENCE.md         (Existing quick ref)
├── 📄 DEPLOYMENT_GUIDE.md               (Existing detailed)
├── 🔧 ecosystem.config.js               (PM2 config)
├── scripts/
│   ├── 🔧 vps-deploy.sh                (VPS setup automation)
│   └── 🔧 setup-nginx.sh               (Nginx automation)
├── backend/
│   ├── .env.production                 (Template)
│   └── package.json                    (Dependencies)
└── frontend/
    ├── .env.production                 (Template)
    └── package.json                    (Dependencies)
```

---

**You're all set! Your EduWala application is ready for VPS deployment.** 🎊

Start with the **VPS_DEPLOYMENT_MANUAL.md** and follow the phases step-by-step!
