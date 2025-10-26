# Deployment Guide

This guide covers various deployment options for the Smart Network Monitoring Dashboard.

## 🚀 Quick Deployments

### Netlify (Recommended)

1. **Automatic Deployment**:
   - Fork this repository
   - Connect to Netlify: https://app.netlify.com/start
   - Choose your forked repository
   - Build settings:
     - Build command: `npm run build:prod`
     - Publish directory: `dist`
   - Deploy!

2. **Manual Deployment**:
   ```bash
   npm run build:prod
   npx netlify-cli deploy --prod --dir=dist
   ```

### Vercel

1. **Automatic Deployment**:
   - Install Vercel CLI: `npm i -g vercel`
   - Run: `vercel`
   - Follow the prompts

2. **GitHub Integration**:
   - Connect repository to Vercel
   - Automatic deployments on push to main

### Railway

1. **One-click Deploy**:
   - Visit: https://railway.app/new
   - Select "Deploy from GitHub repo"
   - Choose this repository

## 🐳 Docker Deployment

### Local Docker Build

```bash
# Build the image
docker build -t smart-network-dashboard .

# Run the container
docker run -p 80:80 smart-network-dashboard
```

### Docker Compose

```yaml
version: '3.8'
services:
  dashboard:
    build: .
    ports:
      - "80:80"
    environment:
      - NODE_ENV=production
```

## ☁️ Cloud Platforms

### AWS S3 + CloudFront

1. **Build the project**:
   ```bash
   npm run build:prod
   ```

2. **Upload to S3**:
   ```bash
   aws s3 sync dist/ s3://your-bucket-name --delete
   ```

3. **Setup CloudFront** for CDN and HTTPS

### Digital Ocean

1. **Create a Droplet**
2. **Install Node.js and Nginx**
3. **Deploy using PM2**:
   ```bash
   npm install -g pm2
   pm2 start ecosystem.config.js
   ```

## 🔧 Environment Variables

Set these environment variables in your hosting platform:

```env
VITE_ENVIRONMENT=production
VITE_API_BASE_URL=https://your-api.com
VITE_WEBSOCKET_URL=wss://your-ws.com
VITE_ENABLE_MOCK_DATA=false
```

## 📊 Performance Optimization

### Build Analysis

```bash
npm run analyze
```

### Bundle Size Optimization

- Code splitting is already configured
- Tree shaking removes unused code
- Terser minifies the output
- Gzip compression in production

## 🔒 Security

### Content Security Policy

Add these headers in your hosting platform:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
```

### HTTPS

All major platforms provide free SSL certificates:
- Netlify: Automatic HTTPS
- Vercel: Automatic HTTPS  
- Railway: Automatic HTTPS

## 📈 Monitoring

### Error Tracking

Configure Sentry:
```env
VITE_SENTRY_DSN=your_sentry_dsn
```

### Analytics

Configure Google Analytics:
```env
VITE_GA_TRACKING_ID=your_ga_id
```

## 🆘 Troubleshooting

### Build Issues

1. **Clear cache**: `npm run clean`
2. **Reinstall dependencies**: `rm -rf node_modules package-lock.json && npm install`
3. **Check Node version**: Requires Node.js 16+

### Runtime Issues

1. **Check environment variables**
2. **Verify API endpoints**
3. **Check browser console for errors**

### Performance Issues

1. **Enable gzip compression**
2. **Use CDN for static assets**
3. **Enable browser caching**

## 📞 Support

- 📧 Email: support@yourcompany.com
- 💬 Discord: [Join our community](https://discord.gg/your-server)
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/smart-network-monitoring-dashboard/issues)