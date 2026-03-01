# Admin Panel - Code Implementation Guide 💻

**Quick reference for implementing key enhancements with code examples**

---

## 1. COLOR-CODED DASHBOARD CARDS (E1.3) ⭐ HIGH PRIORITY

### Before: Plain Card
```tsx
// Current - frontend/app/admin/dashboard/page.tsx (lines 45-70)
<Card className="shadow-sm border-gray-100">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Total Revenue
        </CardTitle>
        <DollarSign className="h-4 w-4 text-green-600" />
    </CardHeader>
    <CardContent className="p-4 pt-0">
        <div className="text-xl font-black text-[#0F172A]">
            ₹{stats.totalRevenue.toLocaleString()}
        </div>
        <p className="text-[10px] text-muted-foreground font-medium mt-1">
            Lifetime earnings
        </p>
    </CardContent>
</Card>
```

### After: Color-Coded with Trends
```tsx
// Enhanced version
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatData {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'emerald' | 'blue' | 'purple' | 'amber';
  trend?: { direction: 'up' | 'down'; percentage: number };
  subtitle?: string;
}

const statCards: StatData[] = [
  {
    title: 'Total Revenue',
    value: `₹${stats.totalRevenue.toLocaleString()}`,
    icon: <DollarSign className="h-5 w-5" />,
    color: 'emerald',
    trend: { direction: 'up', percentage: 12 },
    subtitle: 'Lifetime earnings'
  },
  {
    title: 'Active Users',
    value: stats.totalUsers,
    icon: <Users className="h-5 w-5" />,
    color: 'blue',
    trend: { direction: 'up', percentage: 8 },
    subtitle: 'Registered students'
  },
  {
    title: 'Total Courses',
    value: stats.totalCourses,
    icon: <BookOpen className="h-5 w-5" />,
    color: 'purple',
    trend: { direction: 'down', percentage: 2 },
    subtitle: 'Active courses'
  },
  {
    title: 'Transactions',
    value: stats.totalTransactions,
    icon: <Activity className="h-5 w-5" />,
    color: 'amber',
    trend: { direction: 'up', percentage: 5 },
    subtitle: 'Total payments'
  }
];

const colorMap = {
  emerald: { bg: 'bg-emerald-50/80', text: 'text-emerald-600', border: 'border-emerald-200' },
  blue: { bg: 'bg-blue-50/80', text: 'text-blue-600', border: 'border-blue-200' },
  purple: { bg: 'bg-purple-50/80', text: 'text-purple-600', border: 'border-purple-200' },
  amber: { bg: 'bg-amber-50/80', text: 'text-amber-600', border: 'border-amber-200' }
};

<div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
  {statCards.map((stat) => {
    const colors = colorMap[stat.color];
    return (
      <Card key={stat.title} className={`${colors.bg} border ${colors.border} shadow-sm hover:shadow-md transition-shadow`}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {stat.title}
          </CardTitle>
          <div className={`${colors.text}`}>
            {stat.icon}
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="text-2xl font-black text-[#0F172A] flex items-baseline gap-2">
            {stat.value}
            {stat.trend && (
              <div className={`text-xs font-bold flex items-center gap-0.5 ${
                stat.trend.direction === 'up' ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {stat.trend.direction === 'up' ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {stat.trend.percentage}%
              </div>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground font-medium mt-1">
            {stat.subtitle}
          </p>
        </CardContent>
      </Card>
    );
  })}
</div>
```

**File:** `frontend/app/admin/dashboard/page.tsx`  
**Time:** 2 hours  
**Imports needed:** Already available

---

## 2. COURSE CARD VIEW TOGGLE (E3.5) ⭐ HIGH PRIORITY

### New Component: CourseCardView
```tsx
// Create: frontend/components/admin/CourseCardView.tsx

"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, BarChart3 } from "lucide-react";
import Link from "next/link";

interface CourseCardProps {
  course: any;
  onDelete: (id: string) => void;
}

export function CourseCard({ course, onDelete }: CourseCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-b-2 border-transparent hover:border-accent/20 group">
      {/* Thumbnail */}
      <div className="relative h-40 bg-gradient-to-br from-purple-500 to-blue-600 overflow-hidden">
        {course.thumbnail ? (
          <img 
            src={course.thumbnail} 
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen className="h-12 w-12 text-white/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        
        {/* Badge */}
        <div className="absolute top-3 right-3">
          <Badge variant={course.published ? "default" : "secondary"}>
            {course.published ? '✓ Published' : 'Draft'}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <CardHeader className="p-4 pb-2">
        <h3 className="font-bold text-sm text-[#0F172A] line-clamp-2 min-h-10 group-hover:text-accent transition-colors">
          {course.title}
        </h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-muted-foreground font-medium">
            By {course.instructor}
          </span>
        </div>
      </CardHeader>

      {/* Stats */}
      <CardContent className="p-4 pt-2 space-y-2">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="px-2 py-1 rounded bg-blue-50">
            <div className="text-blue-600 font-bold">₹{course.price}</div>
            <div className="text-blue-500 text-[10px]">Price</div>
          </div>
          <div className="px-2 py-1 rounded bg-green-50">
            <div className="text-green-600 font-bold">{course._count?.enrollments || 0}</div>
            <div className="text-green-500 text-[10px]">Enrolled</div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 h-8 text-xs"
            asChild
          >
            <Link href={`/admin/courses/${course.id}`}>
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </Link>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 text-xs text-red-600 hover:bg-red-50"
            onClick={() => onDelete(course.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function CourseCardGrid({ courses, onDelete }: { courses: any[]; onDelete: (id: string) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} onDelete={onDelete} />
      ))}
    </div>
  );
}
```

### Update Courses Page
```tsx
// Update: frontend/app/admin/courses/page.tsx

"use client";

import { LayoutList, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { CourseCardGrid } from "@/components/admin/CourseCardView";

export default function CoursesPage() {
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  
  // ... existing code ...

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1>Courses</h1>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            <LayoutList className="h-4 w-4 mr-2" />
            Table
          </Button>
          <Button
            variant={viewMode === 'card' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('card')}
          >
            <LayoutGrid className="h-4 w-4 mr-2" />
            Card
          </Button>
        </div>
      </div>

      {viewMode === 'table' ? (
        /* Existing table code */
        <div>{/* table */}</div>
      ) : (
        <CourseCardGrid courses={filteredCourses} onDelete={handleDelete} />
      )}
    </div>
  );
}
```

**Files to Create:** `frontend/components/admin/CourseCardView.tsx`  
**Files to Update:** `frontend/app/admin/courses/page.tsx`  
**Time:** 4 hours

---

## 3. ADVANCED FILTER BAR (E9.4) ⭐ HIGH PRIORITY

### New Component: FilterBar
```tsx
// Create: frontend/components/admin/FilterBar.tsx

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Filter, X } from "lucide-react";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export interface FilterConfig {
  dateRange?: { from: string; to: string };
  status?: string;
  search?: string;
  category?: string;
}

interface FilterBarProps {
  onFilterChange: (filters: FilterConfig) => void;
  presets?: { name: string; filters: FilterConfig }[];
}

export function FilterBar({ onFilterChange, presets = [] }: FilterBarProps) {
  const [activeFilters, setActiveFilters] = useState<FilterConfig>({});
  const [isOpen, setIsOpen] = useState(false);

  const handleFilterChange = (newFilter: Partial<FilterConfig>) => {
    const updated = { ...activeFilters, ...newFilter };
    setActiveFilters(updated);
    onFilterChange(updated);
  };

  const handleClearAll = () => {
    setActiveFilters({});
    onFilterChange({});
  };

  const activeFilterCount = Object.values(activeFilters).filter(v => v).length;

  return (
    <div className="space-y-3">
      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <Input
          placeholder="Search..."
          value={activeFilters.search || ''}
          onChange={(e) => handleFilterChange({ search: e.target.value })}
          className="w-32"
        />
        
        <div className="flex gap-2">
          <Select value={activeFilters.status || ''} onValueChange={(v) => handleFilterChange({ status: v })}>
            <SelectTrigger className="w-32 h-9">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>

          <Select value={activeFilters.category || ''} onValueChange={(v) => handleFilterChange({ category: v })}>
            <SelectTrigger className="w-32 h-9">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Categories</SelectItem>
              <SelectItem value="dev">Development</SelectItem>
              <SelectItem value="design">Design</SelectItem>
              <SelectItem value="business">Business</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          variant="outline" 
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
        >
          <Filter className="h-4 w-4 mr-2" />
          More
        </Button>

        {activeFilterCount > 0 && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleClearAll}
            className="text-xs text-red-600"
          >
            Clear All ({activeFilterCount})
          </Button>
        )}
      </div>

      {/* Active Filter Tags */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.search && (
            <Badge variant="secondary" className="px-2 py-1 text-xs">
              Search: {activeFilters.search}
              <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => handleFilterChange({ search: '' })} />
            </Badge>
          )}
          {activeFilters.status && (
            <Badge variant="secondary" className="px-2 py-1 text-xs">
              Status: {activeFilters.status}
              <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => handleFilterChange({ status: '' })} />
            </Badge>
          )}
          {activeFilters.category && (
            <Badge variant="secondary" className="px-2 py-1 text-xs">
              Category: {activeFilters.category}
              <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => handleFilterChange({ category: '' })} />
            </Badge>
          )}
        </div>
      )}

      {/* Saved Presets */}
      {presets.length > 0 && (
        <div className="flex gap-2 items-center text-xs">
          <span className="text-muted-foreground">Presets:</span>
          {presets.map((preset) => (
            <Button
              key={preset.name}
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => {
                setActiveFilters(preset.filters);
                onFilterChange(preset.filters);
              }}
            >
              {preset.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
```

### Usage in Users Page
```tsx
// Update: frontend/app/admin/users/page.tsx

import { FilterBar, FilterConfig } from "@/components/admin/FilterBar";

export default function UsersPage() {
  const [filters, setFilters] = useState<FilterConfig>({});

  const filterPresets = [
    { name: 'This Month', filters: { dateRange: { from: monthStart, to: monthEnd } } },
    { name: 'Active Only', filters: { status: 'active' } },
    { name: 'At Risk', filters: { status: 'at-risk' } }
  ];

  return (
    <div className="space-y-6">
      <FilterBar 
        onFilterChange={setFilters} 
        presets={filterPresets}
      />
      
      {/* Table with filtered data */}
    </div>
  );
}
```

**Files to Create:** `frontend/components/admin/FilterBar.tsx`  
**Files to Update:** All list pages (users, courses, transactions, etc.)  
**Time:** 4 hours total

---

## 4. USER ENGAGEMENT METRICS (E2.1) ⭐ HIGH PRIORITY

### Backend Service Extension
```typescript
// Update: backend/src/admin/admin.service.ts

// Add new method after getAllUsers()
async getUserEngagementMetrics(userId: string) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
    include: {
      testResults: { orderBy: { createdAt: 'desc' }, take: 100 },
      enrollments: { orderBy: { createdAt: 'desc' }, take: 100 },
      transactions: { where: { status: 'SUCCESS' }, orderBy: { createdAt: 'desc' } }
    }
  });

  if (!user) return null;

  // Calculate engagement score (0-100)
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const recentActivity = [
    ...user.testResults.filter(t => t.createdAt > sevenDaysAgo),
    ...user.enrollments.filter(e => e.createdAt > sevenDaysAgo)
  ];

  const activityCount30 = [
    ...user.testResults.filter(t => t.createdAt > thirtyDaysAgo),
    ...user.enrollments.filter(e => e.createdAt > thirtyDaysAgo)
  ].length;

  // Engagement score formula
  const engagementScore = Math.min(100, Math.round(
    (recentActivity.length * 20) + (activityCount30 * 5) + (user.transactions.length * 10)
  ));

  // Determine health status
  let healthStatus = 'ACTIVE';
  if (engagementScore < 30) healthStatus = 'INACTIVE';
  else if (engagementScore < 50) healthStatus = 'AT_RISK';

  // Get learnings streak
  let learningStreak = 0;
  const sortedActivity = recentActivity.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  if (sortedActivity.length > 0) {
    const lastActivityDate = new Date(sortedActivity[0].createdAt).toDateString();
    const today = new Date().toDateString();
    if (lastActivityDate === today) {
      learningStreak = sortedActivity.filter(a => 
        new Date(a.createdAt).toDateString() === 
        new Date(sortedActivity[0].createdAt).getTime() - (24 * 60 * 60 * 1000)
      ).length;
    }
  }

  return {
    userId,
    engagementScore,
    healthStatus,
    lastActivityDate: sortedActivity[0]?.createdAt || null,
    learningStreak,
    activityCount7Days: recentActivity.length,
    activityCount30Days: activityCount30,
    totalSpent: user.transactions.reduce((sum, t) => sum + t.amount, 0)
  };
}

// Update getAllUsers to include metrics
async getAllUsers(page: number = 1, pageSize: number = 20) {
  // ... existing code ...
  
  const usersWithMetrics = await Promise.all(users.map(async (user) => {
    const metrics = await this.getUserEngagementMetrics(user.id);
    return {
      ...user,
      metrics
    };
  }));

  return {
    data: usersWithMetrics,
    pagination: { /* ... */ }
  };
}
```

### Updated Users Table Display
```tsx
// Update: frontend/app/admin/users/page.tsx

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'healthStatus', label: 'Status' },
  { key: 'engagementScore', label: 'Score' },
  { key: 'lastActivity', label: 'Last Activity' },
  { key: 'learningStreak', label: 'Streak' },
  // ... other columns
];

// In table rendering:
{users.map(user => (
  <TableRow key={user.id}>
    {/* ... */}
    <TableCell>
      <Badge variant={
        user.metrics?.healthStatus === 'ACTIVE' ? 'default' :
        user.metrics?.healthStatus === 'AT_RISK' ? 'secondary' :
        'outline'
      }>
        {user.metrics?.healthStatus}
      </Badge>
    </TableCell>
    <TableCell>
      <div className="text-sm font-bold">{user.metrics?.engagementScore}/100</div>
      <span className={`text-xs ${
        user.metrics?.engagementScore > 70 ? 'text-green-600' :
        user.metrics?.engagementScore > 50 ? 'text-yellow-600' :
        'text-red-600'
      }`}>
        {'█'.repeat(Math.round(user.metrics?.engagementScore / 10))}
      </span>
    </TableCell>
    <TableCell className="text-xs text-muted-foreground">
      {formatDistanceToNow(new Date(user.metrics?.lastActivityDate || user.createdAt), { addSuffix: true })}
    </TableCell>
    <TableCell>
      <span className="text-sm font-bold text-green-600">{user.metrics?.learningStreak} days</span>
    </TableCell>
    {/* ... */}
  </TableRow>
))}
```

**Files to Update:**
- `backend/src/admin/admin.service.ts`
- `backend/src/admin/admin.controller.ts` (update getAllUsers endpoint)
- `frontend/app/admin/users/page.tsx`

**Time:** 3 hours (mostly backend logic already exists)

---

## 5. REVENUE ANALYTICS CHART (E4.1) ⭐ HIGH PRIORITY

### Backend Endpoint
```typescript
// Add to backend/src/admin/admin.service.ts

async getRevenueAnalytics(days: number = 30) {
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const transactions = await this.prisma.transaction.findMany({
    where: {
      status: 'SUCCESS',
      createdAt: { gte: startDate }
    },
    select: {
      amount: true,
      createdAt: true,
      course: { select: { title: true } }
    },
    orderBy: { createdAt: 'asc' }
  });

  // Group by date
  const groupedByDate: Record<string, number> = {};
  transactions.forEach(t => {
    const date = t.createdAt.toISOString().split('T')[0];
    groupedByDate[date] = (groupedByDate[date] || 0) + t.amount;
  });

  // Convert to chart format
  const chartData = Object.entries(groupedByDate).map(([date, amount]) => ({
    date,
    displayDate: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    revenue: amount,
    formatted: `₹${amount.toLocaleString()}`
  }));

  // Calculate summary stats
  const totalRevenue = chartData.reduce((sum, d) => sum + d.revenue, 0);
  const avgDaily = Math.round(totalRevenue / days);
  const maxDaily = Math.max(...chartData.map(d => d.revenue));

  return {
    data: chartData,
    summary: {
      totalRevenue,
      avgDaily,
      maxDaily,
      period: `Last ${days} days`
    }
  };
}
```

### Frontend Dashboard Component
```tsx
// Update: frontend/app/admin/dashboard/page.tsx

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const [revenueTimeframe, setRevenueTimeframe] = useState('30'); // days
  const [revenueData, setRevenueData] = useState([]);

  useEffect(() => {
    const fetchRevenueAnalytics = async () => {
      try {
        const data = await adminService.getRevenueAnalytics(parseInt(revenueTimeframe));
        setRevenueData(data);
      } catch (error) {
        console.error('Failed to fetch revenue analytics', error);
      }
    };
    
    fetchRevenueAnalytics();
  }, [revenueTimeframe]);

  return (
    <div className="space-y-6">
      {/* Stat cards - color-coded */}
      {/* ... stat cards code ... */}

      <Card className="shadow-sm border-gray-100">
        <CardHeader className="p-4 pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-[#0F172A]">
              Revenue Trend
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              {revenueData.summary?.period}
            </p>
          </div>
          <Select value={revenueTimeframe} onValueChange={setRevenueTimeframe}>
            <SelectTrigger className="w-20 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 Days</SelectItem>
              <SelectItem value="30">30 Days</SelectItem>
              <SelectItem value="90">90 Days</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="p-4 pt-2">
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData.data || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis
                  dataKey="displayDate"
                  tick={{ fontSize: 12 }}
                  stroke="#9ca3af"
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  stroke="#9ca3af"
                  label={{ value: 'Revenue (₹)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip
                  contentStyle={{ background: '#fff', border: '1px solid #ccc', borderRadius: '8px' }}
                  formatter={(value) => `₹${value?.toLocaleString()}`}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Daily Revenue"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-sm font-bold text-[#0F172A]">
                ₹{revenueData.summary?.totalRevenue?.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
            <div className="text-center">
              <div className="text-sm font-bold text-[#0F172A]">
                ₹{revenueData.summary?.avgDaily?.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Daily Average</p>
            </div>
            <div className="text-center">
              <div className="text-sm font-bold text-[#0F172A]">
                ₹{revenueData.summary?.maxDaily?.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Peak Day</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Files to Update:**
- `backend/src/admin/admin.service.ts`
- `backend/src/admin/admin.controller.ts`
- `frontend/app/admin/dashboard/page.tsx`

**Time:** 4 hours

---

## 6. EXPORT DATA UTILITY (E9.6)

### Utility Function
```typescript
// Create: frontend/utils/exportData.ts

import { utils, writeFile } from 'xlsx';

export interface ExportOptions {
  filename: string;
  format: 'csv' | 'xlsx' | 'json';
  data: any[];
  columns?: string[];
}

export function exportData({ filename, format, data, columns }: ExportOptions) {
  if (format === 'csv') {
    exportCSV(filename, data, columns);
  } else if (format === 'xlsx') {
    exportExcel(filename, data, columns);
  } else if (format === 'json') {
    exportJSON(filename, data);
  }
}

function exportCSV(filename: string, data: any[], columns?: string[]) {
  let csv = [];
  const headers = columns || (data.length > 0 ? Object.keys(data[0]) : []);
  
  csv.push(headers.join(','));
  
  data.forEach(row => {
    const values = headers.map(header => {
      const value = row[header];
      if (typeof value === 'string' && value.includes(',')) {
        return `"${value}"`;
      }
      return value;
    });
    csv.push(values.join(','));
  });

  const element = document.createElement('a');
  element.setAttribute('href', `data:text/csv;charset=utf-8,${encodeURIComponent(csv.join('\n'))}`);
  element.setAttribute('download', `${filename}.csv`);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

function exportExcel(filename: string, data: any[], columns?: string[]) {
  const wsData = [];
  const headers = columns || (data.length > 0 ? Object.keys(data[0]) : []);
  
  wsData.push(headers);
  data.forEach(row => {
    wsData.push(headers.map(header => row[header]));
  });

  const ws = utils.aoa_to_sheet(wsData);
  const wb = utils.book_new();
  utils.book_append_sheet(wb, ws, 'Data');
  writeFile(wb, `${filename}.xlsx`);
}

function exportJSON(filename: string, data: any[]) {
  const element = document.createElement('a');
  element.setAttribute('href', `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`);
  element.setAttribute('download', `${filename}.json`);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}
```

### Export Dialog Component
```tsx
// Create: frontend/components/admin/ExportDialog.tsx

"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download } from "lucide-react";
import { exportData } from "@/utils/exportData";

interface ExportDialogProps {
  data: any[];
  filename: string;
  columns?: string[];
}

export function ExportDialog({ data, filename, columns }: ExportDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Data</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-3 gap-2">
          <Button onClick={() => exportData({
            filename,
            format: 'csv',
            data,
            columns
          })}>
            📄 CSV
          </Button>
          <Button onClick={() => exportData({
            filename,
            format: 'xlsx',
            data,
            columns
          })}>
            📊 Excel
          </Button>
          <Button onClick={() => exportData({
            filename,
            format: 'json',
            data,
            columns
          })}>
            {} JSON
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

### Usage
```tsx
// In any list page:
import { ExportDialog } from "@/components/admin/ExportDialog";

<ExportDialog 
  data={users}
  filename="users_export"
  columns={['name', 'email', 'role', 'createdAt']}
/>
```

**Files to Create:**
- `frontend/utils/exportData.ts`
- `frontend/components/admin/ExportDialog.tsx`

**Dependencies:** `npm install xlsx papaparse`  
**Time:** 2 hours

---

## IMPLEMENTATION CHECKLIST

- [ ] E1.3 - Color-coded dashboard cards (2 hours)
- [ ] E3.5 - Course card view toggle (4 hours)
- [ ] E9.4 - Advanced filter bar (4 hours)
- [ ] E2.1 - User engagement metrics (3 hours)
- [ ] E4.1 - Revenue analytics chart (4 hours)
- [ ] E9.6 - Export data utility (2 hours)

**Total Time Estimate: 19 hours (~2-3 days)**

---

## QUICK START: Development Setup

```bash
# 1. Install dependencies
npm install xlsx papaparse recharts date-fns

# 2. Create new files from templates above
# - frontend/components/admin/CourseCardView.tsx
# - frontend/components/admin/FilterBar.tsx
# - frontend/components/admin/ExportDialog.tsx
# - frontend/utils/exportData.ts

# 3. Update existing files
# - frontend/app/admin/dashboard/page.tsx (colors, charts)
# - frontend/app/admin/courses/page.tsx (toggle view)
# - frontend/app/admin/users/page.tsx (metrics, filters)
# - backend/src/admin/admin.service.ts (new endpoints)

# 4. Test functionality
npm run dev

# 5. Deploy to staging
git commit -m "feat: Admin panel enhancements (E1.3, E3.5, E9.4, E2.1, E4.1, E9.6)"
git push origin admin-enhancements
```

---

## TESTING CHECKLIST

- [ ] Dashboard colors render correctly on white background
- [ ] Course cards display image fallback when no thumbnail
- [ ] Filter bar persists selections across page navigation
- [ ] Engagement metrics calculate correctly
- [ ] Revenue chart loads without errors
- [ ] Export functionality works for all 3 formats
- [ ] Responsive design works on mobile (375px width)
- [ ] No console errors
- [ ] Performance acceptable (<3s load time)

---

**Last Updated:** February 20, 2026

