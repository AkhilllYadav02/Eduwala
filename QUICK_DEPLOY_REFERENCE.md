# 🎯 Quick Reference: Production Deployment Commands

## 🔑 Key Environment Secrets to Generate

```bash
# Generate JWT Secret (run this command)
openssl rand -base64 32

# Generate NextAuth Secret
openssl rand -base64 32

# Generate encryption key
openssl rand -hex 32
```

---

## 📦 Files Ready for VPS Transfer

| File | Location | Purpose |
|------|----------|---------|
| Compiled Backend | `backend/dist/main.js` | Production backend executable |
| Built Frontend | `frontend/.next/` | Production frontend build |
| PM2 Config | `ecosystem.config.js` | Process manager configuration |
| Backend Env Template | `backend/.env.production` | Environment template |
| Frontend Env Template | `frontend/.env.production` | Environment template |
| Deployment Guide | `DEPLOYMENT_GUIDE.md` | Complete setup guide |
| Setup Summary | `DEPLOYMENT_SETUP_SUMMARY.md` | Quick reference |

---

## 🚀 VPS Deployment in 10 Minutes

### 1. SSH & Navigate
```bash
ssh deploy@your-vps-domain.com
cd /var/www/eduwala
git clone https://github.com/AkhilllYadav02/EduWala.git .
```

### 2. Configure Environment
```bash
# Backend
cp backend/.env.production backend/.env
nano backend/.env                    # Update all values

# Frontend
cp frontend/.env.production frontend/.env.local
nano frontend/.env.local             # Update all values
```

### 3. Build & Migrate
```bash
# Backend
cd backend && npm install && npm run build
npx prisma migrate deploy
npx prisma generate
cd ..

# Frontend
cd frontend && npm install && npm run build
cd ..
```

### 4. Start Services
```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 logs
```

### 5. Nginx Setup (Optional, but Recommended)
```bash
nano /etc/nginx/sites-available/eduwala
# Copy config from DEPLOYMENT_GUIDE.md
sudo ln -s /etc/nginx/sites-available/eduwala /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## ✅ Essential Environment Variables Required

### Backend `.env` (Minimum Required)
```
DATABASE_URL=postgresql://user:pass@host:5432/eduwala_prod
JWT_SECRET=<from openssl rand -base64 32>
FRONTEND_URL=https://yourdomain.com
OPENROUTER_API_KEY=sk-or-v1-xxx
```

### Frontend `.env.local` (Minimum Required)
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=<from openssl rand -base64 32>
```

---

## 📊 PM2 Commands You'll Need

```bash
# Start services
pm2 start ecosystem.config.js --env production

# Stop services
pm2 stop ecosystem.config.js

# Restart services
pm2 restart ecosystem.config.js

# View logs
pm2 logs eduwala-backend
pm2 logs eduwala-frontend

# List processes
pm2 list

# Monitor resources
pm2 monit

# Save to resurrect on reboot
pm2 save
pm2 startup
```

---

## 🔄 Update & Redeploy Existing Installation

```bash
cd /var/www/eduwala

# Pull latest code
git pull origin main

# Rebuild both apps
cd backend && npm run build && cd ..
cd frontend && npm run build && cd ..

# Restart services
pm2 restart ecosystem.config.js

# Verify
pm2 logs
```

---

## 🆘 Common Issues & Fixes

### Frontend shows blank page
```bash
# Check API URL configuration
cat frontend/.env.local | grep NEXT_PUBLIC_API_URL

# Restart frontend
pm2 restart eduwala-frontend

# Check logs
pm2 logs eduwala-frontend
```

### Backend connection error
```bash
# Test database connection
psql $DATABASE_URL -c "SELECT 1;"

# Check environment
cat backend/.env | grep DATABASE_URL

# Restart backend
pm2 restart eduwala-backend

# Check logs
pm2 logs eduwala-backend
```

### Port already in use
```bash
# Find process using port 3000
sudo lsof -i :3000

# Find process using port 3001
sudo lsof -i :3001

# Kill process
kill -9 <PID>
```

### Database migration failed
```bash
# Check migrations status
cd backend
npx prisma migrate status

# Reset (⚠️ WARNING: Data loss!)
npx prisma migrate reset --force

# Deploy migrations
npx prisma migrate deploy
```

---

## 📈 Monitoring & Health Checks

```bash
# Get process information
pm2 info eduwala-backend
pm2 info eduwala-frontend

# Real-time monitoring
pm2 monit

# View last lines of logs
pm2 logs eduwala-backend --lines 50
pm2 logs eduwala-frontend --lines 50

# Follow logs in real-time
pm2 logs eduwala-backend --follow
```

---

## 🔐 Security Checklist

- [ ] Change default SSH port
- [ ] Setup firewall (UFW): `sudo ufw allow 22,80,443/tcp`
- [ ] Use SSH keys (disable password login)
- [ ] Setup fail2ban for brute force protection
- [ ] Keep .env files secure (0600 permissions)
- [ ] Use strong JWT_SECRET (min 32 chars)
- [ ] Enable SSL/TLS with Let's Encrypt
- [ ] Regular backups of database
- [ ] Setup log rotation

```bash
# Secure .env files
chmod 600 backend/.env frontend/.env.local

# Backup database regularly
pg_dump $DATABASE_URL > backup.sql

# Restore database
psql $DATABASE_URL < backup.sql
```

---

## 📞 Support Resources

- **Logs**: `pm2 logs eduwala-backend` & `pm2 logs eduwala-frontend`
- **PM2 Documentation**: https://pm2.keymetrics.io/
- **Prisma Documentation**: https://www.prisma.io/docs/
- **Next.js Documentation**: https://nextjs.org/docs
- **NestJS Documentation**: https://docs.nestjs.com

---

**Last Updated**: March 30, 2026  
**Project**: EduWala  
**Status**: 🚀 Ready for Production Deployment
