# GrievAI - Citizen Grievance Intelligence & Warning System

**From Citizen Complaints to Governance Intelligence**

A Next.js application that transforms scattered citizen grievances into actionable insights for public administrators using NLP, pattern detection, and impact-weighted prioritization.

## 🎯 Features

- **Grievance Ingestion**: Multi-portal complaint intake with automatic classification
- **NLP Classification**: Rule-based (ML-ready) categorization of complaints
- **Systemic Issue Detection**: Pattern recognition to identify broader problems
- **Impact-Weighted Prioritization**: Vulnerability-aware scoring system
- **Policy Recommendations**: Data-driven administrative action suggestions
- **Real-Time Dashboard**: Live governance intelligence and analytics

## 🏗️ Architecture

### Technology Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API Routes (serverless)
- **Database**: PostgreSQL with Prisma ORM
- **Charts**: Recharts
- **Icons**: Lucide React

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                        │
│  Landing Page → Dashboard → Issue Intelligence Pages        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   API Routes (Serverless)                    │
│  /api/grievances/ingest  │  /api/dashboard/summary          │
│  /api/issues             │  /api/analytics                  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                Intelligence Services Layer                   │
│  NLP Classification  │  Systemic Detection  │  Recommendations│
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                PostgreSQL Database (Prisma)                  │
│  Grievances  │  SystemicIssues  │  Recommendations          │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Local Development Setup

1. **Clone and Install**

```bash
cd GrievAI
npm install
```

2. **Database Setup**

Create a PostgreSQL database and update your `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/GrievAI?schema=public"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
NODE_ENV="development"
```

3. **Run Prisma Migrations**

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# Seed with sample data
npm run db:seed
```

4. **Start Development Server**

```bash
npm run dev
```

Visit `http://localhost:3000`

### Database Schema

**Grievance** - Individual citizen complaints
- `id`, `complaint_text`, `issue_category`, `severity`
- `vulnerability_level`, `district`, `ward`, `days_pending`
- `source_portal`, `created_at`, `updated_at`

**SystemicIssue** - Aggregated pattern detection
- `id`, `issue_category`, `district`, `total_complaints`
- `priority_score`, `recurrence_count`, `status`
- `first_detected`, `last_updated`

**Recommendation** - Policy suggestions
- `id`, `systemic_issue_id`, `recommendation_text`
- `confidence_score`, `department`, `estimated_impact`

## 📊 Intelligence Engine

### NLP Classification (`lib/services/nlp.ts`)

**Current**: Rule-based keyword matching
**Architecture**: Designed for ML model replacement

```typescript
classifyComplaint(text: string) → {
  issue_category: string,    // pension, welfare, utilities, etc.
  severity: string,          // low, medium, high, critical
  vulnerability_level: string // none, low, medium, high
}
```

To replace with ML model:
```typescript
// Keep same function signature
import { pipeline } from '@huggingface/transformers';
const classifier = await pipeline('text-classification', 'model-name');
```

### Systemic Detection (`lib/services/systemic-detection.ts`)

**Algorithm**:
1. Aggregate grievances by category + district
2. Apply threshold (e.g., 2+ complaints = systemic)
3. Calculate priority score
4. Create/update SystemicIssue record

**Priority Score Formula**:
```
Score = (Avg Days Pending / 10) × Total Complaints × Vulnerability Weight

Vulnerability Weights:
- high: 2.0
- medium: 1.5  
- low: 1.2
- none: 1.0
```

### Policy Recommendations (`lib/services/recommendations.ts`)

Maps detected systemic issues to administrative actions:

- **Pension**: Verification camps, bank audits, fast-tracking
- **Utilities**: Infrastructure inspection, preventive maintenance
- **Health**: Emergency supply replenishment, mobile units
- **Education**: Safety assessments, emergency repairs

## 🎨 UI Components

### Pages

- `/` - Landing page with process visualization
- `/dashboard` - Governance dashboard with KPIs and charts
- `/issue/[id]` - Detailed issue intelligence page

### Key Components

- `IssuesTable` - Priority issues with sorting
- `ComplaintsChart` - Bar chart of grievances by category
- `DistrictChart` - Geographic issue density visualization

## 🌐 API Endpoints

### Grievance Management

**POST /api/grievances/ingest**
```json
{
  "complaint_text": "string",
  "district": "string",
  "ward": "string",
  "days_pending": number,
  "source_portal": "CM_HELPLINE" | "WEB_PORTAL" | "MOBILE_APP"
}
```

### Dashboard Data

- **GET /api/dashboard/summary** - KPI metrics
- **GET /api/issues?status=ACTIVE&orderBy=priority** - Systemic issues list
- **GET /api/issues/[id]** - Issue details with recommendations
- **GET /api/analytics** - Chart data (categories, districts, trends)

## 📦 Deployment

### Deploy to Vercel

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Link Project**
```bash
vercel link
```

3. **Set Environment Variables**
```bash
vercel env add DATABASE_URL
# Enter your production PostgreSQL URL

vercel env add NEXT_PUBLIC_BASE_URL  
# Enter your production domain
```

4. **Deploy**
```bash
vercel --prod
```

5. **Run Database Migrations**
```bash
# SSH into your database or use Vercel Postgres
npx prisma db push
npx prisma db seed
```

### Vercel Postgres Setup

If using Vercel Postgres:

1. Create Postgres database in Vercel dashboard
2. Copy connection string
3. Add as `DATABASE_URL` environment variable
4. Deploy

### Environment Variables Required

- `DATABASE_URL` - PostgreSQL connection string
- `NEXT_PUBLIC_BASE_URL` - Application URL (for API calls)
- `NODE_ENV` - `production` for production

## 🔧 Common Issues & Solutions

### Build Issues

**Problem**: Prisma client not generated
```bash
npm run postinstall
```

**Problem**: Type errors in Prisma
```bash
npx prisma generate
```

### Runtime Issues

**Problem**: API routes return 500
- Check DATABASE_URL is set correctly
- Verify database is accessible from Vercel
- Check Vercel logs: `vercel logs`

**Problem**: Charts not rendering
- Ensure client components have `'use client'` directive
- Check browser console for errors

## 🧪 Testing

### Manual Testing Flow

1. **View Dashboard**: Check KPIs load correctly
2. **Ingest Grievance**: POST to `/api/grievances/ingest`
3. **Verify Classification**: Check `issue_category`, `severity`, `vulnerability_level`
4. **Check Detection**: Verify systemic issue created (if threshold met)
5. **View Recommendations**: Navigate to issue detail page

### Sample API Test

```bash
curl -X POST http://localhost:3000/api/grievances/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "complaint_text": "Pension not received for 3 months. I am elderly widow.",
    "district": "District A",
    "ward": "Ward 12",
    "days_pending": 90,
    "source_portal": "WEB_PORTAL"
  }'
```

## 📈 Analytics Queries

View Prisma Studio:
```bash
npx prisma studio
```

Sample analytical queries in `prisma/schema.prisma` comments.

## 🤝 Contributing

This is a governance system template. Customize for your jurisdiction:

1. **Update thresholds**: `lib/services/systemic-detection.ts`
2. **Add categories**: `lib/services/nlp.ts`
3. **Customize recommendations**: `lib/services/recommendations.ts`
4. **Adjust styling**: `tailwind.config.js` and `app/globals.css`

## 📄 License

MIT License - Feel free to use for government or public administration.

## 🙏 Acknowledgments

Built with Next.js 14, Prisma, PostgreSQL, and shadcn/ui.

---

**GrievAI** - Transforming citizen complaints into governance intelligence.
