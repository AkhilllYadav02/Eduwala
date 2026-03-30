# 🚀 EduWala Production Deployment Guide

## Pre-Deployment Checklist

### ✅ Local Verification
- [x] Backend built successfully (`dist/` folder exists)
- [x] Frontend built successfully (`.next/` folder exists)
- [x] No TypeScript errors
- [x] All dependencies installed

### 📋 Your To-Do List (Before Deployment)

#### 1️⃣ Environment Configuration

**Backend** - Copy to your VPS:
```bash
# File: backend/.env
DATABASE_URL="postgresql://user:password@db.example.com:5432/eduwala_prod"
JWT_SECRET="$(openssl rand -base64 32)"
OPENROUTER_API_KEY="sk-or-v1-your-key"
RAZORPAY_KEY_ID="rzp_live_your_key"
RAZORPAY_KEY_SECRET="your-secret"
EMAIL_PASS="your-email-password"
FRONTEND_URL="https://eduwala.com"
```

**Frontend** - Copy to your VPS:
```bash
# File: frontend/.env.local
NEXT_PUBLIC_API_URL="https://api.eduwala.com"
NEXTAUTH_URL="https://eduwala.com"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
GOOGLE_CLIENT_ID="your-production-id"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

#### 2️⃣ VPS Setup (Ubuntu/Debian)

```bash
# Install Node.js & npm (if not installed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Create application user
sudo useradd -m deploy

# Create directory structure
sudo mkdir -p /var/www/eduwala
sudo mkdir -p /var/log/eduwala
sudo chown -R deploy:deploy /var/www/eduwala
sudo chown -R deploy:deploy /var/log/eduwala

# Create log rotation
sudo nano /etc/logrotate.d/eduwala
# Add:
# /var/log/eduwala/*.log {
#     daily
#     rotate 10
#     delaycompress
#     notifempty
#     create 0640 deploy deploy
# }
```

#### 3️⃣ Deploy Application

```bash
# SSH to your VPS
ssh deploy@your-server.com

# Navigate to application directory
cd /var/www/eduwala

# Clone or pull latest code
git clone https://github.com/AkhilllYadav02/EduWala.git . --branch main

# Copy environment files
cp backend/.env.production backend/.env
cp frontend/.env.production frontend/.env.local

# Setup backend
cd backend
npm install
npm run build

# Setup database
npx prisma migrate deploy
npx prisma generate

# Go to frontend
cd ../frontend
npm install
npm run build
```

#### 4️⃣ Start with PM2

```bash
# From project root
pm2 start ecosystem.config.js --env production

# Verify apps are running
pm2 list
pm2 logs

# Setup PM2 startup (auto-start on reboot)
pm2 startup
pm2 save
```

#### 5️⃣ Nginx Reverse Proxy Setup (Optional but Recommended)

```nginx
# /etc/nginx/sites-available/eduwala
upstream backend {
    server 127.0.0.1:3001;
}

upstream frontend {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    server_name api.eduwala.com;
    
    location / {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name eduwala.com www.eduwala.com;
    
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable & restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/eduwala /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 6️⃣ SSL Certificate (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d eduwala.com -d www.eduwala.com -d api.eduwala.com
```

---

## ✅ Post-Deployment Verification

```bash
# Check PM2 status
pm2 list
pm2 logs eduwala-backend
pm2 logs eduwala-frontend

# Test API
curl https://api.eduwala.com/health

# Test Frontend
curl https://eduwala.com

# Monitor resources
pm2 monit
```

---

## 🔄 Deployment Commands

### Update & Redeploy
```bash
cd /var/www/eduwala
git pull origin main

# Backend
cd backend && npm run build && cd ..

# Frontend
cd frontend && npm run build && cd ..

# Restart apps
pm2 restart eduwala-backend eduwala-frontend
```

### View Logs
```bash
pm2 logs eduwala-backend --lines 100
pm2 logs eduwala-frontend --lines 100
tail -f /var/log/eduwala/backend-error.log
```

### Rollback on Error
```bash
pm2 stop ecosystem.config.js
git reset --hard HEAD~1
npm run build
pm2 start ecosystem.config.js --env production
```

---

## 🆘 Troubleshooting

### Backend not starting
```bash
pm2 logs eduwala-backend
# Check: DATABASE_URL, PORT, JWT_SECRET in .env
```

### Frontend blank page
```bash
pm2 logs eduwala-frontend
# Check: NEXT_PUBLIC_API_URL points to correct backend
```

### Database connection failed
```bash
# Test database connection
psql $DATABASE_URL -c "SELECT 1"
```

### Port already in use
```bash
sudo lsof -i :3000
sudo lsof -i :3001
# Kill process: kill -9 <PID>
```

---

## 📊 Configuration Files Generated

- ✅ `frontend/.env.production` - Frontend environment template
- ✅ `backend/.env.production` - Backend environment template
- ✅ `ecosystem.config.js` - PM2 configuration updated
- ✅ `scripts/setup-production-db.sh` - Database setup script
- ✅ This deployment guide: `DEPLOYMENT_GUIDE.md`

---

**Questions?** Check logs with `pm2 logs` or review error.log files.
