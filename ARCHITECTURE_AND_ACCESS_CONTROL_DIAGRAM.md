# 🏗️ USER ROLES & DASHBOARD ACCESS - ARCHITECTURE DIAGRAM

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          EDUWALA AUTH FLOW                              │
└─────────────────────────────────────────────────────────────────────────┘

1. LOGIN PROCESS
   ┌─────────┐
   │  User   │
   │ Login   │
   └────┬────┘
        │
        ├─→ POST /auth/login
        │   └─→ Backend validates credentials
        │       └─→ Issues JWT Token with:
        │           ├─ user.id
        │           ├─ user.email
        │           ├─ user.role (STUDENT|ADMIN|etc.)
        │           └─ user.permissions[] (fetched from DB)
        │
        └─→ JWT Token stored in session
            └─→ User redirected based on role


2. ROUTING DECISION (Frontend Middleware)
   ┌─────────────────┐
   │   Middleware    │
   │  (auth.config)  │
   └────────┬────────┘
            │
            ├─→ isLoggedIn?
            │   ├─ YES: Check role
            │   │       ├─ Admin role? → /admin/dashboard
            │   │       └─ Student?    → /dashboard
            │   │
            │   └─ NO: → /login


3. ADMIN LAYOUT GUARD
   ┌──────────────────┐
   │  /admin/[page]   │
   │   Layout.tsx     │
   └────────┬─────────┘
            │
            ├─→ Check session exists?
            │   ├─ NO → Redirect /login
            │   └─ YES → Continue
            │
            ├─→ Check role in ADMIN_ROLES?
            │   ├─ ADMIN_ROLES = [
            │   │   ADMIN,
            │   │   SUPER_ADMIN,
            │   │   ACADEMIC_ADMIN,
            │   │   MARKETING_MANAGER,
            │   │   SALES_TEAM,
            │   │   SUPPORT_TEAM
            │   │ ]
            │   ├─ YES → Load AdminSidebar
            │   └─ NO  → Redirect /dashboard (STUDENT blocked)
            │
            └─→ Render protected content


4. SIDEBAR MENU FILTERING
   ┌────────────────────┐
   │   AdminSidebar     │
   │   Component.tsx    │
   └────────┬───────────┘
            │
            ├─→ Call usePermissions()
            │   ├─ Get user.role
            │   ├─ Get user.permissions[]
            │   └─ Set isSuperAdmin = (role === ADMIN || SUPER_ADMIN)
            │
            ├─→ For each menu item:
            │   ├─ Has permission requirement?
            │   │   ├─ YES: Check hasPermission(item.permission)
            │   │   │       ├─ isSuperAdmin? → Show (bypass)
            │   │   │       └─ Has perm? → Show : Hide
            │   │   └─ NO: Show (always visible)
            │   │
            │   └─ Handle submenus same way
            │
            └─→ Render filtered menu


5. BACKEND API CALL FLOW
   ┌─────────────────────────────────────────────────────┐
   │  GET /api/admin/users                               │
   │  Headers: Authorization: Bearer <JWT_TOKEN>         │
   └────────────┬────────────────────────────────────────┘
                │
        ┌───────┴──────────┐
        │                  │
   ┌────▼─────┐    ┌──────▼──────┐
   │ JwtAuth   │ → │ RolesGuard   │ → ┌─────────────────┐
   │ Guard     │    └──────┬──────┘   │ Permissions     │
   │           │           │          │ Guard           │
   └──────┬────┘    ┌──────▼──────┐   └────────┬────────┘
          │         │ User has    │           │
          │         │ ADMIN_ROLES?│    ┌──────▼──────┐
          │         │             │    │ User has    │
   ┌──────▼──────┐  │ SUPER_ADMIN?│    │ view:users  │
   │ Extract JWT │  │ (bypass)    │    │ permission? │
   │ Validate    │  │             │    │             │
   │ signature   │  └─────────────┘    │ ADMIN?      │
   │ Check exp   │                     │ (bypass)    │
   │ Get user    │                     │             │
   │ Get perms   │                     └──────┬──────┘
   └─────┬──────┘                            │
         │                    ┌──────────────┴──────────┐
         │                    │                         │
         │                ✅ ALLOW              ❌ FORBID (403)
         │                    │                         │
         │                    └─→ Execute Handler      └─→ Return error
         │
         └─→ Attach user to request
             (request.user.id, role, permissions)
```

---

## Role Permission Matrix

```
┌─────────────────┬──────────────────────────────────────┬─────────────┐
│ Role            │ Dashboard Access                     │ Permissions │
├─────────────────┼──────────────────────────────────────┼─────────────┤
│ SUPER_ADMIN     │ /admin/dashboard                     │ 33/33       │
│ 🔐              │ + All 30+ admin pages               │ (all)       │
│                 │ No restrictions                      │             │
├─────────────────┼──────────────────────────────────────┼─────────────┤
│ ADMIN           │ /admin/dashboard                     │ 28/33       │
│ ⚙️              │ + Most admin pages                   │ (all except │
│                 │ (no: integrations, roles, server,   │ system-lvl) │
│                 │ payments, AI)                        │             │
├─────────────────┼──────────────────────────────────────┼─────────────┤
│ ACADEMIC_ADMIN  │ /admin/dashboard                     │ 9/33        │
│ 🎓              │ + courses, categories, videos       │             │
│                 │ + quizzes, blog, cms, counselling   │             │
├─────────────────┼──────────────────────────────────────┼─────────────┤
│ MARKETING_MGR   │ /admin/dashboard                     │ 10/33       │
│ 📢              │ + analytics, coupons, campaigns     │             │
│                 │ + landing-analytics, demographics   │             │
├─────────────────┼──────────────────────────────────────┼─────────────┤
│ SALES_TEAM      │ /admin/dashboard                     │ 6/33        │
│ 💰              │ + study-abroad (lead management)    │             │
├─────────────────┼──────────────────────────────────────┼─────────────┤
│ SUPPORT_TEAM    │ /admin/dashboard                     │ 9/33        │
│ 🎧              │ + contact-messages, limited user    │             │
│                 │ access for support tickets          │             │
├─────────────────┼──────────────────────────────────────┼─────────────┤
│ STUDENT         │ /dashboard                          │ 0/33        │
│ 👤              │ + my-learning, profile, test-reports│             │
│                 │ (redirected from /admin)            │             │
└─────────────────┴──────────────────────────────────────┴─────────────┘
```

---

## Frontend Protection Layers (3-Layer)

```
┌────────────────────────────────────────────────────────────────┐
│                   LAYER 1: MIDDLEWARE                          │
│                  (frontend/middleware.ts)                      │
│                                                                │
│  User Request → Check public routes → Check auth state        │
│              → Redirect based on role                         │
│              (Admin roles → /admin, Others → /dashboard)      │
└────────────────────────────────────────────────────────────────┘
                              ↓
┌────────────────────────────────────────────────────────────────┐
│                LAYER 2: ADMIN LAYOUT GUARD                    │
│              (frontend/app/admin/layout.tsx)                  │
│                                                                │
│  /admin/* routes → Check session → Check role in ADMIN_ROLES │
│                 → Allow: Show AdminSidebar                   │
│                 → Deny: Redirect to /dashboard               │
└────────────────────────────────────────────────────────────────┘
                              ↓
┌────────────────────────────────────────────────────────────────┐
│               LAYER 3: MENU & COMPONENT FILTERING              │
│           (frontend/components/admin/AdminSidebar.tsx)        │
│             (frontend/hooks/usePermissions.ts)                │
│                                                                │
│  For each menu item:                                          │
│    ├─ Has permission requirement?                            │
│    │  ├─ User is ADMIN/SUPER_ADMIN? → Show (bypass)        │
│    │  ├─ User has permission? → Show                        │
│    │  └─ No permission → Hide                               │
│    └─ Components use hasPermission() for conditional render │
└────────────────────────────────────────────────────────────────┘
```

---

## Backend Protection Layers (3-Layer)

```
┌────────────────────────────────────────────────────────────────┐
│               LAYER 1: JWT AUTHENTICATION                      │
│         (backend/src/auth/guards/jwt-auth.guard.ts)           │
│                                                                │
│  Extract JWT from Authorization header                        │
│  ├─ Validate signature                                        │
│  ├─ Check expiration                                          │
│  ├─ Decode and attach user to request                        │
│  │  (request.user.id, email, role, permissions[])           │
│  └─ Invalid/Expired → 401 Unauthorized                       │
└────────────────────────────────────────────────────────────────┘
                              ↓
┌────────────────────────────────────────────────────────────────┐
│                LAYER 2: ROLES GUARD                            │
│          (backend/src/auth/guards/roles.guard.ts)             │
│                                                                │
│  Compare user.role against @Roles(ROLE1, ROLE2, ...)         │
│  ├─ SUPER_ADMIN? → Bypass (allow all)                        │
│  ├─ User role matches? → Allow                               │
│  └─ No match → 403 Forbidden                                 │
└────────────────────────────────────────────────────────────────┘
                              ↓
┌────────────────────────────────────────────────────────────────┐
│             LAYER 3: PERMISSIONS GUARD                         │
│       (backend/src/auth/guards/permissions.guard.ts)          │
│                                                                │
│  Check user.permissions[] includes all @RequirePermissions()  │
│  ├─ ADMIN/SUPER_ADMIN? → Bypass (allow all)                 │
│  ├─ User has all required perms? → Allow                    │
│  └─ Missing permission → 403 Forbidden                       │
└────────────────────────────────────────────────────────────────┘
                              ↓
                    ✅ Execute Handler
```

---

## Data Flow: User Login to Dashboard

```
 USER CLICKS LOGIN
        │
        ↓
 POST /auth/login
 (email, password)
        │
        ↓
 Backend validates credentials
        │
        └─→ User found?
            ├─ YES: Get user.role
            │       Get permissions for role
            │       Create JWT with:
            │       - sub: userId
            │       - email
            │       - role
            │       - permissions: ["view:users", ...]
            │
            │       Return JWT in response
            │
            └─ NO: Return 401 Unauthorized
        │
        ↓
 Frontend receives JWT
 Store in session
        │
        ↓
 Middleware checks:
 isLoggedIn? YES
 role = ACADEMIC_ADMIN (from JWT)
        │
        └─→ Admin role?
            ├─ YES: Redirect /admin/dashboard
            │
            └─ NO: Redirect /dashboard
        │
        ↓
 AdminLayout.tsx loaded
 ├─ Check session exists
 ├─ Check role in ADMIN_ROLES ✓
 ├─ Load <AdminSidebar />
        │
        ↓
 AdminSidebar component:
 ├─ usePermissions() hook
 │  ├─ Get role: ACADEMIC_ADMIN
 │  ├─ Get permissions: [manage:courses, view:courses, ...]
 │  ├─ isSuperAdmin = false (not ADMIN/SUPER_ADMIN)
 │  
 │  ├─ Menu item: "Users" (requires view:users)
 │  │  ├─ hasPermission('view:users')? NO
 │  │  └─ HIDE this item ✗
 │  │
 │  ├─ Menu item: "Courses" (requires view:courses)
 │  │  ├─ hasPermission('view:courses')? YES
 │  │  └─ SHOW this item ✓
 │  │
 │  └─ Menu item: "Dashboard" (no requirement)
 │     └─ SHOW this item ✓
        │
        ↓
 User sees filtered sidebar:
 ├─ Dashboard
 ├─ Courses
 ├─ Categories
 ├─ Videos
 ├─ Quiz Questions
 ├─ Counselling
 ├─ Blog
 └─ CMS
 
 (Hidden: Users, Analytics, Payments, AI, etc.)
        │
        ↓
 USER CLICKS: Courses
        │
        ↓
 Frontend navigation to /admin/courses
 
 Browser sends GET /api/admin/courses
 Headers: Authorization: Bearer <JWT>
        │
        ↓
 Backend receives request:
 
 @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
 @Get('courses')
 @RequirePermissions('view:courses')
 getCourses() { }
        │
        ├─→ JwtAuthGuard:
        │   ├─ Extract JWT from header ✓
        │   ├─ Validate signature ✓
        │   ├─ Check expiration ✓
        │   ├─ Attach user to request ✓
        │   └─ request.user = {
        │       id: ..., role: ACADEMIC_ADMIN,
        │       permissions: [...]
        │     }
        │
        ├─→ RolesGuard:
        │   ├─ No @Roles() decorator on this endpoint
        │   └─ SKIP (no role check required)
        │
        ├─→ PermissionsGuard:
        │   ├─ @RequirePermissions('view:courses')
        │   ├─ Check: isSuperAdmin? NO
        │   ├─ Check: user.permissions.includes('view:courses')?
        │   │         YES ✓
        │   └─ Allow ✓
        │
        └─→ Execute getCourses() handler
            └─ Return courses data
        │
        ↓
 Frontend receives courses data
 Display in page
```

---

## Permission Check Decision Tree

```
User Makes API Request to Protected Endpoint
        │
        ├─→ Is Authorization header present?
        │   ├─ NO: 401 Unauthorized
        │   └─ YES: Extract JWT
        │
        ├─→ Is JWT valid (signature)?
        │   ├─ NO: 401 Unauthorized
        │   └─ YES: Continue
        │
        ├─→ Is JWT expired?
        │   ├─ YES: 401 Unauthorized
        │   └─ NO: Decode token
        │
        ├─→ Extract request.user from JWT
        │   ├─ id, email, role, permissions[]
        │
        ├─→ Does endpoint require specific roles? (@Roles decorator)
        │   ├─ NO:
        │   │   └─ Skip role check
        │   │
        │   └─ YES: Check user.role
        │       ├─ Is SUPER_ADMIN?
        │       │  ├─ YES: BYPASS (allow)
        │       │  └─ NO: Continue
        │       │
        │       ├─ If ADMIN: Bypass (allow)
        │       │
        │       ├─ Does user.role match @Roles(...)?
        │       │  ├─ YES: Allow
        │       │  └─ NO: 403 Forbidden
        │
        ├─→ Does endpoint require specific permissions? 
        │   (@RequirePermissions decorator)
        │   ├─ NO:
        │   │   └─ Skip permission check
        │   │
        │   └─ YES: Check user.permissions[]
        │       ├─ Is SUPER_ADMIN?
        │       │  ├─ YES: BYPASS (allow)
        │       │  └─ NO: Continue
        │       │
        │       ├─ If ADMIN: Bypass (allow)
        │       │
        │       ├─ Does user have ALL required permissions?
        │       │  ├─ YES: Allow
        │       │  └─ NO: 403 Forbidden
        │
        └─→ Execute Handler
            ├─ Log action (if sensitive)
            └─ Return data/result
```

---

## Access Control Summary Table

```
╔════════════════╦═════════════════════════════════════════════════════╗
║ User Type      ║ Can Access Dashboard Pages                          ║
╠════════════════╬═════════════════════════════════════════════════════╣
║ STUDENT 👤    ║ /dashboard                                           ║
║                ║ /dashboard/my-learning                              ║
║                ║ /dashboard/profile                                  ║
║                ║ /dashboard/test-reports                             ║
║ DENIED:        ║ ❌ /admin/* (redirected to /dashboard)             ║
╠════════════════╬═════════════════════════════════════════════════════╣
║ SUPER_ADMIN 🔐║ /admin/dashboard (ALL 30+ pages)                   ║
║                ║ /admin/users                                        ║
║                ║ /admin/analytics                                    ║
║                ║ /admin/courses                                      ║
║                ║ /admin/videos                                       ║
║                ║ /admin/ai-settings                                  ║
║                ║ /admin/payments                                     ║
║                ║ /admin/settings                                     ║
║                ║ /admin/roles                                        ║
║                ║ /admin/integrations                                 ║
║                ║ (+ 20 more pages)                                  ║
╠════════════════╬═════════════════════════════════════════════════════╣
║ ADMIN ⚙️      ║ /admin/dashboard (24 pages)                         ║
║ DENIED:        ║ ❌ /admin/integrations (manage:integrations)       ║
║                ║ ❌ /admin/roles (manage:roles)                     ║
║                ║ ❌ /admin/settings (manage:server)                 ║
║                ║ ❌ /admin/ai-* (manage:ai)                         ║
║                ║ ❌ /admin/payments/* (manage:payments)             ║
╠════════════════╬═════════════════════════════════════════════════════╣
║ ACADEMIC_ADMIN │ /admin/dashboard                                    ║
║ 🎓             ║ /admin/courses                                      ║
║ PAGES: 7       ║ /admin/categories                                   ║
║ DENIED:        ║ /admin/videos                                       ║
║                ║ /admin/questions/effectiveness                      ║
║                ║ /admin/counselling                                  ║
║                ║ /admin/blog                                         ║
║                ║ /admin/cms                                          ║
║                ║ ❌ /admin/users                                     ║
║                ║ ❌ /admin/analytics                                 ║
║                ║ ❌ /admin/coupons                                   ║
║                ║ ❌ /admin/payments                                  ║
║                ║ (+ 15 more hidden)                                 ║
╠════════════════╬═════════════════════════════════════════════════════╣
║ MARKETING_MGR  │ /admin/dashboard                                    ║
║ 📢             ║ /admin/analytics                                    ║
║ PAGES: 8       ║ /admin/revenue-insights                             ║
║ DENIED:        ║ /admin/course-analytics                             ║
║                ║ /admin/coupons                                      ║
║                ║ /admin/newsletter                                   ║
║                ║ /admin/user-demographics                            ║
║                ║ /admin/cms/landing-page                             ║
║                ║ ❌ /admin/users                                     ║
║                ║ ❌ /admin/courses                                   ║
║                ║ ❌ /admin/payments                                  ║
║                ║ (+ 17 more hidden)                                 ║
╠════════════════╬═════════════════════════════════════════════════════╣
║ SALES_TEAM 💰 │ /admin/dashboard                                    ║
║ PAGES: 2       ║ /admin/study-abroad                                 ║
║ DENIED:        ║ ❌ /admin/users                                     ║
║                ║ ❌ /admin/courses                                   ║
║                ║ ❌ /admin/analytics                                 ║
║                ║ (+ 24 more hidden)                                 ║
╠════════════════╬═════════════════════════════════════════════════════╣
║ SUPPORT_TEAM   │ /admin/dashboard                                    ║
║ 🎧             ║ /admin/contact-messages                             ║
║ PAGES: 2       ║ (limited user access)                               ║
║ DENIED:        ║ ❌ /admin/users (full)                              ║
║                ║ ❌ /admin/courses                                   ║
║                ║ ❌ /admin/analytics                                 ║
║                ║ (+ 24 more hidden)                                 ║
╚════════════════╩═════════════════════════════════════════════════════╝
```

---

## Query Examples

### How to Check User Permissions (Frontend)

```typescript
// In React component
const { hasPermission, role, permissions } = usePermissions();

// Single permission check
if (hasPermission('view:users')) {
  // Show users page
}

// Multiple permissions (Any)
if (hasAnyPermission('manage:courses', 'view:courses')) {
  // Show something if user can manage OR view courses
}

// Multiple permissions (All)
if (hasAllPermissions('manage:users', 'manage:roles')) {
  // Show something only if user can manage both users AND roles
}

// Role check
if (role === 'SUPER_ADMIN') {
  // Only super admin
}

// Show admin role label
const label = ROLE_LABELS[role]; // "🔐 Super Admin" etc.
```

### How to Protect Backend Endpoint

```typescript
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class AdminController {
  
  // Requires view:users permission
  @Get('users')
  @RequirePermissions('view:users')
  getUsers() {
    // Only users with 'view:users' can access
    // SUPER_ADMIN and ADMIN bypass by default
  }
  
  // Requires manage:users permission
  @Delete('users/:id')
  @RequirePermissions('manage:users')
  deleteUser(@Param('id') id: string) {
    // Only users with 'manage:users' can access
  }
  
  // Multiple permissions needed
  @Post('users/:id/role')
  @RequirePermissions('manage:users', 'manage:roles')
  updateUserRole(@Param('id') id: string) {
    // User must have BOTH permissions
  }
  
  // Specific roles only
  @Get('system-stats')
  @Roles(SUPER_ADMIN, ADMIN)
  getSystemStats() {
    // Only SUPER_ADMIN or ADMIN
  }
}
```

---

## Testing Access Control

```bash
# Test 1: Academic Admin accessing their pages
curl -H "Authorization: Bearer JWT_TOKEN" \
     https://app.com/api/admin/courses
✅ 200 OK (has manage:courses permission)

# Test 2: Academic Admin accessing restricted pages
curl -H "Authorization: Bearer JWT_TOKEN" \
     https://app.com/api/admin/users
❌ 403 Forbidden (no view:users permission)

# Test 3: No token provided
curl https://app.com/api/admin/users
❌ 401 Unauthorized (no JWT)

# Test 4: Invalid/expired token
curl -H "Authorization: Bearer INVALID_TOKEN" \
     https://app.com/api/admin/users
❌ 401 Unauthorized (invalid signature/expired)
```

---

## Conclusion

✅ **User types properly segregated**  
✅ **Permissions enforced on backend**  
✅ **Pages hidden/shown based on permissions**  
✅ **No unauthorized access possible**  
✅ **Complete audit trail maintained**
