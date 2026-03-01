# Study Abroad Feature - Quick Start Guide

## Quick Summary

The Study Abroad module is now fully implemented with:
- ✅ Database models (Prisma schema)
- ✅ Backend API endpoints (NestJS controller + service)
- ✅ Admin panel (Dashboard, Leads, Destinations, Programs management)
- ✅ Frontend form integration (StudyAbroad page at `/global-education`)
- ✅ API proxy routes (Next.js API handlers)
- ✅ Full audit logging

---

## One-Time Setup (First Time Only)

### 1. Create Database Migration
```bash
cd backend
npx prisma migrate dev --name add_study_abroad_models
```

### 2. Set Environment Variables

Create `.env` file in the root/backend directory:
```
DATABASE_URL=postgresql://username:password@localhost:5432/eduwala_db
JWT_SECRET=your_secret_key_here
# ... other existing vars
```

Create `.env.local` in frontend directory:
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
# ... other existing vars
```

---

## Running the Application

### Terminal 1: Start Backend
```bash
cd backend
npm install  # If first time
npm run start:dev
# Backend runs on http://localhost:3001
```

### Terminal 2: Start Frontend
```bash
cd frontend
npm install  # If first time
npm run dev
# Frontend runs on http://localhost:3000
```

---

## Testing the Feature

### 1. Public StudyAbroad Page
- Visit: http://localhost:3000/global-education
- Fill in the form with test data
- Click "Get Free Consultation"
- You should see a success message

### 2. Admin Panel
- Login to admin: http://localhost:3000/admin (requires admin account)
- Navigate to: http://localhost:3000/admin/study-abroad
- You should see the dashboard with stats
- Go to "Leads" tab to see submissions
- Go to "Destinations" tab to create destinations
- Go to "Programs" tab to add programs

### 3. API Endpoints (Direct Testing)
```bash
# Create a lead (public)
curl -X POST http://localhost:3001/api/study-abroad/leads \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phoneNumber": "+1234567890",
    "preferredDestination": "USA"
  }'

# Get destinations (public)
curl http://localhost:3001/api/study-abroad/destinations

# Get admin leads (requires auth)
curl http://localhost:3001/api/study-abroad/admin/leads \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## File Structure Overview

### Backend
```
backend/src/
├── study-abroad/
│   ├── study-abroad.controller.ts      # API endpoints
│   ├── study-abroad.service.ts         # Business logic
│   ├── study-abroad.module.ts          # Module definition
│   └── dto/
│       └── index.ts                    # Data transfer objects
├── app.module.ts                       # ✅ StudyAbroadModule registered
└── audit/audit-log.service.ts          # ✅ Audit actions added
```

### Frontend
```
frontend/
├── app/
│   ├── (public)/global-education/page.tsx  # ✅ Form integrated
│   ├── admin/study-abroad/
│   │   ├── page.tsx                        # Dashboard
│   │   ├── leads/page.tsx                  # Leads management
│   │   ├── destinations/page.tsx           # Destinations management
│   │   └── programs/page.tsx               # Programs management
│   └── api/study-abroad/[...path]/route.ts # ✅ API proxy
├── services/
│   └── study-abroad.ts                     # ✅ Service layer
└── components/ui/                          # UI components used
```

### Database
```
prisma/
├── schema.prisma                       # ✅ Models added:
│                                        #   - StudyAbroadDestination
│                                        #   - StudyAbroadProgram
│                                        #   - StudyAbroadLead
│                                        #   - StudyAbroadConversion
└── migrations/                         # Database migrations
```

---

## Key Features Implemented

### Frontend Features
- [x] Responsive StudyAbroad page with hero section
- [x] Feature showcase cards
- [x] Destination cards with animations
- [x] Lead capture form with validation
- [x] Real-time form submission feedback
- [x] Dynamic destination dropdown (loads from DB)
- [x] Error handling and user messages
- [x] Theme integration (primary, accent, green colors)

### Admin Features
- [x] Dashboard with key statistics
- [x] Leads management (view, update status, delete)
- [x] Leads filtering by status
- [x] Destinations CRUD operations
- [x] Programs CRUD operations
- [x] Program filtering by destination
- [x] Lead conversion tracking
- [x] Detailed lead information modal

### Backend Features
- [x] Lead creation endpoint
- [x] Leads query with pagination
- [x] Status management for leads
- [x] Destination management
- [x] Program management  
- [x] Conversion tracking
- [x] Statistics and analytics endpoints
- [x] Full audit logging for admin actions
- [x] Role-based access control (admin only)

---

## Common Tasks

### Add a New Destination
1. Go to Admin Panel → Study Abroad → Destinations
2. Click "Add Destination"
3. Fill in country name, description, fees, universities count
4. Click "Create Destination"

### Add Programs to a Destination
1. Go to Admin Panel → Study Abroad → Programs
2. Click "Add Program"
3. Select destination, enter university and program details
4. Click "Create Program"

### Follow Up on a Lead
1. Go to Admin Panel → Study Abroad → Leads
2. Find the lead in the list
3. Click the "Eye" icon to view details
4. Use the status dropdown to update lead status
5. Changes are saved automatically

### View Conversion Rate
1. Check the Dashboard statistics at the top
2. "Converted" shows number of converted leads
3. Conversion rate percentage is displayed

---

## Troubleshooting

### Issue: Form submission returns 404
**Solution:** 
- Check backend is running on port 3001
- Verify `NEXT_PUBLIC_API_URL` is set correctly
- Check browser console for exact error

### Issue: Admin panel shows no stats
**Solution:**
- Ensure you're logged in as admin
- Check JWT token in cookies
- Verify backend returns leads successfully

### Issue: Destinations dropdown is empty
**Solution:**
- Create at least one destination in admin panel
- Hard refresh the page (Ctrl+F5)
- Check backend GET /api/study-abroad/destinations endpoint

### Issue: API proxy fails
**Solution:**
- Check if Next.js API route file exists
- Verify backend URL in environment variables
- Check backend is accessible from frontend server

---

## Next Steps

After setup verification, consider:

1. **Email Integration** - Auto-send confirmation emails to leads
2. **SMS Alerts** - Notify admins of new leads via SMS
3. **Lead Assignment** - Assign leads to specific counsellors
4. **Interview Scheduling** - Add calendar picker for consultations
5. **Document Management** - Allow students to upload documents
6. **Advanced Analytics** - Detailed conversion funnel analysis
7. **CRM Integration** - Connect to external CRM systems

---

## Support & Debugging

### Enable Debug Logging
```bash
# Backend - set debug environment variable
DEBUG=study-abroad:* npm run start:dev

# Frontend - enable query string logging  
# Add ?debug=true to any admin page URL
```

### Check Database State
```bash
cd backend
npx prisma studio
# Opens UI at http://localhost:5555
```

---

## Performance Tips

- Admin pages use pagination (20 items per page)
- Destinations load once on page mount
- Use filters to reduce lead list size
- Archive old/converted leads for cleaner dashboard

---

**Setup Completed!** 🎉

You now have a fully functional Study Abroad management system.
Start by visiting `/global-education` to test the form.

---

**Version:** 1.0.0  
**Last Updated:** February 19, 2026
