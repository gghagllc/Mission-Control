# Deployment Guide - Mission Control Dashboard

This guide provides comprehensive instructions for deploying the Mission Control Dashboard to production environments.

## 🚀 Quick Deployment (Vercel - Recommended)

Vercel provides seamless deployment for Next.js applications with automatic builds and deployments.

### Step 1: Prepare Your Repository
```bash
# Ensure all changes are committed
git add .
git commit -m "mission-control phase D: polish, testing, and production ready"
git push origin main
```

### Step 2: Connect to Vercel
1. Visit [vercel.com](https://vercel.com) and sign up/log in
2. Click "New Project" and import your GitHub repository
3. Vercel will auto-detect Next.js configuration

### Step 3: Configure Environment Variables
In your Vercel project settings, add:

```env
CONVEX_DEPLOYMENT=prod:your-production-deployment-name
NEXT_PUBLIC_CONVEX_URL=https://your-production-deployment.convex.cloud
NODE_ENV=production
```

### Step 4: Deploy
Click "Deploy" - Vercel will:
- Install dependencies
- Run the build process
- Deploy to production
- Provide you with a production URL

## 🔧 Manual Production Setup

For custom server deployments or other hosting providers.

### Prerequisites
- Node.js 20+
- PM2 or similar process manager (recommended)
- Nginx or Apache for reverse proxy (recommended)
- SSL certificate for HTTPS

### Step 1: Server Setup
```bash
# Update server
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Create application directory
sudo mkdir -p /var/www/mission-control
sudo chown -R $USER:$USER /var/www/mission-control
```

### Step 2: Deploy Application Code
```bash
# Clone repository
cd /var/www
git clone <your-repository-url> mission-control
cd mission-control

# Install production dependencies only
npm ci --omit=dev

# Build the application
npm run build
```

### Step 3: Environment Configuration
```bash
# Create production environment file
cat > .env.production << EOL
CONVEX_DEPLOYMENT=prod:your-production-deployment
NEXT_PUBLIC_CONVEX_URL=https://your-production-deployment.convex.cloud
NODE_ENV=production
PORT=3000
EOL
```

### Step 4: PM2 Process Configuration
```bash
# Create PM2 ecosystem file
cat > ecosystem.config.js << EOL
module.exports = {
  apps: [{
    name: 'mission-control',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/mission-control',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    instances: 'max',
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    error_file: '/var/log/pm2/mission-control-error.log',
    out_file: '/var/log/pm2/mission-control-out.log',
    log_file: '/var/log/pm2/mission-control.log'
  }]
}
EOL

# Start the application
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
```

### Step 5: Nginx Configuration
```bash
# Create Nginx site configuration
sudo cat > /etc/nginx/sites-available/mission-control << EOL
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;
    
    # SSL Configuration (update paths to your certificates)
    ssl_certificate /path/to/your/certificate.pem;
    ssl_certificate_key /path/to/your/private-key.pem;
    
    # Security headers
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    
    # Proxy to Next.js application
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
    
    # Cache static assets
    location /_next/static/ {
        alias /var/www/mission-control/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Cache images and assets
    location /images/ {
        alias /var/www/mission-control/public/images/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOL

# Enable the site
sudo ln -s /etc/nginx/sites-available/mission-control /etc/nginx/sites-enabled/

# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

## 🔐 SSL Certificate Setup

### Using Let's Encrypt (Free)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Verify auto-renewal
sudo certbot renew --dry-run
```

## 🗄️ Database Deployment (Convex Production)

### Step 1: Create Production Deployment
```bash
# Install Convex CLI if not already installed
npm install -g convex

# Login to Convex
npx convex login

# Create production deployment
npx convex deploy --prod
```

### Step 2: Configure Production Environment
1. Note the production deployment URL from Convex dashboard
2. Update environment variables with production endpoints
3. Test database connectivity

### Step 3: Data Migration (if needed)
```bash
# Export data from development
npx convex export --deployment dev:your-dev-deployment

# Import data to production
npx convex import --deployment prod:your-prod-deployment exported-data.json
```

## 📊 Health Monitoring & Logging

### PM2 Monitoring
```bash
# View running processes
pm2 list

# Monitor logs in real-time
pm2 logs mission-control

# View process metrics
pm2 monit

# Restart application
pm2 restart mission-control
```

### Application Health Checks
Create a health check endpoint by adding to your Next.js API routes:

```typescript
// app/api/health/route.ts
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Test database connectivity
    // Test external services
    
    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage()
    })
  } catch (error) {
    return NextResponse.json(
      { status: 'unhealthy', error: 'Service check failed' },
      { status: 500 }
    )
  }
}
```

### Log Management
```bash
# Create log directory
sudo mkdir -p /var/log/mission-control

# Setup log rotation
sudo cat > /etc/logrotate.d/mission-control << EOL
/var/log/pm2/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    copytruncate
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
EOL
```

## 🚨 Backup and Recovery

### Database Backup (Convex)
```bash
# Automated daily backup script
cat > backup-convex.sh << EOL
#!/bin/bash
DATE=\$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/mission-control"
mkdir -p \$BACKUP_DIR

# Export Convex data
npx convex export --deployment prod:your-prod-deployment \
    --output "\$BACKUP_DIR/convex-backup-\$DATE.jsonl"

# Compress backup
gzip "\$BACKUP_DIR/convex-backup-\$DATE.jsonl"

# Clean old backups (keep 30 days)
find \$BACKUP_DIR -name "convex-backup-*.jsonl.gz" -mtime +30 -delete

echo "Backup completed: convex-backup-\$DATE.jsonl.gz"
EOL

chmod +x backup-convex.sh

# Add to crontab for daily execution
echo "0 2 * * * /var/www/mission-control/backup-convex.sh" | crontab -
```

### Application Code Backup
```bash
# Git-based backup
git push origin main  # Ensure code is in version control

# File system backup
tar -czf "/var/backups/mission-control/app-backup-$(date +%Y%m%d).tar.gz" \
    /var/www/mission-control \
    --exclude=node_modules \
    --exclude=.next
```

## 🔄 Continuous Deployment

### GitHub Actions (Vercel)
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm run test || true  # Add when tests are available
      
      - name: Build application
        run: npm run build
      
      - name: Deploy to Vercel
        uses: vercel/action@v1
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

### Manual Server Deployment Script
```bash
# Create deployment script
cat > deploy.sh << EOL
#!/bin/bash
set -e

echo "Starting deployment..."

# Pull latest changes
git pull origin main

# Install dependencies
npm ci --omit=dev

# Build application
npm run build

# Restart PM2 processes
pm2 restart ecosystem.config.js

# Wait for application to start
sleep 10

# Health check
curl -f http://localhost:3000/api/health || exit 1

echo "Deployment completed successfully!"
EOL

chmod +x deploy.sh
```

## 📈 Performance Optimization

### CDN Configuration
If using a CDN (CloudFlare, AWS CloudFront, etc.):

1. **Static Assets**: Cache `/_next/static/*` for 1 year
2. **Images**: Cache `/images/*` for 1 year  
3. **API Routes**: No caching for `/api/*`
4. **Pages**: Cache for 1 hour with stale-while-revalidate

### Database Optimization
1. **Indexing**: Ensure proper indexes on frequently queried fields
2. **Connection Pooling**: Configure optimal connection limits
3. **Query Optimization**: Monitor slow queries and optimize

### Application Performance
1. **Bundle Analysis**: Regularly analyze bundle size
2. **Lazy Loading**: Implement for non-critical components
3. **Image Optimization**: Use Next.js Image component
4. **Caching**: Implement strategic caching layers

## 🔍 Troubleshooting

### Common Deployment Issues

**Build Failures**
```bash
# Clear Next.js cache
rm -rf .next

# Clear node modules
rm -rf node_modules package-lock.json
npm install

# Check TypeScript
npx tsc --noEmit
```

**Environment Variable Issues**
```bash
# Verify environment variables
printenv | grep CONVEX
printenv | grep NEXT_PUBLIC

# Test environment loading
node -e "console.log(process.env.NEXT_PUBLIC_CONVEX_URL)"
```

**SSL Certificate Issues**
```bash
# Check certificate validity
openssl x509 -in /path/to/cert.pem -text -noout

# Verify certificate chain
openssl verify -CAfile /path/to/ca.pem /path/to/cert.pem

# Test SSL configuration
openssl s_client -connect your-domain.com:443
```

### Monitoring Commands
```bash
# System resources
htop
df -h
free -h

# Application logs
pm2 logs mission-control --lines 100

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Database connectivity
npx convex dashboard --deployment prod:your-prod-deployment
```

## ✅ Post-Deployment Checklist

### Functionality Testing
- [ ] All pages load correctly
- [ ] Database connectivity works
- [ ] Forms submit successfully
- [ ] Search functionality works
- [ ] Charts and visualizations display
- [ ] Mobile responsiveness
- [ ] SSL certificate valid
- [ ] Health check endpoint responds

### Performance Testing
- [ ] Page load times < 2 seconds
- [ ] API response times < 500ms
- [ ] Database queries optimized
- [ ] Static assets cached properly
- [ ] Gzip compression enabled

### Security Testing
- [ ] HTTPS enforced
- [ ] Security headers present
- [ ] No sensitive data in client-side code
- [ ] Environment variables secured
- [ ] Database access restricted

### Monitoring Setup
- [ ] Health checks configured
- [ ] Log monitoring active
- [ ] Error tracking enabled
- [ ] Backup schedules verified
- [ ] Alerts configured

---

🎉 **Congratulations!** Your Mission Control Dashboard is now deployed and ready for production use.

For ongoing maintenance and updates, refer to the main README.md and monitor your application health regularly.