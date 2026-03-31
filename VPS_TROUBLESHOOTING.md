# VPS Deployment - Quick Troubleshooting Guide

## Common Issues & Solutions

### 🔴 Services Not Starting

#### Symptom: `pm2 start` hangs or fails
```bash
pm2 list  # Shows "stopped" or "errored"
pm2 logs eduwala-backend  # Check error messages
```

**Solution:**
```bash
# 1. Clear PM2 processes
pm2 kill

# 2. Check environment variables
cat /var/www/eduwala/backend/.env | head -20

# 3. Test backend start manually
cd /var/www/eduwala/backend
npm run build  # Rebuild if needed
node dist/main.js

# 4. If manual start works, restart with PM2
pm2 start ecosystem.config.js --env production
```

---

### 🔴 Frontend Shows Blank Page

#### Symptom: White screen, no content, browser console shows 404
```
GET https://api.your-domain.com/ 404 (Not Found)
```

**Diagnosis:**
```bash
# Check API URL configuration
cat /var/www/eduwala/frontend/.env.local | grep NEXT_PUBLIC_API_URL

# Check if backend is actually running
curl https://api.your-domain.com/health
curl http://localhost:3001/health  # Direct check
```

**Solution:**
```bash
# 1. Verify API URL is correct
nano /var/www/eduwala/frontend/.env.local

# 2. Check that NEXT_PUBLIC_API_URL points to correct backend
# Should be: https://api.your-domain.com (with https)

# 3. Rebuild frontend
cd /var/www/eduwala/frontend
npm run build

# 4. Restart frontend
pm2 restart eduwala-frontend

# 5. Clear browser cache (Ctrl+Shift+R)
```

---

### 🔴 Database Connection Failed

#### Symptom: 
```
Error: connect ECONNREFUSED or timeout
getaddrinfo ENOTFOUND database.example.com
```

**Diagnosis:**
```bash
# Check DATABASE_URL
cat /var/www/eduwala/backend/.env | grep DATABASE_URL

# Test connection
psql "postgresql://user:pass@host:5432/dbname" -c "SELECT 1;"

# Check if you can ping the host
ping database.example.com

# Check if port 5432 is reachable
nc -zv database.example.com 5432
```

**Solution:**
```bash
# 1. Verify DATABASE_URL format
# Correct: postgresql://user:password@db.example.com:5432/eduwala_prod
# Wrong: postgresql://user:password@db.example.com/eduwala_prod (missing port)

# 2. Update .env file
nano /var/www/eduwala/backend/.env
# Fix DATABASE_URL

# 3. Test connection again
psql "$DATABASE_URL" -c "SELECT 1;"

# 4. Restart backend
pm2 restart eduwala-backend

# 5. View logs
pm2 logs eduwala-backend --lines 100
```

---

### 🔴 Port Already in Use

#### Symptom: 
```
Error: listen EADDRINUSE: address already in use :::3001
```

**Diagnosis:**
```bash
# Find what's using port 3001
sudo lsof -i :3001

# Output might show:
# pm2        12345  deploy  15u  IPv6 xxxxxxx  0t0 TCP *:3001 (LISTEN)
```

**Solution:**
```bash
# 1. Kill the process using the port
sudo kill -9 12345  # Replace with actual PID

# 2. Or use fuser to kill by port
sudo fuser -k 3001/tcp
sudo fuser -k 3000/tcp
sudo fuser -k 80/tcp

# 3. Restart services
pm2 start ecosystem.config.js --env production

# 4. Verify ports are free
sudo netstat -tlnp | grep -E ':(3000|3001|80|443)'
```

---

### 🔴 SSL Certificate Issues

#### Symptom: Browser shows "Not Secure" or certificate error

**Diagnosis:**
```bash
# Check certificate
sudo certbot certificates

# Check certificate details
echo | openssl s_client -servername api.your-domain.com -connect api.your-domain.com:443 2>/dev/null | openssl x509 -noout -dates

# Check if Let's Encrypt auto-renewal is running
sudo systemctl status certbot.timer
sudo systemctl list-timers --all | grep certbot
```

**Solution:**
```bash
# 1. Renew certificate manually
sudo certbot renew --force-renewal

# 2. Or run the setup script again
cd /var/www/eduwala
sudo bash scripts/setup-nginx.sh your-domain.com

# 3. Verify certificate was installed
sudo certbot certificates

# 4. Test renewal (dry run)
sudo certbot renew --dry-run

# 5. Make sure timer is running
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

### 🔴 Nginx Not Reverse Proxying

#### Symptom: 
```
502 Bad Gateway
upstream connect error or disconnect/reset before headers
```

**Diagnosis:**
```bash
# Check Nginx configuration
sudo nginx -t

# Check if services are actually running
pm2 list

# Check if ports are listening
sudo netstat -tlnp | grep -E ':(3000|3001)'

# Check Nginx error log
sudo tail -f /var/log/nginx/error.log
```

**Solution:**
```bash
# 1. Verify services are running
pm2 restart ecosystem.config.js

# 2. Test direct connection to backend
curl http://localhost:3001/health

# 3. Test Nginx config
sudo nginx -t
# Should output: nginx: the configuration file /etc/nginx/nginx.conf syntax is ok

# 4. If config invalid, check Nginx file
cat /etc/nginx/sites-available/eduwala | head -50

# 5. If still broken, re-run setup
sudo bash scripts/setup-nginx.sh your-domain.com

# 6. Restart Nginx
sudo systemctl restart nginx

# 7. Test again
curl https://api.your-domain.com/health
```

---

### 🔴 High CPU/Memory Usage

#### Symptom: Application slow, freezes, or crashes

**Diagnosis:**
```bash
# Real-time monitoring
pm2 monit

# Check process memory usage
ps aux | grep node

# Check system resources
free -h
df -h
top -b -n 1

# Check PM2 details
pm2 info eduwala-backend
pm2 info eduwala-frontend
```

**Solution:**
```bash
# 1. Increase instance count for backend (if CPU-bound)
nano /var/www/eduwala/ecosystem.config.js
# Change: instances: 'max'

# 2. Rebuild and restart
cd /var/www/eduwala/backend && npm run build && cd ..
pm2 restart ecosystem.config.js

# 3. Check for memory leaks in logs
pm2 logs eduwala-backend --lines 1000 | grep -i "memory\|leak"

# 4. If memory issue, restart process weekly
# Add to crontab:
# 0 3 * * 0 pm2 restart ecosystem.config.js  # Every Sunday at 3 AM

# 5. Check frontend build size
cd /var/www/eduwala/frontend && npm run build
ls -lh .next/

# 6. If needed, optimize Next.js build
nano /var/www/eduwala/frontend/next.config.mjs
# Add compression, static optimization, etc.
```

---

### 🔴 Database Migrations Failed

#### Symptom:
```
Error: Migration is locked
or
Migration pending but locked
```

**Diagnosis:**
```bash
# Check migration status
cd /var/www/eduwala/backend
npx prisma migrate status

# View pending migrations
ls -la prisma/migrations/

# Check Prisma schema
cat prisma/schema.prisma | head -20
```

**Solution:**
```bash
# 1. Resolve migration lock
npx prisma migrate resolve --rolled-back <migration-name>

# 2. Or reset entire database (⚠️ DATA LOSS!)
npx prisma migrate reset --force

# 3. Re-run migrations
npx prisma migrate deploy

# 4. Verify database
npx prisma db execute --stdin < <(echo "SELECT COUNT(*) FROM \"User\";")

# 5. Restart backend
cd /var/www/eduwala
pm2 restart eduwala-backend
```

---

### 🔴 Domain/DNS Issues

#### Symptom: 
```
ERR_NAME_NOT_RESOLVED
Could not resolve the host name
```

**Diagnosis:**
```bash
# Check DNS resolution
nslookup your-domain.com
dig your-domain.com

# Check if domain points to VPS IP
nslookup your-domain.com
# Should show: Address: xxx.xxx.xxx.xxx (your VPS IP)

# Check DNS propagation
host your-domain.com
host api.your-domain.com
host www.your-domain.com
```

**Solution:**
```bash
# 1. Update DNS records at your domain registrar
# A record: your-domain.com → VPS_IP
# A record: www.your-domain.com → VPS_IP
# A record: api.your-domain.com → VPS_IP

# 2. Wait for DNS propagation (up to 48 hours)
# Check status: https://www.whatsmydns.net/

# 3. Test local DNS cache clear
# Windows: ipconfig /flushdns
# Mac: sudo dscacheutil -flushcache
# Linux: sudo systemctl restart systemd-resolved

# 4. Once propagated, test again
nslookup your-domain.com
curl https://your-domain.com
```

---

## Emergency Procedures

### Quick Restart Everything
```bash
# Complete restart procedure
pm2 kill
sleep 2
pm2 start ecosystem.config.js --env production
pm2 logs
```

### Reset to Last Known Good State
```bash
# Stop services
pm2 stop ecosystem.config.js

# Go back to last stable commit
cd /var/www/eduwala
git log --oneline -5
git checkout <stable-commit-hash>

# Rebuild
cd backend && npm run build && cd ..
cd frontend && npm run build && cd ..

# Restart
pm2 restart ecosystem.config.js
```

### Complete Clean Deployment
```bash
# Stop everything
pm2 kill
sudo systemctl stop nginx

# Backup current state
tar -czf /backups/eduwala-backup-$(date +%s).tar.gz /var/www/eduwala

# Clean rebuild
cd /var/www/eduwala
git pull origin main
git clean -fd
rm -rf backend/dist backend/node_modules
rm -rf frontend/.next frontend/node_modules

# Fresh install and build
cd backend && npm install && npm run build && cd ..
cd frontend && npm install && npm run build && cd ..

# Restart services
pm2 start ecosystem.config.js --env production
sudo systemctl start nginx

# Verify
pm2 logs
sudo systemctl status nginx
```

---

## Health Check Script

```bash
#!/bin/bash
# Save as: /home/deploy/health-check.sh
# Run with: bash /home/deploy/health-check.sh

echo "=== EduWala Health Check ==="
echo ""

# Check PM2
echo "🔍 PM2 Status:"
pm2 list

echo ""
echo "🔍 Backend Health:"
curl -s http://localhost:3001/health || echo "❌ Backend not responding"

echo ""
echo "🔍 Frontend Health:"
curl -s http://localhost:3000 | head -c 100 && echo "..." || echo "❌ Frontend not responding"

echo ""
echo "🔍 Database Connection:"
psql "$DATABASE_URL" -c "SELECT 1;" > /dev/null 2>&1 && echo "✓ Database OK" || echo "❌ Database connection failed"

echo ""
echo "🔍 Nginx Status:"
sudo systemctl status nginx | grep active

echo ""
echo "🔍 Disk Usage:"
df -h | tail -1

echo ""
echo "🔍 Memory Usage:"
free -h | grep Mem

echo ""
echo "=== Health Check Complete ==="
```

---

## Getting Help

### Check Logs First
```bash
# Application logs
pm2 logs eduwala-backend --lines 200
pm2 logs eduwala-frontend --lines 200

# System logs
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log
```

### Common Debugging Commands
```bash
# Process status
pm2 list
pm2 info eduwala-backend

# Port checking
sudo netstat -tlnp
sudo lsof -i :3001

# Network testing
curl -v https://api.your-domain.com/health
nslookup your-domain.com

# System info
uname -a
df -h
free -h
top -b -n 1
```

### Where to Look
1. **PM2 Logs** - Application errors/info
2. **Nginx Logs** - Reverse proxy/SSL issues
3. **.env Files** - Configuration problems
4. **System Resources** - Performance issues
5. **DNS/Domain** - Connectivity issues

---

**Updated**: March 30, 2026
