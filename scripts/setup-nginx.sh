#!/bin/bash

###############################################################################
# Nginx Configuration Script for EduWala
# Sets up reverse proxy and SSL with Let's Encrypt
# Usage: bash setup-nginx.sh your-domain.com
###############################################################################

if [ -z "$1" ]; then
    echo "Usage: bash setup-nginx.sh your-domain.com"
    exit 1
fi

DOMAIN="$1"
API_DOMAIN="api.$DOMAIN"
NGINX_CONFIG="/etc/nginx/sites-available/eduwala"
BACKEND_PORT="3001"
FRONTEND_PORT="3000"

echo "Setting up Nginx for domain: $DOMAIN"
echo "API Domain: $API_DOMAIN"

# Create Nginx configuration
sudo tee "$NGINX_CONFIG" > /dev/null <<EOF
# HTTP to HTTPS redirect
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN $API_DOMAIN www.$DOMAIN;
    return 301 https://\$server_name\$request_uri;
}

# Frontend Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name $DOMAIN www.$DOMAIN;

    # SSL Certificates (will be updated by certbot)
    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Logging
    access_log /var/log/nginx/eduwala-frontend-access.log;
    error_log /var/log/nginx/eduwala-frontend-error.log;

    # Frontend (Next.js)
    location / {
        proxy_pass http://localhost:$FRONTEND_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}

# Backend API Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name $API_DOMAIN;

    # SSL Certificates
    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;

    # Logging
    access_log /var/log/nginx/eduwala-backend-access.log;
    error_log /var/log/nginx/eduwala-backend-error.log;

    # Increase body size limit for file uploads
    client_max_body_size 50M;

    # Backend API (NestJS)
    location / {
        proxy_pass http://localhost:$BACKEND_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
EOF

echo "✓ Nginx configuration created"

# Enable the site
if [ ! -L /etc/nginx/sites-enabled/eduwala ]; then
    sudo ln -s "$NGINX_CONFIG" /etc/nginx/sites-enabled/eduwala
    echo "✓ Site enabled"
fi

# Test Nginx configuration
sudo nginx -t
if [ $? -eq 0 ]; then
    echo "✓ Nginx configuration valid"
else
    echo "✗ Nginx configuration has errors"
    exit 1
fi

# Restart Nginx
sudo systemctl restart nginx
echo "✓ Nginx restarted"

# Setup SSL Certificate
echo ""
echo "Setting up SSL certificate with Let's Encrypt..."
sudo certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" -d "$API_DOMAIN" --agree-tos --non-interactive --expand
if [ $? -eq 0 ]; then
    echo "✓ SSL certificate installed"
    echo ""
    echo "✓ SSL will auto-renew via certbot"
else
    echo "⚠ SSL setup needs email - run manually:"
    echo "sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN -d $API_DOMAIN"
fi

echo ""
echo "✓ Nginx setup complete!"
echo ""
echo "Your application is now accessible at:"
echo "  Frontend: https://$DOMAIN"
echo "  API: https://$API_DOMAIN"
