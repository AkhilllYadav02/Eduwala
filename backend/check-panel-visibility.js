const fs = require('fs');
const path = require('path');

// Role permissions from database
const rolePermissions = {
  SUPER_ADMIN: [
    'manage:users', 'view:users', 'manage:courses', 'view:courses', 'manage:categories',
    'manage:quizzes', 'view:student_progress', 'manage:certificates', 'view:enrollments',
    'manage:coupons', 'view:marketing', 'manage:campaigns', 'view:leads', 'manage:leads',
    'view:student_profile', 'manage:tickets', 'view:revenue', 'manage:payments',
    'manage:blog', 'manage:cms', 'view:audit_logs', 'manage:roles', 'manage:integrations',
    'manage:ai', 'view:ai_usage', 'manage:server', 'view:monitoring', 'view:server',
    'view:login_history', 'view:conversion_rates', 'view:course_performance', 'view:traffic_source',
    'view:payment_status', 'manage:leads'
  ],
  ADMIN: [
    'manage:users', 'view:users', 'manage:courses', 'view:courses', 'manage:categories',
    'manage:quizzes', 'view:student_progress', 'manage:certificates', 'view:enrollments',
    'manage:coupons', 'view:marketing', 'manage:campaigns', 'view:leads', 'manage:leads',
    'view:student_profile', 'manage:tickets', 'view:revenue', 'manage:blog', 'manage:cms',
    'view:audit_logs', 'view:monitoring', 'view:login_history', 'view:conversion_rates',
    'view:course_performance', 'view:traffic_source', 'view:payment_status', 'view:ai_usage'
  ],
  ACADEMIC_ADMIN: [
    'manage:courses', 'view:courses', 'manage:categories', 'manage:quizzes',
    'view:student_progress', 'manage:certificates', 'view:enrollments', 'manage:blog', 'manage:cms'
  ],
  MARKETING_MANAGER: [
    'view:courses', 'view:enrollments', 'view:revenue', 'view:marketing', 'manage:campaigns',
    'manage:coupons', 'view:leads', 'view:conversion_rates', 'view:course_performance', 'view:traffic_source'
  ],
  SALES_TEAM: [
    'view:leads', 'manage:leads', 'view:enrollments', 'manage:coupons', 'view:student_profile', 'view:payment_status'
  ],
  SUPPORT_TEAM: [
    'view:student_profile', 'view:enrollments', 'manage:tickets', 'view:student_progress',
    'view:payment_status', 'view:users', 'view:login_history'
  ],
  STUDENT: []
};

// Menu items from AdminSidebar
const sidebarItems = [
  { label: 'Dashboard', href: '/admin/dashboard', permission: undefined },
  { label: 'Users', href: '/admin/users', permission: 'view:users' },
  { label: 'User Demographics', href: '/admin/user-demographics', permission: 'view:users' },
  { label: 'Churn Analysis', href: '/admin/churn-analysis', permission: 'view:users' },
  { label: 'Traffic Source', href: '/admin/traffic-source', permission: 'view:traffic_source' },
  { label: 'Engagement', href: '/admin/engagement', permission: 'view:marketing' },
  { label: 'Analytics', href: '/admin/analytics', permission: 'view:revenue', submenu: [
    { label: 'Course Perf.', href: '/admin/course-analytics', permission: 'view:course_performance' },
    { label: 'Test Analytics', href: '/admin/test-analytics', permission: 'view:revenue' },
    { label: 'Revenue', href: '/admin/revenue-insights', permission: 'view:revenue' },
    { label: 'Payment Health', href: '/admin/payments/health', permission: 'manage:payments' },
    { label: 'Question Analysis', href: '/admin/questions/effectiveness', permission: 'view:revenue' },
  ]},
  { label: 'Courses', href: '/admin/courses', permission: 'view:courses', submenu: [
    { label: 'All Courses', href: '/admin/courses', permission: 'view:courses' },
    { label: 'Categories', href: '/admin/categories', permission: 'manage:categories' },
  ]},
  { label: 'Videos', href: '/admin/videos', permission: 'manage:courses' },
  { label: 'Study Abroad', href: '/admin/study-abroad', permission: 'manage:leads' },
  { label: 'Blog', href: '/admin/blog', permission: 'manage:blog' },
  { label: 'AI Settings', href: '/admin/ai-settings', permission: 'manage:ai' },
  { label: 'Payments', href: '/admin/payments', permission: 'manage:payments' },
  { label: 'Coupons & Offers', href: '/admin/coupons', permission: 'manage:coupons' },
  { label: 'Counselling', href: '/admin/counselling', permission: 'view:student_progress', submenu: [
    { label: 'Performance', href: '/admin/counselling/performance', permission: 'view:student_progress' },
  ]},
  { label: 'CMS', href: '/admin/cms', permission: 'manage:cms', submenu: [
    { label: 'Static Pages', href: '/admin/cms', permission: 'manage:cms' },
    { label: 'Landing Page Analytics', href: '/admin/cms/landing-page', permission: 'view:conversion_rates' },
  ]},
  { label: 'Newsletter', href: '/admin/newsletter', permission: 'manage:campaigns' },
  { label: 'Audit Logs', href: '/admin/audit-logs', permission: 'view:audit_logs' },
  { label: 'Monitoring', href: '/admin/monitoring', permission: 'view:monitoring' },
  { label: 'Settings', href: '/admin/settings', permission: 'manage:server' },
  { label: 'Role Permissions', href: '/admin/roles', permission: 'manage:roles' },
  { label: 'Integrations', href: '/admin/integrations', permission: 'manage:integrations' },
];

// Check if page exists
function pageExists(pathname) {
  const fullPath = path.join('d:\\Project\\EduWala\\frontend\\app', pathname);
  try {
    const stats = fs.statSync(fullPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

function hasPermission(userRole, requiredPermission) {
  if (!requiredPermission) return true; // No requirement = always visible
  return rolePermissions[userRole]?.includes(requiredPermission) || false;
}

function getVisibleItems(userRole) {
  return sidebarItems.filter(item => hasPermission(userRole, item.permission));
}

console.log('\n╔════════════════════════════════════════════════════════════════╗');
console.log('║         ADMIN PANEL VISIBILITY VERIFICATION BY ROLE            ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

const roles = ['SUPER_ADMIN', 'ADMIN', 'ACADEMIC_ADMIN', 'MARKETING_MANAGER', 'SALES_TEAM', 'SUPPORT_TEAM', 'STUDENT'];

for (const role of roles) {
  const visibleItems = getVisibleItems(role);
  const existingPages = visibleItems.filter(item => pageExists(item.href));
  const missingPages = visibleItems.filter(item => !pageExists(item.href));

  console.log(`\n📋 ${role}`);
  console.log('─'.repeat(60));
  console.log(`Total Permissions: ${rolePermissions[role].length}`);
  console.log(`Visible Menu Items: ${visibleItems.length}`);
  console.log(`Existing Pages: ${existingPages.length}/${visibleItems.length}`);

  if (missingPages.length > 0) {
    console.log(`\n⚠️  MISSING PAGES (${missingPages.length}):`);
    missingPages.forEach(item => {
      console.log(`  ✗ ${item.label.padEnd(35)} → ${item.href}`);
    });
  }

  console.log(`\n✅ VISIBLE & EXISTING (${existingPages.length}):`);
  existingPages.slice(0, 5).forEach(item => {
    console.log(`  ✓ ${item.label.padEnd(35)} → ${item.href}`);
  });
  
  if (existingPages.length > 5) {
    console.log(`  ... and ${existingPages.length - 5} more`);
  }
}

// Summary statistics
console.log('\n\n═'.repeat(62));
console.log('📊 ACCESSIBILITY SUMMARY');
console.log('═'.repeat(62) + '\n');

for (const role of roles) {
  const visibleItems = getVisibleItems(role);
  const existingPages = visibleItems.filter(item => pageExists(item.href));
  const coverage = visibleItems.length > 0 ? Math.round((existingPages.length / visibleItems.length) * 100) : 0;
  
  const bar = '█'.repeat(Math.floor(coverage / 10)) + '░'.repeat(10 - Math.floor(coverage / 10));
  console.log(`${role.padEnd(20)} [${bar}] ${coverage}% (${existingPages.length}/${visibleItems.length})`);
}

// Check for pages without sidebar menu
console.log('\n\n🔍 PAGES WITHOUT SIDEBAR MENU');
console.log('─'.repeat(60) + '\n');

const adminDir = 'd:\\Project\\EduWala\\frontend\\app\\admin';
const allDirs = fs.readdirSync(adminDir).filter(f => {
  const fullPath = path.join(adminDir, f);
  return fs.statSync(fullPath).isDirectory();
});

const urlPaths = sidebarItems.map(item => {
  const cleaned = item.href.replace('/admin/', '').split('/')[0];
  return cleaned;
}).concat(sidebarItems.flatMap(item => item.submenu?.map(s => s.href.replace('/admin/', '').split('/')[0]) || []));

const orphaned = allDirs.filter(dir => !urlPaths.includes(dir));
if (orphaned.length > 0) {
  console.log(`Found ${orphaned.length} pages without sidebar menu:\n`);
  orphaned.forEach(dir => {
    console.log(`  ⚠️  ${dir}`);
  });
} else {
  console.log('✓ All pages have sidebar menu items\n');
}

console.log('\n═'.repeat(62));
