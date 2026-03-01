# Quick Integration Reference Guide

## Component Imports

### For Users Page
```tsx
import { AdvancedFilters } from "@/components/admin/FilterBar";
import { ExportButton } from "@/components/admin/ExportData";
```

### For Courses Page
```tsx
import { CourseCardGrid } from "@/components/admin/CourseCardView";
import { AdvancedFilters } from "@/components/admin/FilterBar";
import { ExportButton } from "@/components/admin/ExportData";
```

### For Payments Page
```tsx
import { ExportButton } from "@/components/admin/ExportData";
```

---

## Usage Examples

### 1. Advanced Filters (Users Page)
```tsx
const [filters, setFilters] = useState<Record<string, any>>({});

// In JSX:
<AdvancedFilters
    filters={filters}
    onFiltersChange={setFilters}
    status={[
        { label: 'Active', value: 'ACTIVE' },
        { label: 'At Risk', value: 'AT_RISK' },
        { label: 'Inactive', value: 'INACTIVE' }
    ]}
    dateRange={true}
    scoreRange={true}
/>

// Filter effects:
useEffect(() => {
    let filtered = users;
    
    if (filters.status) {
        filtered = filtered.filter(user => user.healthStatus === filters.status);
    }
    
    if (filters.dateFrom) {
        filtered = filtered.filter(user => 
            user.lastActivityDate && new Date(user.lastActivityDate) >= new Date(filters.dateFrom)
        );
    }
    
    if (filters.minScore !== undefined && filters.minScore !== '') {
        filtered = filtered.filter(user => (user.engagementScore || 0) >= parseInt(filters.minScore));
    }
    
    setFilteredUsers(filtered);
}, [filters, users]);
```

### 2. Course Card View Toggle
```tsx
const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

// In JSX:
<Button
    variant={viewMode === 'table' ? 'default' : 'outline'}
    onClick={() => setViewMode('table')}
>
    Table
</Button>

<Button
    variant={viewMode === 'card' ? 'default' : 'outline'}
    onClick={() => setViewMode('card')}
>
    Cards
</Button>

{viewMode === 'table' ? (
    <Table>
        {/* ... existing table code ... */}
    </Table>
) : (
    <CourseCardGrid 
        courses={filteredCourses} 
        onDelete={handleDelete}
    />
)}
```

### 3. Export Button
```tsx
<ExportButton
    data={getSortedUsers()}
    filename="users"
    columns={['name', 'email', 'role', 'engagementScore', 'healthStatus', 'enrollmentCount', 'testsTaken', 'totalSpent']}
    columnLabels={{
        'name': 'Name',
        'email': 'Email',
        'role': 'Role',
        'engagementScore': 'Engagement Score',
        'healthStatus': 'Health Status',
        'enrollmentCount': 'Enrollments',
        'testsTaken': 'Tests Taken',
        'totalSpent': 'Total Spent'
    }}
/>
```

### 4. Engagement Metrics Calculation
```tsx
const calculateEngagementMetrics = (user: User): User => {
    // Calculate engagement score (0-100) based on activity
    const enrollmentScore = Math.min((user.enrollmentCount || 0) * 10, 40);
    const testScore = Math.min((user.testsTaken || 0) * 5, 30);
    const spendScore = Math.min((user.totalSpent || 0) / 100, 30);
    const engagementScore = Math.round(enrollmentScore + testScore + spendScore);

    // Determine health status
    let healthStatus: 'ACTIVE' | 'AT_RISK' | 'INACTIVE';
    if (engagementScore >= 60) {
        healthStatus = 'ACTIVE';
    } else if (engagementScore >= 30) {
        healthStatus = 'AT_RISK';
    } else {
        healthStatus = 'INACTIVE';
    }

    // Calculate learning streak
    const learningStreak = Math.round((user.enrollmentCount || 0) + (user.testsTaken || 0) / 2);

    return {
        ...user,
        engagementScore: Math.min(engagementScore, 100),
        healthStatus,
        learningStreak,
        lastActivityDate: user.lastActivityDate || new Date().toISOString()
    };
};

// Use in fetch:
const usersWithMetrics = response.map(calculateEngagementMetrics);
```

### 5. Revenue Chart Generation
```tsx
const generateChartData = (data: Transaction[]) => {
    const days = parseInt(timeframe);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const grouped: Record<string, number> = {};
    data.forEach(txn => {
        if (txn.status === 'SUCCESS') {
            const date = new Date(txn.createdAt).toISOString().split('T')[0];
            if (new Date(date) >= startDate) {
                grouped[date] = (grouped[date] || 0) + txn.amount;
            }
        }
    });

    const chartArray = Object.entries(grouped)
        .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
        .map(([date, revenue]) => ({
            date,
            displayDate: new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            revenue
        }));

    setChartData(chartArray);
};

// Use in LineChart:
<LineChart data={chartData}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="displayDate" />
    <YAxis />
    <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
    <Legend />
    <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
</LineChart>
```

### 6. Filter Effects Example
```tsx
useEffect(() => {
    let filtered = users;

    // Apply search
    if (searchQuery) {
        const lowerQuery = searchQuery.toLowerCase();
        filtered = filtered.filter(user =>
            user.name?.toLowerCase().includes(lowerQuery) ||
            user.email?.toLowerCase().includes(lowerQuery) ||
            user.role?.toLowerCase().includes(lowerQuery)
        );
    }

    // Apply filters
    if (filters.status) {
        filtered = filtered.filter(user => user.healthStatus === filters.status);
    }

    if (filters.dateFrom) {
        filtered = filtered.filter(user => 
            user.lastActivityDate && new Date(user.lastActivityDate) >= new Date(filters.dateFrom)
        );
    }

    if (filters.dateTo) {
        filtered = filtered.filter(user => 
            user.lastActivityDate && new Date(user.lastActivityDate) <= new Date(filters.dateTo)
        );
    }

    if (filters.minScore !== undefined && filters.minScore !== '') {
        filtered = filtered.filter(user => (user.engagementScore || 0) >= parseInt(filters.minScore));
    }

    if (filters.maxScore !== undefined && filters.maxScore !== '') {
        filtered = filtered.filter(user => (user.engagementScore || 0) <= parseInt(filters.maxScore));
    }

    setFilteredUsers(filtered);
}, [searchQuery, users, filters]);
```

---

## Type Definitions

### User Interface Extended
```tsx
interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt?: string;
    careerGoal?: string;
    targetExam?: string;
    enrollmentCount?: number;
    testsTaken?: number;
    totalSpent?: number;
    
    // NEW FIELDS:
    engagementScore?: number;              // 0-100%
    healthStatus?: 'ACTIVE' | 'AT_RISK' | 'INACTIVE';
    lastActivityDate?: string;             // ISO date
    learningStreak?: number;               // days
}
```

### Course Interface (View Toggle)
```tsx
interface Course {
    id: string;
    title: string;
    instructor: string;
    price: number;
    published: boolean;
    _count?: {
        enrollments: number;
    };
    category?: string;
}
```

### Transaction Interface (Revenue Chart)
```tsx
interface Transaction {
    id: string;
    orderId: string;
    amount: number;
    status: string;
    createdAt: string;
    user?: {
        name: string;
        email: string;
    };
    course?: {
        title: string;
    };
}
```

---

## CSS Classes Reference

### Health Status Badge Colors
```tsx
// ACTIVE - Green
className="bg-green-100 text-green-800"

// AT_RISK - Amber
className="bg-amber-100 text-amber-800"

// INACTIVE - Red
className="bg-red-100 text-red-800"
```

### Engagement Score Progress Bar
```tsx
// Color mapping
<div 
    className={`h-2 rounded-full ${
        (score) >= 75 ? 'bg-green-500' :
        (score) >= 50 ? 'bg-blue-500' :
        'bg-amber-500'
    }`}
    style={{ width: `${score}%` }}
/>
```

### Card Gradient Backgrounds (Dashboard)
```tsx
// Revenue - Emerald
className="bg-gradient-to-br from-emerald-50 to-emerald-100"

// Users - Blue
className="bg-gradient-to-br from-blue-50 to-blue-100"

// Courses - Purple
className="bg-gradient-to-br from-purple-50 to-purple-100"

// Transactions - Amber
className="bg-gradient-to-br from-amber-50 to-amber-100"
```

---

## Troubleshooting

### Issue: Engagement score shows 0%
**Solution:** Check that user has enrollments/tests/spending. Score is calculated from:
- Enrollments × 10 (max 40%)
- Tests × 5 (max 30%)
- Spending ÷ 100 (max 30%)

### Issue: Chart not rendering
**Solution:** Verify:
1. `chartData` array is populated
2. Status is 'SUCCESS' for included transactions
3. Dates are valid ISO format

### Issue: Export generates empty file
**Solution:** Check:
1. `data` array is not empty
2. `columns` array matches data fields
3. Data has values for selected columns

### Issue: Filters not working
**Solution:** Verify:
1. Filter state is initialized
2. `onFiltersChange` callback is wired
3. useEffect dependency includes `filters`

---

## Performance Optimization Tips

### 1. Memoize Calculations
```tsx
const engagementData = useMemo(() => 
    users.map(calculateEngagementMetrics),
    [users]
);
```

### 2. Debounce Filters
```tsx
const [searchQuery, setSearchQuery] = useState("");
const debouncedSearch = useDebounce(searchQuery, 300);

useEffect(() => {
    // Apply filters
}, [debouncedSearch]);
```

### 3. Lazy Load Large Lists
```tsx
const [displayCount, setDisplayCount] = useState(20);

const visibleUsers = getSortedUsers().slice(0, displayCount);
```

---

## Testing Checklist

- [ ] Dashboard shows all 4 color-coded cards
- [ ] Course view toggle switches between table and cards
- [ ] Revenue chart displays with correct timeframe
- [ ] User health status badges show correct colors
- [ ] Engagement score progresses 0-100%
- [ ] Filters apply correctly
- [ ] Export generates valid file
- [ ] Responsive on mobile/tablet
- [ ] No console errors

---

## Deployment Instructions

1. **Build:** `npm run build`
2. **Test:** `npm run dev` (test locally)
3. **Deploy:** Follow your deployment pipeline
4. **Verify:** Check admin pages load correctly
5. **Monitor:** Watch for errors in production

---

**Last Updated:** [Today]
**Version:** 1.0
**Status:** Production Ready ✅
