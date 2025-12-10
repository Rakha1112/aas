# 🚀 Automatic Deployment Setup

This guide explains how to set up automatic hosting/deployment for your Digital Library application.

## Option 1: Vercel (Recommended for Next.js)

Vercel is the official platform for Next.js and provides the easiest deployment experience.

### Steps:

1. **Sign up on Vercel**

   - Go to [vercel.com](https://vercel.com)
   - Click "Sign Up" and choose "Continue with GitHub"
   - Authorize Vercel to access your GitHub account

2. **Import Your Project**

   - Click "Add New..." → "Project"
   - Select your GitHub repository `Rakha1112/AAS-Hosting`
   - Vercel will auto-detect Next.js configuration

3. **Set Environment Variables**

   - In Vercel project settings → "Environment Variables"
   - Add your database credentials:
     ```
     DATABASE_URL=mysql://user:password@host:port/database_name
     NEXTAUTH_SECRET=your-secret-key-here
     NEXTAUTH_URL=https://your-domain.vercel.app
     ```

4. **Deploy**
   - Click "Deploy"
   - Vercel will automatically build and deploy your app
   - Every push to `main` branch triggers automatic redeploy

### GitHub Actions Setup (Already Created)

The workflow file `.github/workflows/deploy.yml` is now ready. You need to add secrets to GitHub:

1. Go to GitHub repository settings → "Secrets and variables" → "Actions"
2. Add these secrets:
   - `VERCEL_TOKEN` - Get from Vercel Account Settings
   - `VERCEL_ORG_ID` - Your Vercel org ID
   - `VERCEL_PROJECT_ID` - Found in Vercel project settings

## Option 2: Self-Hosted Deployment (VPS/Server)

If you have your own server, use the alternative workflow for SSH deployment.

### Prerequisites:

- Linux server with Node.js and PM2 installed
- SSH access to your server
- Database server running and accessible

### GitHub Actions Setup:

The workflow will:

1. Build the Next.js application
2. SSH into your server
3. Deploy using `pm2` (process manager)
4. Restart the application

### Steps:

1. **Generate SSH Key** (on your server):

   ```bash
   ssh-keygen -t rsa -b 4096 -f /home/ubuntu/.ssh/deploy_key -N ""
   cat /home/ubuntu/.ssh/deploy_key.pub >> ~/.ssh/authorized_keys
   ```

2. **Add GitHub Secrets**:

   - `SSH_HOST` - Your server IP/domain
   - `SSH_USER` - SSH username (e.g., ubuntu)
   - `SSH_KEY` - Private key content (from `deploy_key`)
   - `SSH_PORT` - SSH port (default 22)
   - `DEPLOY_PATH` - Path on server (e.g., `/home/ubuntu/digital-library`)

3. **Install on Server**:

   ```bash
   # SSH into your server
   ssh user@your-server

   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Install PM2 globally
   sudo npm install -g pm2

   # Create deploy directory
   mkdir -p /home/ubuntu/digital-library
   cd /home/ubuntu/digital-library
   ```

4. **Create PM2 Ecosystem File** (`ecosystem.config.js` in your repo):
   ```javascript
   module.exports = {
     apps: [
       {
         name: "digital-library",
         script: "npm start",
         instances: "max",
         exec_mode: "cluster",
         env: {
           NODE_ENV: "production",
           PORT: 3000,
         },
       },
     ],
   };
   ```

## Option 3: GitHub Pages (Static Export Only)

⚠️ **Note**: This only works if you export your Next.js app as static HTML. Not recommended for apps with API routes or dynamic content.

---

## Current Setup Status

✅ **GitHub Actions Workflow Created**: `.github/workflows/deploy.yml`

- Runs on every push to `main` branch
- Builds the application
- Runs linter and tests
- Attempts Vercel deployment

## Next Steps

1. **Choose your deployment platform** (Vercel recommended)
2. **Add required secrets to GitHub**
3. **Push to main branch** to trigger first deployment
4. **Monitor GitHub Actions** tab to see build/deploy logs

## Troubleshooting

### Build fails with "Module not found"

- Ensure all dependencies are in `package.json`
- Check Node version compatibility

### Database connection fails

- Verify environment variables are set in deployment platform
- Ensure database is accessible from deployment server

### Vercel deployment fails

- Check Vercel token validity
- Verify org ID and project ID are correct
- Review build logs in Vercel dashboard

---

**Need help?** Check:

- [Vercel Deployment Documentation](https://vercel.com/docs)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
