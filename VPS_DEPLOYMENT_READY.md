# 🚀 VPS Deployment - Ready to Execute

## Status: 100% Prepared ✅

All documentation, scripts, and configuration templates are ready. You can now deploy EduWala to your VPS.

---

## 📋 What You Need Before Deploying

### 1. VPS Details
- [ ] VPS IP address
- [ ] SSH username (usually `root` or `ubuntu`)
- [ ] SSH private key (or password)
- [ ] VPS OS: Ubuntu 20.04+ or Debian 11+
- [ ] VPS specs: 2GB+ RAM, 20GB+ disk

**Where to get:**
- DigitalOcean, AWS EC2, Linode, Vultr, etc.

### 2. Domain Name
- [ ] Domain purchased
- [ ] DNS A records configured:
  - `your-domain.com` → Your VPS IP
  - `www.your-domain.com` → Your VPS IP
  - `api.your-domain.com` → Your VPS IP

**Check DNS:** 
```bash
nslookup your-domain.com
# Should show your VPS IP address
```

### 3. Database Credentials
- [ ] PostgreSQL host (or create new instance)
- [ ] Database name (e.g., `eduwala_prod`)
- [ ] Database username
- [ ] Database password

**Example:**
```
Host: db.example.com
Port: 5432
Database: eduwala_prod
Username: eduwala_user
Password: secure-password-here
```

### 4. API Keys & Secrets
- [ ] **OpenRouter API Key** - https://openrouter.ai/keys
- [ ] **Razorpay Key ID & Secret** - Razorpay dashboard
- [ ] **Google OAuth Credentials** - Google Console
  - Client ID
  - Client Secret
- [ ] **Email Service** - Email & password for sending
- [ ] **JWT Secret** - Generate: `openssl rand -base64 32`
- [ ] **NextAuth Secret** - Generate: `openssl rand -base64 32`

---

## 🎯 Step-by-Step Deployment

### Phase 1: Prepare Your Environment

**Gather all credentials above and have them ready.**

Generate secrets locally:
```bash
# Generate JWT_SECRET
openssl rand -base64 32
# Output: abc123xyz... (copy this)

# Generate NEXTAUTH_SECRET
openssl rand -base64 32
# Output: def456xyz... (copy this)
```

### Phase 2: SSH to VPS

```bash
# SSH into your VPS
ssh root@your-vps-ip
# or
ssh ubuntu@your-vps-ip

# Once connected, you should see a prompt like:
# root@vps-server:~#
```

### Phase 3: Run VPS Setup Script

```bash
# Download and run automated setup
cd /tmp
wget https://raw.githubusercontent.com/YOUR_USERNAME/EduWala/main/scripts/vps-deploy.sh
chmod +x vps-deploy.sh
sudo bash vps-deploy.sh

# Wait for completion (5-10 minutes)
# You'll see:
# ✓ Node.js 20 installed
# ✓ PM2 installed
# ✓ Nginx installed
# ✓ PostgreSQL client installed
# etc.
```

### Phase 4: Clone Repository & Configure

```bash
# Switch to deploy user
sudo su - deploy

# Clone your repository
cd /var/www/eduwala
git clone https://github.com/YOUR_USERNAME/EduWala.git .

# Configure backend environment
cp backend/.env.production backend/.env
nano backend/.env

# Add these values (copy from your credentials):
# DATABASE_URL=postgresql://user:pass@host:5432/eduwala_prod
# JWT_SECRET=your-jwt-secret-here
# OPENROUTER_API_KEY=sk-or-v1-xxx
# RAZORPAY_KEY_ID=rzp_live_xxx
# RAZORPAY_KEY_SECRET=xxx
# EMAIL_PASS=xxx
# EMAIL_USER=xxx
# FRONTEND_URL=https://your-domain.com

# Configure frontend environment
cp frontend/.env.production frontend/.env.local
nano frontend/.env.local

# Add these values:
# NEXT_PUBLIC_API_URL=https://api.your-domain.com
# NEXTAUTH_URL=https://your-domain.com
# NEXTAUTH_SECRET=your-nextauth-secret-here
# GOOGLE_CLIENT_ID=xxx
# GOOGLE_CLIENT_SECRET=xxx
```

**Nano editor tips:**
- Paste text: Right-click or Ctrl+Shift+V
- Save: Ctrl+O, then Enter
- Exit: Ctrl+X

### Phase 5: Build Applications

```bash
# Backend build
cd /var/www/eduwala/backend
npm install
npm run build

# Run migrations
npx prisma migrate deploy

# Frontend build
cd /var/www/eduwala/frontend
npm install
npm run build

# Back to root
cd /var/www/eduwala
```

### Phase 6: Start Services

```bash
# Start with PM2
pm2 start ecosystem.config.js --env production

# Verify running
pm2 list
# Should show:
# ┌─────────────────────┬─────┬─────────┐
# │ Name                │ PID │ Status  │
# │ eduwala-backend     │ ... │ online  │
# │ eduwala-frontend    │ ... │ online  │
# └─────────────────────┴─────┴─────────┘

# Setup auto-restart on reboot
pm2 startup
pm2 save
```

### Phase 7: Configure Nginx & SSL

```bash
# Exit deploy user if still in it
exit
# You should be back as root

# Run Nginx setup
sudo bash /var/www/eduwala/scripts/setup-nginx.sh your-domain.com

# You may need to enter email for Let's Encrypt
# Let it complete (2-3 minutes)
```

### Phase 8: Verify Deployment

```bash
# Check services
pm2 list
sudo systemctl status nginx

# Test frontend
curl https://your-domain.com
# Should return HTML content

# Test backend
curl https://api.your-domain.com/health
# Should return: {"status":"ok",...}

# View logs
pm2 logs eduwala-backend
pm2 logs eduwala-frontend
```

---

## ✅ Verification Checklist

Once you've deployed, verify everything works:

- [ ] SSH connection successful
- [ ] VPS setup script completed without errors
- [ ] Repository cloned to `/var/www/eduwala`
- [ ] Backend .env configured with all variables
- [ ] Frontend .env.local configured with all variables
- [ ] Backend built: `backend/dist/main.js` exists
- [ ] Frontend built: `frontend/.next/` exists
- [ ] Database migrations completed
- [ ] PM2 shows both services as "online"
- [ ] Nginx configuration valid: `sudo nginx -t`
- [ ] SSL certificate installed: `sudo certbot certificates`
- [ ] Frontend loads at https://your-domain.com
- [ ] API responds at https://api.your-domain.com/health

---

## 📞 If Something Goes Wrong

### Quick Help Commands

```bash
# View error logs
pm2 logs eduwala-backend --lines 100
pm2 logs eduwala-frontend --lines 100
sudo tail -f /var/log/nginx/error.log

# Check if services are running
pm2 list

# Restart services
pm2 restart ecosystem.config.js

# Check ports
sudo netstat -tlnp | grep -E ':(3000|3001|80|443)'

# Test backend directly
curl http://localhost:3001/health

# Test frontend directly
curl http://localhost:3000
```

### Common Issues

**Frontend shows blank page:**
```bash
# Check API URL is correct
cat /var/www/eduwala/frontend/.env.local | grep NEXT_PUBLIC_API_URL
# Should be: https://api.your-domain.com

# Restart
pm2 restart eduwala-frontend
```

**Backend connection error:**
```bash
# Test database connection
psql "postgresql://user:pass@host:5432/db" -c "SELECT 1;"
# Should return: 1
```

**Nginx returns 502 Bad Gateway:**
```bash
# Make sure backend is running
pm2 logs eduwala-backend

# Restart both
pm2 restart ecosystem.config.js

# Check Nginx config
sudo nginx -t
```

**SSL certificate issues:**
```bash
# Check certificate
sudo certbot certificates

# Renew manually
sudo certbot renew --force-renewal

# Run Nginx setup again
sudo bash /var/www/eduwala/scripts/setup-nginx.sh your-domain.com
```

---

## 📚 Documentation References

While deploying, refer to these files as needed:

1. **VPS_DEPLOYMENT_MANUAL.md** - Detailed phase-by-phase guide (use if you need more explanation)
2. **VPS_TROUBLESHOOTING.md** - Solutions for common problems
3. **VPS_DEPLOYMENT_CHECKLIST.md** - Full pre/post deployment checklist
4. **scripts/README.md** - Script documentation

---

## ⏱️ Estimated Timeline

| Phase | Time | Task |
|-------|------|------|
| 1 | 2 min | Gather credentials |
| 2 | 1 min | SSH to VPS |
| 3 | 8 min | Run vps-deploy.sh |
| 4 | 5 min | Clone & configure |
| 5 | 10 min | Build applications |
| 6 | 2 min | Start services |
| 7 | 3 min | Setup Nginx & SSL |
| 8 | 2 min | Verification |
| **Total** | **~45 min** | **Complete deployment** |

---

## 🔐 Security Reminders

- ✅ .env files have sensitive data - never commit them
- ✅ Keep your SSH key secure
- ✅ Use strong passwords for database
- ✅ Enable firewall: `sudo ufw enable`
- ✅ Keep system updated: `sudo apt update && sudo apt upgrade`

---

## 🎉 You're Ready!

Everything is set up and documented. Here's what to do next:

1. **Gather all credentials** (database, API keys, domain)
2. **Generate secrets**: `openssl rand -base64 32` (2x)
3. **SSH to your VPS** and follow Phase 2-8 above
4. **Verify** using the checklist
5. **Monitor logs** for first few hours

Once complete, your application will be:
- ✅ Running on production
- ✅ Protected with SSL/HTTPS
- ✅ Auto-restarting on reboot
- ✅ Monitored with PM2
- ✅ Behind Nginx reverse proxy

---

**Need help?** See VPS_TROUBLESHOOTING.md for solutions to common issues.

**Happy deploying! 🚀**
