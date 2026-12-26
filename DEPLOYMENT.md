# Deployment Guide

This guide covers how to deploy the Diet & Health Tracker PWA to various platforms.

## Prerequisites

- GitHub account
- Node.js 18+ installed locally
- Git installed locally

## 📌 Before Deployment

1. **Update package.json metadata**
   - Change `"author"` to your name
   - Update `"homepage"` if deploying to GitHub Pages with a custom path

2. **Update manifest.webmanifest** (if needed)
   - Icons are already included in `public/icons/`
   - No changes needed for standard deployment

3. **Configure base URL** (if deploying to a subdirectory)
   - Edit `vite.config.ts` and set `base` property:
     ```typescript
     export default defineConfig({
       base: '/diet-health-tracker/', // for GitHub Pages
       // ... rest of config
     })
     ```

## 🚀 Option 1: GitHub Pages (Free, Easiest)

### Setup

1. **Create GitHub Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/diet-health-tracker.git
   git branch -M main
   git push -u origin main
   ```

2. **Enable GitHub Pages**
   - Go to repository Settings → Pages
   - Set Source to "GitHub Actions"
   - The deploy.yml workflow will handle everything

3. **Configure Base URL** (if repo is not your user page)
   - If deploying to `yourusername.github.io/diet-health-tracker/`
   - Edit `vite.config.ts`:
     ```typescript
     base: '/diet-health-tracker/'
     ```
   - Rebuild and push

### Deployment

The app automatically deploys when you push to `main`:

```bash
# Make changes locally
git add .
git commit -m "Add new feature"
git push
```

GitHub Actions will:
1. Run linter and type checks
2. Build the app
3. Deploy to GitHub Pages
4. Live at: `https://yourusername.github.io/diet-health-tracker/`

### Monitoring Deployments

- Go to Actions tab in your repository
- Click on the workflow run
- View build status and logs

---

## 🚀 Option 2: Netlify (Free, Fast)

### Setup

1. **Connect Repository**
   - Go to https://netlify.com
   - Click "New site from Git"
   - Authorize GitHub
   - Select your repository

2. **Configure Build Settings**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Leave environment variables empty (unless using optional features)

3. **Deploy**
   - Netlify auto-deploys on push to `main`
   - Automatic HTTPS certificate
   - Can set custom domain

### Custom Domain

1. Add domain in Netlify settings
2. Update your domain's DNS to point to Netlify
3. Netlify provides DNS instructions
4. Free HTTPS with Let's Encrypt

---

## 🚀 Option 3: Vercel (Free, Optimized for Vite)

### Setup

1. **Connect Repository**
   - Go to https://vercel.com
   - Import project from GitHub
   - Authorize GitHub

2. **Configure**
   - Framework: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment: Leave empty

3. **Deploy**
   - Click Deploy
   - Automatically deployed on push
   - Live at: `https://projectname.vercel.app`

### Custom Domain

1. Add domain in Vercel Project Settings
2. Update DNS records
3. Automatic HTTPS

---

## 🚀 Option 4: Self-Hosted (VPS/Server)

### Prerequisites

- Server with Node.js 18+ or static hosting
- SSH access to server
- Domain (optional)

### Method A: Static Hosting

```bash
# Build locally
npm run build

# Upload dist/ folder to your server
# Configure web server (see below)
```

### Apache Configuration

Create `.htaccess` in `dist/` folder:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# Service Worker caching
<FilesMatch "^(sw|workbox-|manifest)\.">
  Header set Cache-Control "no-cache, no-store, must-revalidate"
</FilesMatch>

# Assets with long cache
<FilesMatch "\.(js|css|woff2?)$">
  Header set Cache-Control "public, max-age=31536000"
</FilesMatch>

# GZIP compression
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml
  AddOutputFilterByType DEFLATE text/css text/javascript
  AddOutputFilterByType DEFLATE application/javascript
  AddOutputFilterByType DEFLATE application/json
</IfModule>
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/diet-tracker/dist;

    # Service Worker and manifest - no cache
    location ~ ^/(sw|workbox-|manifest)\. {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }

    # Assets - cache for 1 year
    location ~* \.(js|css|woff2?)$ {
        add_header Cache-Control "public, max-age=31536000";
    }

    # SPA routing - all requests go to index.html
    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }

    # GZIP compression
    gzip on;
    gzip_types text/plain text/css text/xml text/javascript
               application/x-javascript application/javascript application/json;
}
```

### Setup Script

```bash
#!/bin/bash
cd /var/www/diet-tracker
npm install
npm run build
# Web server configured to serve dist/ folder
systemctl restart nginx  # or apache2
```

---

## 🔐 HTTPS & Security

### For GitHub Pages & Netlify & Vercel
- ✅ HTTPS included automatically
- ✅ Certificates auto-renewed

### For Self-Hosted
1. **Install Certbot** (Let's Encrypt)
   ```bash
   apt-get install certbot python3-certbot-nginx
   ```

2. **Get Certificate**
   ```bash
   certbot certonly --nginx -d yourdomain.com
   ```

3. **Auto-Renewal**
   ```bash
   certbot renew --dry-run
   ```

---

## 📊 Performance Optimization

The app is already optimized with:
- ✅ Vite build minification
- ✅ Code splitting for lazy loading
- ✅ Tailwind CSS purging
- ✅ Service Worker caching
- ✅ GZIP compression ready

Additional optimizations:

1. **Enable Brotli** (better than GZIP)
   - Nginx: `brotli on;`
   - Apache: Module `mod_brotli`

2. **CDN** (for faster global delivery)
   - Cloudflare (free tier available)
   - Bunny CDN
   - AWS CloudFront

3. **Image Optimization**
   - Icons already optimized in `public/icons/`
   - User photos stored in IndexedDB (device storage)

---

## 🔄 Continuous Updates

### Method 1: Push to Auto-Deploy (Recommended)
```bash
# Make changes
git add .
git commit -m "Update feature"
git push

# Platform automatically rebuilds and deploys
```

### Method 2: Manual Deployment
```bash
npm run build
# Upload dist/ to server or platform
```

---

## 🧪 Pre-Deployment Testing

### Local Testing
```bash
# Build and preview production version locally
npm run build
npm run preview

# Visit http://localhost:4173
```

### Test Checklist
- [ ] App loads and renders
- [ ] User can create profile
- [ ] Can add health metrics
- [ ] Can scan food (manual barcode entry)
- [ ] Can manage pantry
- [ ] Can log exercises
- [ ] Data persists after refresh
- [ ] Works offline (after online load)
- [ ] PWA installable on mobile
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Linter passes

### Browser Testing
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile Safari (iOS)
- Chrome Mobile (Android)

---

## 🐛 Troubleshooting

### App blank/not loading
- Check browser console for errors
- Ensure base URL matches your deployment path
- Clear service worker: Dev Tools → Application → Clear Storage

### Service Worker issues
- Not offline? Make sure app loaded online first
- Stale cache? Clear browser cache or change service worker version

### Build fails
```bash
# Clear and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Deployment fails
- Check Action/Build logs
- Ensure Node.js version 18+
- Verify no secrets in code

---

## 📞 Support

- Check deployment platform docs
- Open an issue on GitHub
- Review PWA and service worker guides

---

**Happy deploying! 🚀**
