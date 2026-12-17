# EduWala

EduWala is a full-stack educational technology platform built with **Next.js** and **NestJS**. It combines course discovery and online learning, AI-powered counselling and mock tests, institution and fee structure directories, study-abroad programs, referral/influencer tracking, and a comprehensive administrative dashboard.

## Tech Stack

### Frontend (`frontend/`)
- **Framework:** Next.js 16 (App Router), React 18, TypeScript
- **Styling & UI:** Tailwind CSS v4, Radix UI, Lucide Icons, Framer Motion, GSAP
- **Authentication:** NextAuth v4 (Credentials + Google OAuth)
- **Data & Charts:** Axios, Recharts
- **PWA & Utilities:** `next-pwa`, `react-markdown`, `jspdf`, `html2canvas`, `sonner`

### Backend (`backend/`)
- **Framework:** NestJS 11, TypeScript
- **Database & ORM:** PostgreSQL with Prisma 6 (`@prisma/client`)
- **Auth & Security:** Passport JWT, bcrypt/bcryptjs, Speakeasy (2FA), Helmet, `@nestjs/throttler`, `class-validator`
- **Integrations:**
  - **AI:** OpenRouter SDK (`@openrouter/sdk`)
  - **Payments:** Razorpay
  - **Media & Video:** Bunny CDN / Bunny Storage, Cloudinary
  - **Email:** Nodemailer (SMTP)

## Project Structure

```text
Eduwala/
├── backend/                # NestJS API server & Prisma schema
│   ├── prisma/             # schema.prisma, migrations, seed scripts
│   ├── src/                # Feature modules (auth, course, mock-test, ai-counselor, payment, etc.)
│   └── test/               # E2E tests
├── frontend/               # Next.js web application
│   ├── app/
│   │   ├── (public)/       # Public pages (courses, institutions, mock-test, blog, global-education, etc.)
│   │   ├── (auth)/         # Login & registration routes
│   │   ├── (user)/         # Student portal (dashboard, my-learning, explore, test-reports, credits, profile)
│   │   ├── admin/          # Admin console (analytics, courses, videos, users, leads, payments, CMS, AI settings)
│   │   ├── influencer/     # Influencer & referral portal
│   │   └── ai-*/           # AI counselor, history, handoff, profile & recommendations
│   ├── components/         # Reusable UI and domain components
│   └── services/           # API client services
├── scripts/                # VPS, Nginx, and production DB setup scripts
├── ecosystem.config.js     # PM2 configuration for backend & frontend
└── LICENSE                 # MIT License
```

## Key Features

- **Role-Based Access Control:** Supports `STUDENT`, `ADMIN`, `MARKETING_MANAGER`, `INSTITUTION`, and `INFLUENCER` roles.
- **Course & Video Learning:** Course catalog, structured modules, video library backed by Bunny CDN/Storage, enrollment, and progress tracking.
- **AI Counselor & Recommendations:** Conversational AI guidance via OpenRouter, student intelligence profiles, conversation summaries, and personalized recommendations.
- **Mock Tests & Analytics:** Practice tests, test reports, topic mastery tracking, and question banks.
- **Institutions & Study Abroad:** Institution listings, fee structure exploration, study-abroad programs, and lead/inquiry management.
- **Payments, Coupons & Referrals:** Razorpay checkout integration, discount coupons, credit balances, and influencer commission/payout tracking.
- **Admin Dashboard:** Real-time analytics, user demographics, churn/revenue insights, CMS, blog management, audit logs, and system settings.

## Prerequisites

- **Node.js** (v20+ recommended)
- **npm**
- **PostgreSQL** database

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/AkhilllYadav02/Eduwala.git
cd Eduwala
```

### 2. Configure & run the Backend

```bash
cd backend
npm install
```

Create a `backend/.env` file with the required environment variables:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/eduwala
PORT=4000
NODE_ENV=development

JWT_SECRET=your_jwt_secret
ENCRYPTION_KEY=your_encryption_key
ENCRYPTION_IV=your_encryption_iv

FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:4000
NEXTAUTH_URL=http://localhost:3000

# OAuth (Google)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# AI (OpenRouter)
OPENROUTER_API_KEY=

# Payments (Razorpay)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# Email (SMTP)
EMAIL_HOST=
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=

# Video & Storage (Bunny CDN)
BUNNY_CDN_HOSTNAME=
BUNNY_TOKEN_KEY=
BUNNY_STORAGE_API_KEY=
BUNNY_STORAGE_ZONE=
BUNNY_STORAGE_HOSTNAME=
```

Set up the database and start the backend:

```bash
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run start:dev
```

The backend API will listen on `http://127.0.0.1:4000` (or the configured `PORT`).

### 3. Configure & run the Frontend

In a new terminal:

```bash
cd frontend
npm install
```

Create a `frontend/.env.local` (or `frontend/.env`) file:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_AI_AGENT_URL=
NEXT_PUBLIC_RAZORPAY_KEY_ID=

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`.

## Available Scripts

### Backend (`backend/`)
- `npm run start:dev` — Start NestJS in watch mode
- `npm run build` — Compile TypeScript to `dist/`
- `npm run start:prod` — Run compiled production server (`node dist/main`)
- `npm run seed` — Seed database via `prisma/seed.ts`
- `npm run lint` — Run ESLint with auto-fix
- `npm run format` — Format code with Prettier
- `npm test` — Run Jest unit tests
- `npm run test:e2e` — Run end-to-end tests

### Frontend (`frontend/`)
- `npm run dev` — Start Next.js development server (`127.0.0.1:3000`)
- `npm run build` — Build production bundle
- `npm run start` — Start Next.js production server
- `npm run lint` — Run Next.js ESLint

## Production Deployment

Production process management is configured in [ecosystem.config.js](./ecosystem.config.js) using **PM2**, alongside helper shell scripts in [scripts/](./scripts):

- `scripts/vps-deploy.sh` — Initial VPS environment setup
- `scripts/setup-production-db.sh` — Production PostgreSQL setup
- `scripts/setup-nginx.sh` — Nginx reverse proxy and SSL setup
- `scripts/deploy.sh` — Deployment automation

To run with PM2:

```bash
pm2 start ecosystem.config.js --env production
```

## License

This project is licensed under the [MIT License](./LICENSE).
