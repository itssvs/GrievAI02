# GrievAI Project Structure

Complete file organization and architecture overview.

```
GrievAI/
│
├── app/                          # Next.js 14 App Router
│   ├── api/                      # API Routes (Serverless Functions)
│   │   ├── analytics/
│   │   │   └── route.ts          # GET: Chart data aggregations
│   │   ├── dashboard/
│   │   │   └── summary/
│   │   │       └── route.ts      # GET: KPI metrics
│   │   ├── grievances/
│   │   │   └── ingest/
│   │   │       └── route.ts      # POST: Ingest new complaints
│   │   └── issues/
│   │       ├── [id]/
│   │       │   └── route.ts      # GET: Issue details
│   │       └── route.ts          # GET: List systemic issues
│   │
│   ├── dashboard/
│   │   └── page.tsx              # Dashboard page with KPIs
│   ├── issue/
│   │   └── [id]/
│   │       └── page.tsx          # Issue intelligence detail page
│   │
│   ├── globals.css               # Global styles + Tailwind
│   ├── layout.tsx                # Root layout with metadata
│   └── page.tsx                  # Landing page (/)
│
├── components/                   # React Components
│   ├── dashboard/
│   │   ├── complaints-chart.tsx  # Bar chart for grievances
│   │   ├── district-chart.tsx    # Geographic visualization
│   │   └── issues-table.tsx      # Priority issues table
│   └── ui/                       # shadcn/ui components
│       ├── badge.tsx
│       ├── button.tsx
│       └── card.tsx
│
├── lib/                          # Core Libraries
│   ├── services/                 # Intelligence Services
│   │   ├── nlp.ts                # NLP classification (ML-ready)
│   │   ├── recommendations.ts    # Policy recommendation engine
│   │   └── systemic-detection.ts # Pattern detection algorithm
│   │
│   ├── prisma.ts                 # Prisma client singleton
│   └── utils.ts                  # Utility functions (cn, etc.)
│
├── prisma/                       # Database Schema & Migrations
│   ├── schema.prisma             # Data model definition
│   └── seed.ts                   # Sample data seeder
│
├── public/                       # Static assets (if needed)
│
├── .env.example                  # Environment variables template
├── .gitignore                    # Git ignore rules
├── DEPLOYMENT.md                 # Deployment guide
├── next.config.js                # Next.js configuration
├── package.json                  # Dependencies & scripts
├── postcss.config.js             # PostCSS config
├── README.md                     # Project documentation
├── tailwind.config.js            # Tailwind CSS config
├── tsconfig.json                 # TypeScript config
└── vercel.json                   # Vercel deployment config
```

## Key Files Explained

### Core Application

**`app/page.tsx`** (Landing Page)
- Hero section with system overview
- Process visualization (5-step workflow)
- Feature highlights
- Call-to-action buttons

**`app/dashboard/page.tsx`** (Dashboard)
- Server Component (fetches data server-side)
- KPI cards (4 metrics)
- Priority issues table
- Analytics charts (2 visualizations)

**`app/issue/[id]/page.tsx`** (Issue Detail)
- Dynamic route for individual issues
- Classification explanation
- Historical recurrence data
- Administrative recommendations
- Sample grievances

### API Layer

**`app/api/grievances/ingest/route.ts`**
- POST endpoint for new complaints
- Validates input with Zod
- Runs NLP classification
- Triggers systemic detection
- Generates recommendations

**`app/api/dashboard/summary/route.ts`**
- Returns KPI metrics
- Aggregates from Prisma

**`app/api/issues/route.ts`**
- Lists systemic issues
- Supports filtering and sorting

**`app/api/issues/[id]/route.ts`**
- Returns detailed issue data
- Includes recommendations and grievances

**`app/api/analytics/route.ts`**
- Provides chart data
- Groups by category and district

### Intelligence Services

**`lib/services/nlp.ts`**
- Rule-based text classification
- Extracts: category, severity, vulnerability
- Architecture ready for ML model swap

**`lib/services/systemic-detection.ts`**
- Pattern detection algorithm
- Aggregates grievances
- Applies thresholds
- Calculates priority scores

**`lib/services/recommendations.ts`**
- Policy recommendation engine
- Maps issues to administrative actions
- Confidence scoring

### Database

**`prisma/schema.prisma`**
- Defines data models:
  - Grievance (individual complaints)
  - SystemicIssue (detected patterns)
  - Recommendation (policy suggestions)
- Includes indexes for performance
- Optimized for analytics queries

**`prisma/seed.ts`**
- Sample data generator
- Creates 8 grievances
- Creates 3 systemic issues with recommendations

### UI Components

**`components/dashboard/issues-table.tsx`**
- Client Component
- Displays priority issues
- Links to detail pages
- Color-coded badges

**`components/dashboard/complaints-chart.tsx`**
- Recharts bar chart
- Shows grievances by category

**`components/dashboard/district-chart.tsx`**
- Recharts grouped bar chart
- Shows issues per district

**`components/ui/*`**
- shadcn/ui components
- Fully typed with TypeScript
- Styled with Tailwind

### Configuration

**`package.json`**
- Dependencies
- Scripts for dev, build, deploy
- Prisma hooks

**`tailwind.config.js`**
- Custom theme
- Government-appropriate colors
- Component classes

**`next.config.js`**
- Next.js configuration
- Server action settings

**`tsconfig.json`**
- TypeScript compiler options
- Path aliases (@/*)

**`vercel.json`**
- Vercel-specific settings
- Build commands
- Environment variable references

**`.env.example`**
- Template for required env vars
- DATABASE_URL
- NEXT_PUBLIC_BASE_URL
- NODE_ENV

## Data Flow

### Grievance Ingestion Flow

```
1. POST /api/grievances/ingest
   ↓
2. Validate input (Zod schema)
   ↓
3. NLP Classification (lib/services/nlp.ts)
   ↓
4. Store in database (Prisma)
   ↓
5. Run systemic detection (lib/services/systemic-detection.ts)
   ↓
6. If new systemic issue detected:
   ↓
7. Generate recommendations (lib/services/recommendations.ts)
   ↓
8. Return response with classification + detection results
```

### Dashboard Render Flow

```
1. User visits /dashboard
   ↓
2. Server Component fetches data:
   - GET /api/dashboard/summary
   - GET /api/issues
   - GET /api/analytics
   ↓
3. Server renders HTML with data
   ↓
4. Client hydrates interactive components:
   - Charts (Recharts)
   - Tables (click handlers)
   ↓
5. User clicks "Details" on issue
   ↓
6. Navigate to /issue/[id]
   ↓
7. Fetch issue details server-side
   ↓
8. Render detailed view
```

## File Naming Conventions

- **Pages**: `page.tsx` (Next.js App Router convention)
- **API Routes**: `route.ts` (Next.js App Router convention)
- **Components**: `kebab-case.tsx` (e.g., `issues-table.tsx`)
- **Services**: `kebab-case.ts` (e.g., `systemic-detection.ts`)
- **Types**: Inline with TypeScript (no separate types folder)

## Import Patterns

```typescript
// Absolute imports (via tsconfig paths)
import { Button } from '@/components/ui/button';
import prisma from '@/lib/prisma';
import { classifyComplaint } from '@/lib/services/nlp';

// Relative imports (within same folder)
import ComplaintsChart from './complaints-chart';
```

## Component Patterns

### Server Components (Default)
- Pages that fetch data
- No interactivity
- Can directly access database

```typescript
// app/dashboard/page.tsx
export default async function DashboardPage() {
  const data = await fetchData(); // Direct database call
  return <div>{data}</div>;
}
```

### Client Components
- Interactive UI
- Use React hooks
- Must add `'use client'` directive

```typescript
// components/dashboard/issues-table.tsx
'use client';

import { useState } from 'react';

export default function IssuesTable() {
  const [filter, setFilter] = useState('');
  // ...
}
```

## State Management

- **No global state library needed**
- Server Components fetch data on each render
- Client Components use local state
- API routes are stateless (serverless)

## Styling Approach

- **Utility-first**: Tailwind CSS classes
- **Components**: shadcn/ui for consistent design
- **Custom styles**: Minimal, in `globals.css`
- **Theme**: Defined in `tailwind.config.js`

## Type Safety

- **Full TypeScript coverage**
- **Prisma types**: Auto-generated from schema
- **Zod validation**: Runtime type checking for API inputs
- **Strict mode**: Enabled in `tsconfig.json`

## Performance Optimizations

1. **Server Components**: Data fetched server-side, reducing client JS
2. **API Routes**: Serverless, auto-scaling
3. **Database Indexes**: Optimized queries in Prisma schema
4. **Chart Libraries**: Only Recharts (lightweight)
5. **Code Splitting**: Automatic with Next.js App Router

## Testing Strategy

**Manual Testing**:
- Test each API endpoint with curl/Postman
- Verify UI renders correctly
- Check data flow end-to-end

**Future Additions**:
- Jest for unit tests
- Playwright for E2E tests
- Prisma Studio for database inspection

## Extensibility Points

### Adding New Issue Categories

1. Update `CATEGORY_KEYWORDS` in `lib/services/nlp.ts`
2. Update `SYSTEMIC_THRESHOLD` in `lib/services/systemic-detection.ts`
3. Add case in `lib/services/recommendations.ts`

### Replacing NLP with ML Model

1. Install ML library (e.g., `@huggingface/transformers`)
2. Load model in `lib/services/nlp.ts`
3. Replace `classifyComplaint` implementation
4. Keep same function signature

### Adding New Visualizations

1. Create component in `components/dashboard/`
2. Add data fetching to `app/api/analytics/route.ts`
3. Import in `app/dashboard/page.tsx`

---

This structure follows Next.js 14 best practices and is optimized for serverless deployment on Vercel.
