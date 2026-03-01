# Study Abroad Feature - Setup Guide

This document provides comprehensive instructions for setting up and using the fully functional Study Abroad feature in EduWala.

## Overview

The Study Abroad module is a complete lead management and destination/program management system with:
- Public API endpoints for lead submission
- Admin dashboard for managing leads, destinations, and programs
- Full database integration with audit logging
- Frontend form with real-time validation and API integration

## Table of Contents

1. [Backend Setup](#backend-setup)
2. [Database Migration](#database-migration)
3. [Admin Panel](#admin-panel)
4. [Frontend Integration](#frontend-integration)
5. [API Endpoints](#api-endpoints)
6. [Configuration](#configuration)

---

## Backend Setup

### Step 1: Install Dependencies (Already Done)

The backend uses NestJS with Prisma ORM. All dependencies are in `package.json`.

### Step 2: Create Prisma Migration

After the schema has been updated with the Study Abroad models, run:

```bash
cd backend

# Generate migration
npx prisma migrate dev --name add_study_abroad_models

# Or apply migration to production
npx prisma migrate deploy
```

### Step 3: Verify Module Registration

The `StudyAbroadModule` is already registered in `app.module.ts`:

```typescript
import { StudyAbroadModule } from './study-abroad/study-abroad.module';

@Module({
  imports: [
    // ... existing modules
    StudyAbroadModule,
    // ... other modules
  ],
})
export class AppModule { }
```

### Step 4: Start Backend Server

```bash
npm run start:dev
```

The backend will be running on `http://localhost:3001` (or configured port).

---

## Database Migration

### Prerequisites

- PostgreSQL database running
- DATABASE_URL environment variable set in `.env`

### Running Migrations

```bash
# Backend directory
cd backend

# Create and apply migration
npx prisma migrate dev --name add_study_abroad_models

# Seed database with sample destinations (optional)
npx prisma db seed
```

### Generated Models

The following Prisma models are now available:

1. **StudyAbroadDestination** - Countries and their details
2. **StudyAbroadProgram** - University programs at destinations
3. **StudyAbroadLead** - Lead information from form submissions
4. **StudyAbroadConversion** - Conversion tracking

---

## Admin Panel

### Accessing the Admin Panel

Navigate to: `http://localhost:3000/admin/study-abroad`

(Note: Requires admin authentication)

### Admin Features

#### 1. Dashboard
- View key statistics:
  - Total leads
  - New leads (not contacted)
  - Qualified leads
  - Conversion rate
  - Converted leads

#### 2. Leads Management (`/admin/study-abroad/leads`)
- View all submitted leads
- Filter by status: NEW, CONTACTED, QUALIFIED, LOST, CONVERTED
- Update lead status with dropdown
- View detailed lead information
- Delete leads
- Track lead history

#### 3. Destinations Management (`/admin/study-abroad/destinations`)
- Create new study abroad destinations
- Edit destination details
- Upload destination images
- Set typical fees and visa requirements
- Manage scholarship information
- Delete destinations
- Set display order for frontend

#### 4. Programs Management (`/admin/study-abroad/programs`)
- Add new university programs per destination
- Associate programs with destinations
- Set program duration and fees
- Add program requirements
- Enable/disable programs
- Filter programs by destination

---

## Frontend Integration

### Public Form Page

**Route:** `/global-education`

The StudyAbroad page includes:
- Hero section with call-to-action
- Feature cards explaining study abroad benefits
- Destination showcase (5 featured countries)
- Lead capture form

### Form Features

1. **Form Fields:**
   - First Name (required)
   - Last Name (required)
   - Email (required)
   - Phone Number (required)
   - Preferred Destination (dropdown)
   - Current Education Level
   - Target Exam
   - Budget Range
   - Field of Interest

2. **Form Validation:**
   - Client-side validation for required fields
   - Email format validation
   - Real-time error messages

3. **API Integration:**
   - Submits data to `/api/study-abroad/leads` endpoint
   - Displays success message on submission
   - Shows error messages if submission fails
   - Form resets after successful submission
   - Dynamically loads destinations from backend

### Service Integration

**File:** `frontend/services/study-abroad.ts`

The service provides methods for:
- Creating leads
- Fetching destinations and programs
- Admin CRUD operations for destinations/programs
- Fetching statistics

---

## API Endpoints

### Public Endpoints

#### Create Lead
```
POST /api/study-abroad/leads
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phoneNumber": "+91 98765 43210",
  "preferredDestination": "USA",
  "currentEducation": "High School",
  "targetExam": "SAT",
  "budget": "$30,000 - $60,000",
  "interestedIn": "Computer Science",
  "preferredCountries": ["USA", "Canada"]
}
```

#### Get Destinations
```
GET /api/study-abroad/destinations
```

#### Get Destination Details
```
GET /api/study-abroad/destinations/{id}
```

#### Get Programs by Destination
```
GET /api/study-abroad/destinations/{id}/programs
```

#### Get Program Details
```
GET /api/study-abroad/programs/{id}
```

### Admin Endpoints

#### Leads
```
GET    /api/study-abroad/admin/leads?page=1&status=NEW
GET    /api/study-abroad/admin/leads/{id}
PATCH  /api/study-abroad/admin/leads/{id}
DELETE /api/study-abroad/admin/leads/{id}
GET    /api/study-abroad/admin/leads-stats
```

#### Destinations
```
POST   /api/study-abroad/admin/destinations
GET    /api/study-abroad/admin/destinations?includeInactive=false
PATCH  /api/study-abroad/admin/destinations/{id}
DELETE /api/study-abroad/admin/destinations/{id}
GET    /api/study-abroad/admin/destination-stats
GET    /api/study-abroad/admin/destinations/{id}/leads
```

#### Programs
```
POST   /api/study-abroad/admin/programs
PATCH  /api/study-abroad/admin/programs/{id}
DELETE /api/study-abroad/admin/programs/{id}
```

#### Conversions
```
POST   /api/study-abroad/admin/conversions
GET    /api/study-abroad/admin/conversions/{leadId}
```

---

## Configuration

### Environment Variables

#### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/eduwala
JWT_SECRET=your_jwt_secret_key
# ... other existing variables
```

#### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
# ... other existing variables
```

### Destination Data

To seed initial destinations, create a migration seed file or manually add via admin panel:

```prisma
StudyAbroadDestination.createMany({
  data: [
    {
      country: "USA",
      description: "Home to Ivy League universities...",
      universities: 100,
      fees: "$30,000 - $60,000 per year",
    },
    // ... more destinations
  ],
})
```

---

## Workflow

### Student Flow
1. Student visits `/global-education`
2. Fills in the lead form
3. Submits form
4. System creates lead in database
5. Admin is notified (future feature)
6. Student sees success message

### Admin Flow
1. Admin logs in to `/admin/study-abroad`
2. Views leads dashboard with statistics
3. Manages leads status (NEW → CONTACTED → QUALIFIED/LOST → CONVERTED)
4. Creates/updates destinations
5. Adds programs to destinations
6. Tracks conversions and success rates

---

## Audit Logging

All admin actions are automatically logged in the `AuditLog` table:

Actions tracked:
- `CREATE_STUDY_ABROAD_LEAD`
- `UPDATE_STUDY_ABROAD_LEAD`
- `DELETE_STUDY_ABROAD_LEAD`
- `CREATE_STUDY_ABROAD_DESTINATION`
- `UPDATE_STUDY_ABROAD_DESTINATION`
- `DELETE_STUDY_ABROAD_DESTINATION`
- `CREATE_STUDY_ABROAD_PROGRAM`
- `UPDATE_STUDY_ABROAD_PROGRAM`
- `DELETE_STUDY_ABROAD_PROGRAM`
- `CREATE_STUDY_ABROAD_CONVERSION`

---

## Troubleshooting

### Issue: API Returns 404
- Ensure backend is running on the correct port
- Verify `NEXT_PUBLIC_API_URL` in frontend `.env.local`
- Check that StudyAbroadModule is imported in app.module.ts

### Issue: Database Migration Fails
- Ensure PostgreSQL is running
- Check DATABASE_URL connection string
- Run `npx prisma db push` to sync schema

### Issue: Admin Panel Won't Load
- Verify user is authenticated with ADMIN role
- Check browser console for API errors
- Ensure backend is responding to `/api/study-abroad/admin/leads-stats`

### Issue: Form Submission Fails
- Check CORS settings in backend
- Verify API endpoint is accessible
- Check request payload in browser DevTools Network tab

---

## Next Steps / Future Enhancements

1. **Email Notifications** - Send confirmation emails to leads
2. **SMS Integration** - Send SMS to leads
3. **Lead Assignment** - Assign leads to counsellors
4. **Analytics Dashboard** - Advanced analytics and reports
5. **CRM Integration** - Connect with external CRM systems
6. **Automated Follow-ups** - Schedule follow-up communications
7. **Interview Scheduling** - Book consultation slots
8. **Document Upload** - Allow students to upload documents

---

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review API endpoint documentation
3. Check browser console and backend logs
4. Contact development team

---

**Last Updated:** February 19, 2026
**Version:** 1.0.0
