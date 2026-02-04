# GrievAI Deployment Guide

Complete step-by-step guide for deploying GrievAI to Vercel with PostgreSQL.

## Prerequisites

✅ GitHub account  
✅ Vercel account (free tier works)  
✅ PostgreSQL database (Vercel Postgres, Railway, or external)

## Part 1: Database Setup

### Option A: Vercel Postgres (Recommended)

1. **Go to Vercel Dashboard** → Select your project (or create new)
2. **Navigate to Storage tab** → Click "Create Database"
3. **Select Postgres** → Choose region close to your users
4. **Copy connection string** from the `.env.local` tab
5. **Save for later**: You'll need this as `DATABASE_URL`

### Option B: External PostgreSQL

If using Railway, Supabase, or other provider:

1. Create a PostgreSQL database
2. Get connection string in format:
   ```
   postgresql://username:password@host:5432/database?schema=public
   ```
3. Ensure database is publicly accessible (for Vercel to connect)

## Part 2: Project Setup

### 1. Push Code to GitHub

```bash
cd GrievAI
git init
git add .
git commit -m "Initial commit: GrievAI governance system"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/GrievAI.git
git push -u origin main
```

### 2. Import to Vercel

**Via Vercel Dashboard**:
1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Vercel will auto-detect Next.js

**Via CLI**:
```bash
npm i -g vercel
vercel
```

## Part 3: Environment Variables

### Add to Vercel Project

**Via Dashboard**:
1. Go to Project → Settings → Environment Variables
2. Add these variables:

| Key | Value | Environment |
|-----|-------|-------------|
| `DATABASE_URL` | Your PostgreSQL connection string | Production, Preview, Development |
| `NEXT_PUBLIC_BASE_URL` | `https://your-project.vercel.app` | Production |
| `NODE_ENV` | `production` | Production |

**Via CLI**:
```bash
vercel env add DATABASE_URL production
# Paste your database URL

vercel env add NEXT_PUBLIC_BASE_URL production  
# Enter: https://your-project.vercel.app

vercel env add NODE_ENV production
# Enter: production
```

### Important Notes

⚠️ **DATABASE_URL**: Must include `?schema=public` at the end  
⚠️ **NEXT_PUBLIC_BASE_URL**: Update after first deploy with your actual Vercel URL  
⚠️ All three environments need `DATABASE_URL` for preview deployments to work

## Part 4: Deploy

### Initial Deployment

```bash
vercel --prod
```

Or push to `main` branch (auto-deploys if connected to GitHub).

### Expected Build Process

```
1. Installing dependencies... ✓
2. Building application...
   - Running prisma generate
   - Building Next.js
3. Uploading build artifacts... ✓
4. Deployment ready!
```

## Part 5: Database Migration

After first successful deploy, initialize the database:

### Option 1: Vercel Postgres Direct

If using Vercel Postgres:

1. Go to Storage → your database → Data tab
2. Run these SQL commands in order:

```sql
-- Run the Prisma schema migrations
-- Copy schema from prisma/schema.prisma and apply
```

### Option 2: CLI Migration

```bash
# Set DATABASE_URL in your terminal
export DATABASE_URL="your_production_database_url"

# Run migration
npx prisma db push

# Seed with sample data
npx prisma db seed
```

### Option 3: Remote Execution

```bash
# Use Vercel CLI to run commands in production
vercel env pull .env.production
npx prisma db push
npx prisma db seed
```

## Part 6: Verification

### Check Deployment

1. **Visit Homepage**: `https://your-project.vercel.app`
   - Should see landing page with process flow
   
2. **Check Dashboard**: `https://your-project.vercel.app/dashboard`
   - Should see KPIs (may be zero if not seeded)
   - Charts should render without errors

3. **Test API Endpoint**:
```bash
curl https://your-project.vercel.app/api/dashboard/summary
```

Expected response:
```json
{
  "totalGrievances": 8,
  "systemicIssuesDetected": 3,
  "highPriorityIssues": 1,
  "vulnerableCitizens": 3
}
```

## Part 7: Post-Deployment

### Update Base URL

After first deploy, update `NEXT_PUBLIC_BASE_URL`:

1. Go to Vercel → Settings → Environment Variables
2. Edit `NEXT_PUBLIC_BASE_URL`
3. Set to your production URL: `https://your-actual-domain.vercel.app`
4. Redeploy

### Set Up Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions
4. Update `NEXT_PUBLIC_BASE_URL` to custom domain

### Enable Analytics (Optional)

1. Go to Project → Analytics tab
2. Enable Vercel Analytics
3. Monitor performance and errors

## Troubleshooting

### Build Failures

**Error: "Prisma Client not generated"**

Solution: Ensure `postinstall` script exists in `package.json`:
```json
"scripts": {
  "postinstall": "prisma generate"
}
```

**Error: "Cannot connect to database"**

Solution: 
- Verify `DATABASE_URL` is set correctly
- Check database is publicly accessible
- Ensure connection string includes `?schema=public`

### Runtime Errors

**Error: "API route returns 500"**

Debug steps:
1. Check Vercel logs: `vercel logs --follow`
2. Verify environment variables are set
3. Test database connection directly

**Error: "Charts not rendering"**

Solution:
- Clear browser cache
- Check browser console for errors
- Verify Recharts is installed: `npm list recharts`

**Error: "Module not found"**

Solution:
```bash
rm -rf node_modules
rm package-lock.json
npm install
vercel --prod
```

### Database Issues

**Error: "Table does not exist"**

Solution: Run Prisma migration:
```bash
export DATABASE_URL="your_db_url"
npx prisma db push
```

**Error: "Seed script fails"**

Solution: Check TypeScript compilation:
```bash
npx ts-node prisma/seed.ts
```

## Performance Optimization

### Enable Edge Runtime (Optional)

For faster API responses, convert API routes to Edge:

```typescript
// app/api/dashboard/summary/route.ts
export const runtime = 'edge';
```

### Configure Caching

Update API routes with revalidation:

```typescript
export const revalidate = 60; // Cache for 60 seconds
```

### Enable Prisma Accelerate (Optional)

For better database performance:
1. Sign up for Prisma Accelerate
2. Update `DATABASE_URL` to Accelerate connection string
3. Redeploy

## Monitoring

### Check Application Health

```bash
# View recent deployments
vercel ls

# View logs
vercel logs

# View production logs only
vercel logs --prod
```

### Database Monitoring

```bash
# Open Prisma Studio (local only)
npx prisma studio

# Check database connection
npx prisma db execute --stdin <<< "SELECT 1"
```

## Scaling Considerations

### Database Connection Pooling

For high traffic, enable connection pooling:

1. Update `schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_DATABASE_URL")
}
```

2. Add both URLs to Vercel environment variables

### Serverless Function Limits

Vercel limits:
- Execution time: 10s (Hobby), 60s (Pro)
- Payload size: 4.5MB

For large data processing, consider:
- Background jobs (Vercel Cron)
- Queue systems (Inngest, QStash)

## Security Checklist

✅ Database credentials stored in environment variables (not code)  
✅ PostgreSQL connection uses SSL  
✅ CORS configured if needed  
✅ Rate limiting on API routes (if public)  
✅ Input validation with Zod  
✅ Error messages don't expose sensitive data

## Backup Strategy

### Database Backups

**Vercel Postgres**: Automatic daily backups included

**External Database**:
```bash
# Manual backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Automated backups (set up cron job)
0 2 * * * pg_dump $DATABASE_URL > /backups/GrievAI_$(date +\%Y\%m\%d).sql
```

## Rollback Process

If deployment fails:

1. **Via Dashboard**: Deployments tab → Previous deployment → Promote to Production
2. **Via CLI**:
```bash
vercel rollback
```

## Cost Estimates

### Vercel (Hobby Plan - Free)
- 100GB bandwidth/month
- Unlimited deployments
- Serverless functions included

### Vercel Postgres (Free Tier)
- 256MB storage
- 60 hours compute/month
- Shared database

### Production Recommendations
- Vercel Pro: $20/month (better limits)
- Dedicated database: $5-20/month (Railway, Supabase)

## Success Checklist

✅ Application deployed to Vercel  
✅ Database connected and migrated  
✅ Environment variables set  
✅ Sample data seeded  
✅ Homepage loads correctly  
✅ Dashboard displays KPIs  
✅ Charts render  
✅ Issue detail pages work  
✅ API endpoints respond  
✅ Logs show no errors  

---

## Quick Reference Commands

```bash
# Deploy
vercel --prod

# View logs
vercel logs --prod --follow

# Run migrations
npx prisma db push

# Seed database
npx prisma db seed

# Rollback
vercel rollback

# Open Prisma Studio
npx prisma studio
```

## Support

For issues:
1. Check Vercel logs: `vercel logs --prod`
2. Review troubleshooting section above
3. Check Next.js docs: https://nextjs.org/docs
4. Check Prisma docs: https://www.prisma.io/docs

---

**GrievAI is now deployed!** 🎉

Visit your production URL and start transforming citizen grievances into governance intelligence.
