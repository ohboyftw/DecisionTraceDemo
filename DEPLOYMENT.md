# CXG Decision Trace - Digital Ocean Deployment Guide

This guide covers three deployment options on Digital Ocean, from easiest to most customizable.

---

## Option 1: App Platform (Recommended - Easiest)

Digital Ocean App Platform is a PaaS that automatically builds and deploys your app.

### Step 1: Push to GitHub

```bash
# Initialize git repo
cd cxg-deploy
git init
git add .
git commit -m "Initial commit - CXG Decision Trace"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/cxg-decision-trace.git
git branch -M main
git push -u origin main
```

### Step 2: Create App on Digital Ocean

1. Go to [Digital Ocean App Platform](https://cloud.digitalocean.com/apps)
2. Click **Create App**
3. Select **GitHub** as source
4. Authorize Digital Ocean to access your repo
5. Select your `cxg-decision-trace` repository
6. Branch: `main`

### Step 3: Configure Build Settings

Digital Ocean should auto-detect it's a Node.js app. Verify these settings:

| Setting | Value |
|---------|-------|
| **Type** | Static Site |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

### Step 4: Select Plan & Deploy

- **Starter Plan**: $0/month (for static sites)
- Click **Create Resources**
- Wait 2-3 minutes for build and deploy

### Step 5: Access Your App

Your app will be available at: `https://your-app-xxxxx.ondigitalocean.app`

You can add a custom domain in the app settings.

---

## Option 2: Droplet with Docker (More Control)

### Step 1: Create a Droplet

1. Go to [Droplets](https://cloud.digitalocean.com/droplets)
2. Click **Create Droplet**
3. Choose:
   - **Image**: Ubuntu 24.04 LTS
   - **Plan**: Basic $6/month (1GB RAM)
   - **Region**: Closest to your users
   - **Authentication**: SSH Key (recommended)

### Step 2: Create Dockerfile

This is already included in the project:

```dockerfile
# Build stage
FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Step 3: SSH into Droplet and Deploy

```bash
# SSH into your droplet
ssh root@YOUR_DROPLET_IP

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Clone your repo
git clone https://github.com/YOUR_USERNAME/cxg-decision-trace.git
cd cxg-decision-trace

# Build and run
docker build -t cxg-decision-trace .
docker run -d -p 80:80 --name cxg-app cxg-decision-trace
```

### Step 4: Access Your App

Visit `http://YOUR_DROPLET_IP` in your browser.

---

## Option 3: Droplet with PM2 (Node.js Direct)

### Step 1: Create Droplet (same as Option 2)

### Step 2: SSH and Setup

```bash
ssh root@YOUR_DROPLET_IP

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt-get install -y nodejs

# Install PM2 and serve
npm install -g pm2 serve

# Clone and build
git clone https://github.com/YOUR_USERNAME/cxg-decision-trace.git
cd cxg-decision-trace
npm install
npm run build

# Start with PM2
pm2 start "serve -s dist -l 80" --name cxg-app
pm2 save
pm2 startup
```

---

## Adding a Custom Domain

### For App Platform:
1. Go to your app's **Settings** → **Domains**
2. Click **Add Domain**
3. Enter your domain name
4. Add the CNAME record to your DNS provider

### For Droplet:
1. Point your domain's A record to your Droplet IP
2. Install Certbot for free SSL:

```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com
```

---

## Environment Variables (If Needed Later)

### App Platform:
Settings → App-Level Environment Variables

### Droplet:
Create `.env` file or use:
```bash
export VITE_API_URL=https://your-api.com
```

---

## Updating Your App

### App Platform:
Just push to GitHub - it auto-deploys!

```bash
git add .
git commit -m "Update"
git push
```

### Droplet:
```bash
cd cxg-decision-trace
git pull
npm run build
# If using Docker:
docker build -t cxg-decision-trace .
docker stop cxg-app && docker rm cxg-app
docker run -d -p 80:80 --name cxg-app cxg-decision-trace

# If using PM2:
pm2 restart cxg-app
```

---

## Cost Summary

| Option | Monthly Cost | Features |
|--------|-------------|----------|
| App Platform (Static) | **$0** | Auto-deploy, SSL, CDN |
| App Platform (Basic) | $5 | + Custom domains |
| Droplet (Basic) | $6 | Full server control |
| Droplet (2GB) | $12 | More resources |

---

## Troubleshooting

### Build fails on App Platform:
- Check the build logs in the Activity tab
- Ensure all dependencies are in package.json
- Verify Node version compatibility

### Droplet can't be accessed:
- Check firewall: `ufw allow 80` and `ufw allow 443`
- Verify service is running: `docker ps` or `pm2 list`

### Blank page after deploy:
- Check browser console for errors
- Ensure `dist` folder was built correctly
- Verify the output directory setting matches

---

## Quick Start Commands

```bash
# Local development
npm install
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

Your app will be running at `http://localhost:3000`
