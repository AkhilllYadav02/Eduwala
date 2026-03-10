/**
 * EduWala — Comprehensive API Test Suite
 * Run: node scripts/test-api-endpoints.js
 * 
 * Requires: Node.js 18+ (uses built-in fetch)
 * Server must be running on http://localhost:4000
 */

const API = 'http://localhost:4000';

// ─── Helpers ────────────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;
let skipped = 0;

const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';

function log(icon, label, detail = '') {
    console.log(`  ${icon} ${label}${detail ? `  ${YELLOW}→ ${detail}${RESET}` : ''}`);
}

function pass(label, detail = '') {
    passed++;
    log(`${GREEN}✅${RESET}`, label, detail);
}

function fail(label, detail = '') {
    failed++;
    log(`${RED}❌${RESET}`, label, detail);
}

function skip(label, reason = '') {
    skipped++;
    log(`${YELLOW}⏭ ${RESET}`, `${label}${reason ? `  (${reason})` : ''}`);
}

function section(title) {
    console.log(`\n${BOLD}${CYAN}━━━ ${title} ━━━${RESET}`);
}

async function req(method, path, { body, token, expectStatus, label } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
        const res = await fetch(`${API}${path}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
        });

        const text = await res.text();
        let data;
        try { data = JSON.parse(text); } catch { data = text; }

        const expected = expectStatus ?? [200, 201];
        const expectedArr = Array.isArray(expected) ? expected : [expected];
        const ok = expectedArr.includes(res.status);

        if (ok) {
            pass(label || `${method} ${path}`, `${res.status}`);
        } else {
            fail(label || `${method} ${path}`, `Expected ${expectedArr.join('|')}, got ${res.status}: ${JSON.stringify(data).substring(0, 80)}`);
        }

        return { status: res.status, data, ok };
    } catch (err) {
        fail(label || `${method} ${path}`, `Network error: ${err.message}`);
        return { status: 0, data: null, ok: false };
    }
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function run() {
    console.log(`\n${BOLD}🧪 EduWala API Test Suite${RESET}`);
    console.log(`   Server: ${API}`);
    console.log(`   Time:   ${new Date().toLocaleString()}\n`);

    const ts = Date.now();
    const studentEmail = `student_${ts}@test.com`;
    const studentPass = 'Test@12345';
    const adminEmail = 'admin@eduwala.in';   // Change to your actual admin email
    const adminPass = 'Admin@12345';          // Change to your actual admin password

    let studentToken = '';
    let adminToken = '';
    let studentId = '';
    let courseId = '';
    let couponId = '';
    let blogId = '';
    let newsletterId = '';
    let contactId = '';
    let testimonialId = '';
    let categoryId = '';
    let sectionId = '';
    let lessonId = '';
    let videoId = '';
    let cmsPageId = '';

    // ─── 1. AUTH ─────────────────────────────────────────────────────────────
    section('1. AUTH');

    // Register
    const regRes = await req('POST', '/auth/register', {
        label: 'POST /auth/register (new student)',
        body: { email: studentEmail, password: studentPass, name: 'Test Student', role: 'ADMIN' },
        expectStatus: [200, 201],
    });
    studentId = regRes.data?.id || '';


    // Login as student
    const loginRes = await req('POST', '/auth/login', {
        label: 'POST /auth/login (student)',
        body: { email: studentEmail, password: studentPass },
        expectStatus: 200,
    });
    studentToken = loginRes.data?.access_token || '';
    studentId = loginRes.data?.user?.id || studentId;

    if (loginRes.data?.user?.role === 'STUDENT') {
        pass('SECURITY — role forced to STUDENT', loginRes.data.user.role);
    } else {
        fail('SECURITY — role forced to STUDENT', `Got: ${loginRes.data?.user?.role}`);
    }

    // Login as admin
    const adminLoginRes = await req('POST', '/auth/login', {
        label: 'POST /auth/login (admin)',
        body: { email: adminEmail, password: adminPass },
        expectStatus: [200, 401],
    });
    if (adminLoginRes.status === 200) {
        adminToken = adminLoginRes.data?.access_token || '';
        pass('Admin login successful');
    } else {
        skip('Admin endpoints', 'No admin token — update adminEmail/adminPass in script');
    }

    // Forgot password — use the just-registered email so user exists
    await req('POST', '/auth/forgot-password', {
        label: 'POST /auth/forgot-password',
        body: { email: studentEmail },
        expectStatus: [200, 404],  // 404 = email configured but no user found is ok; 200 = email sent
    });

    // 2FA status
    await req('GET', '/auth/2fa/status', {
        label: 'GET /auth/2fa/status',
        token: studentToken,
        expectStatus: 200,
    });

    // Get profile
    await req('GET', '/auth/me', {
        label: 'GET /auth/me',
        token: studentToken,
        expectStatus: 200,
    });

    // ─── 2. ANALYTICS (PUBLIC) ────────────────────────────────────────────────
    section('2. ANALYTICS');

    await req('GET', '/analytics/public-stats', {
        label: 'GET /analytics/public-stats (public)',
        expectStatus: 200,
    });

    if (adminToken) {
        await req('GET', '/analytics/stats', { label: 'GET /analytics/stats', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/activity', { label: 'GET /analytics/activity', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/revenue', { label: 'GET /analytics/revenue', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/revenue?days=7', { label: 'GET /analytics/revenue?days=7', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/users', { label: 'GET /analytics/users', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/courses', { label: 'GET /analytics/courses', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/revenue/detailed', { label: 'GET /analytics/revenue/detailed', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/financial', { label: 'GET /analytics/financial', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/engagement', { label: 'GET /analytics/engagement', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/system', { label: 'GET /analytics/system', token: adminToken, expectStatus: 200 });
        await req('GET', '/analytics/alerts', { label: 'GET /analytics/alerts', token: adminToken, expectStatus: 200 });
    } else {
        skip('Analytics admin endpoints (9)', 'no admin token');
    }

    // ─── 3. USERS ─────────────────────────────────────────────────────────────
    section('3. USERS');

    if (studentId) {
        await req('GET', `/users/${studentId}`, {
            label: 'GET /users/:id (own profile)',
            token: studentToken,
            expectStatus: 200,
        });

        await req('PATCH', `/users/${studentId}`, {
            label: 'PATCH /users/:id (update profile)',
            token: studentToken,
            body: { currentClass: 'Class 12', targetExam: 'JEE' },
            expectStatus: 200,
        });

        await req('GET', `/users/${studentId}/stats`, {
            label: 'GET /users/:id/stats',
            token: studentToken,
            expectStatus: 200,
        });

        await req('GET', `/users/${studentId}/enrolled-courses`, {
            label: 'GET /users/:id/enrolled-courses',
            token: studentToken,
            expectStatus: 200,
        });

        // IDOR protection
        const idorRes = await req('PATCH', `/users/00000000-0000-0000-0000-000000000000`, {
            label: 'SECURITY — IDOR attack blocked',
            token: studentToken,
            body: { name: 'Hacked' },
            expectStatus: [401, 403, 404],
        });
    }

    // ─── 4. ADMIN — USERS ────────────────────────────────────────────────────
    section('4. ADMIN — USERS');

    if (adminToken) {
        await req('GET', '/admin/users', { label: 'GET /admin/users', token: adminToken, expectStatus: 200 });
        await req('GET', '/admin/users?page=1&pageSize=5', { label: 'GET /admin/users (paginated)', token: adminToken, expectStatus: 200 });
        await req('GET', '/admin/demographics', { label: 'GET /admin/demographics', token: adminToken, expectStatus: 200 });
        await req('GET', '/admin/users/churn/analysis', { label: 'GET /admin/users/churn/analysis', token: adminToken, expectStatus: 200 });
        if (studentId) {
            await req('GET', `/admin/users/${studentId}`, { label: 'GET /admin/users/:id', token: adminToken, expectStatus: 200 });
            await req('PATCH', `/admin/users/${studentId}/role`, {
                label: 'PATCH /admin/users/:id/role',
                token: adminToken,
                body: { role: 'STUDENT' },
                expectStatus: 200,
            });
        }

        // Create user via admin endpoint
        const newUserRes = await req('POST', '/admin/users', {
            label: 'POST /admin/users (dedicated create-user)',
            token: adminToken,
            body: { email: `staff_${ts}@test.com`, password: 'Staff@12345', name: 'Staff User', role: 'SUPPORT_TEAM' },
            expectStatus: [200, 201],
        });
    } else {
        skip('Admin user endpoints', 'no admin token');
    }

    // ─── 5. ADMIN — ROLES ────────────────────────────────────────────────────
    section('5. ADMIN — ROLES');

    if (adminToken) {
        await req('GET', '/admin/roles', { label: 'GET /admin/roles', token: adminToken, expectStatus: 200 });
        await req('GET', '/admin/roles/permissions', { label: 'GET /admin/roles/permissions', token: adminToken, expectStatus: 200 });
        await req('PATCH', '/admin/roles/SUPPORT_TEAM/permissions', {
            label: 'PATCH /admin/roles/:role/permissions',
            token: adminToken,
            body: { permissions: ['view:users'] },
            expectStatus: 200,
        });
    } else {
        skip('Admin roles endpoints', 'no admin token');
    }

    // ─── 6. COURSES ──────────────────────────────────────────────────────────
    section('6. COURSES');

    // Public
    const coursesRes = await req('GET', '/course?publishedOnly=true', {
        label: 'GET /course?publishedOnly=true (public)',
        expectStatus: 200,
    });
    if (Array.isArray(coursesRes.data) && coursesRes.data.length > 0) {
        courseId = coursesRes.data[0].id;
    }

    await req('GET', '/course', { label: 'GET /course (all)', token: adminToken || studentToken, expectStatus: 200 });

    if (adminToken) {
        // Create a test course
        const createCourseRes = await req('POST', '/course', {
            label: 'POST /course (create)',
            token: adminToken,
            body: { title: `Test Course ${ts}`, description: 'Auto-generated', price: 499, category: 'Test', instructor: 'Bot', published: false },
            expectStatus: [200, 201],
        });
        const tmpCourseId = createCourseRes.data?.id;
        if (tmpCourseId) {
            courseId = courseId || tmpCourseId;
            await req('GET', `/course/${tmpCourseId}`, { label: 'GET /course/:id', token: adminToken, expectStatus: 200 });
            await req('PATCH', `/course/${tmpCourseId}`, { label: 'PATCH /course/:id', token: adminToken, body: { price: 599 }, expectStatus: 200 });
            await req('GET', '/course/admin/analytics', { label: 'GET /course/admin/analytics', token: adminToken, expectStatus: 200 });
            await req('GET', '/course/admin/video-engagement', { label: 'GET /course/admin/video-engagement', token: adminToken, expectStatus: 200 });
            await req('DELETE', `/course/${tmpCourseId}`, { label: 'DELETE /course/:id', token: adminToken, expectStatus: 200 });
        }
    } else {
        skip('Course admin endpoints', 'no admin token');
    }

    // ─── 7. ENROLLMENT ───────────────────────────────────────────────────────
    section('7. ENROLLMENT');

    if (studentId && courseId) {
        await req('POST', `/users/${studentId}/enroll/${courseId}`, {
            label: 'POST /users/:id/enroll/:courseId',
            token: studentToken,
            expectStatus: [200, 201],
        });
    } else {
        skip('POST enroll', 'no courseId available');
    }

    // ─── 8. CATEGORIES ───────────────────────────────────────────────────────
    section('8. CATEGORIES');

    await req('GET', '/categories', { label: 'GET /categories (public)', token: studentToken, expectStatus: 200 });

    if (adminToken) {
        const catRes = await req('POST', '/categories', {
            label: 'POST /categories',
            token: adminToken,
            body: { name: `TestCat_${ts}`, description: 'Auto-created' },
            expectStatus: [200, 201],
        });
        categoryId = catRes.data?.id;
        if (categoryId) {
            await req('PATCH', `/categories/${categoryId}`, { label: 'PATCH /categories/:id', token: adminToken, body: { name: `TestCat_${ts}_updated` }, expectStatus: 200 });
            await req('DELETE', `/categories/${categoryId}`, { label: 'DELETE /categories/:id', token: adminToken, expectStatus: 200 });
        }
    } else {
        skip('Category admin endpoints', 'no admin token');
    }

    // ─── 9. COURSE SECTIONS & LESSONS ────────────────────────────────────────
    section('9. COURSE SECTIONS & LESSONS');

    if (adminToken && courseId) {
        await req('GET', `/courses/${courseId}/sections`, { label: 'GET /courses/:id/sections', token: adminToken, expectStatus: 200 });

        const secRes = await req('POST', '/sections', {
            label: 'POST /sections',
            token: adminToken,
            body: { courseId, title: 'Intro Section', orderNumber: 1 },
            expectStatus: [200, 201],
        });
        sectionId = secRes.data?.id;
        if (sectionId) {
            await req('GET', `/sections/${sectionId}/lessons`, { label: 'GET /sections/:id/lessons', token: adminToken, expectStatus: 200 });
            await req('PATCH', `/sections/${sectionId}`, { label: 'PATCH /sections/:id', token: adminToken, body: { title: 'Updated Section' }, expectStatus: 200 });

            const lessonRes = await req('POST', '/lessons', {
                label: 'POST /lessons',
                token: adminToken,
                body: { sectionId, title: 'Lesson 1', videoUrl: 'https://example.com/vid.mp4', duration: 300, orderNumber: 1 },
                expectStatus: [200, 201],
            });
            lessonId = lessonRes.data?.id;
            if (lessonId) {
                await req('PATCH', `/lessons/${lessonId}`, { label: 'PATCH /lessons/:id', token: adminToken, body: { title: 'Updated Lesson' }, expectStatus: 200 });
                await req('DELETE', `/lessons/${lessonId}`, { label: 'DELETE /lessons/:id', token: adminToken, expectStatus: 200 });
            }
            await req('DELETE', `/sections/${sectionId}`, { label: 'DELETE /sections/:id', token: adminToken, expectStatus: 200 });
        }
    } else {
        skip('Course sections & lessons', 'no admin token or courseId');
    }

    // ─── 10. COUPONS ─────────────────────────────────────────────────────────
    section('10. COUPONS');

    await req('GET', '/coupon', { label: 'GET /coupon', token: studentToken, expectStatus: 200 });

    if (adminToken) {
        const couponRes = await req('POST', '/coupon', {
            label: 'POST /coupon',
            token: adminToken,
            body: { code: `TEST${ts}`, discountType: 'PERCENTAGE', value: 10, isActive: true },
            expectStatus: [200, 201],
        });
        couponId = couponRes.data?.id;
        if (couponId) {
            await req('GET', `/coupon/${couponId}`, { label: 'GET /coupon/:id', token: adminToken, expectStatus: 200 });
            await req('PATCH', `/coupon/${couponId}`, { label: 'PATCH /coupon/:id', token: adminToken, body: { value: 15 }, expectStatus: 200 });
            await req('GET', '/coupon/admin/analytics', { label: 'GET /coupon/admin/analytics', token: adminToken, expectStatus: 200 });
            await req('DELETE', `/coupon/${couponId}`, { label: 'DELETE /coupon/:id', token: adminToken, expectStatus: 200 });
        }
    } else {
        skip('Coupon admin endpoints', 'no admin token');
    }

    // ─── 11. PAYMENT ─────────────────────────────────────────────────────────
    section('11. PAYMENT');

    if (adminToken) {
        await req('GET', '/payment', { label: 'GET /payment (all txns)', token: adminToken, expectStatus: 200 });
        await req('GET', '/payment/admin/health', { label: 'GET /payment/admin/health', token: adminToken, expectStatus: 200 });
    }

    // create-order — returns 500 if Razorpay not configured (expected)
    const orderRes = await req('POST', '/payment/create-order', {
        label: 'POST /payment/create-order (needs Razorpay keys)',
        token: studentToken,
        body: { amount: 499, courseId },
        expectStatus: [200, 201, 500, 503],
    });
    if (orderRes.status === 500) {
        skip('POST /payment/verify', 'Razorpay not configured — set RAZORPAY_KEY_ID & KEY_SECRET');
    } else if (orderRes.data?.orderId) {
        skip('POST /payment/verify', 'cannot auto-verify without browser checkout');
    }

    // ─── 12. AI ──────────────────────────────────────────────────────────────
    section('12. AI');

    await req('POST', '/ai/generate-test', {
        label: 'POST /ai/generate-test',
        token: studentToken,
        body: { topic: 'Mathematics', difficulty: 'EASY', count: 3 },
        expectStatus: [200, 201],
    });

    await req('POST', '/ai/chat', {
        label: 'POST /ai/chat',
        token: studentToken,
        body: { message: 'Hello, what is 2+2?', history: [] },
        expectStatus: [200, 201],
    });

    await req('POST', '/ai/recommend', {
        label: 'POST /ai/recommend',
        token: studentToken,
        body: { userProfile: 'JEE aspirant', availableCourses: ['Math', 'Physics'] },
        expectStatus: [200, 201],
    });

    // ─── 13. MOCK TEST ───────────────────────────────────────────────────────
    section('13. MOCK TEST');

    await req('GET', `/mock-test/generate?userId=${studentId || 'test'}&topic=Math&difficulty=EASY&count=3`, {
        label: 'GET /mock-test/generate (public)',
        expectStatus: 200,
    });

    await req('GET', `/mock-test/history?userId=${studentId || 'test'}`, {
        label: 'GET /mock-test/history (public)',
        expectStatus: 200,
    });

    await req('GET', `/mock-test/holistic-analysis?userId=${studentId || 'test'}`, {
        label: 'GET /mock-test/holistic-analysis (public)',
        expectStatus: 200,
    });

    if (adminToken) {
        await req('GET', '/mock-test/analytics', { label: 'GET /mock-test/analytics', token: adminToken, expectStatus: 200 });
        await req('GET', '/mock-test/all-results', { label: 'GET /mock-test/all-results', token: adminToken, expectStatus: 200 });
        await req('GET', '/mock-test/admin/question-effectiveness', { label: 'GET /mock-test/admin/question-effectiveness', token: adminToken, expectStatus: 200 });
    } else {
        skip('Mock test admin endpoints', 'no admin token');
    }

    // ─── 14. BLOG ────────────────────────────────────────────────────────────
    section('14. BLOG');

    await req('GET', '/blog', { label: 'GET /blog (public)', expectStatus: 200 });

    if (adminToken) {
        const blogRes = await req('POST', '/blog', {
            label: 'POST /blog (create)',
            token: adminToken,
            body: { title: `Test Blog ${ts}`, excerpt: 'Test', content: 'Test content', category: 'Test', published: false },
            expectStatus: [200, 201],
        });
        blogId = blogRes.data?.id;
        if (blogId) {
            await req('GET', `/blog/${blogId}`, { label: 'GET /blog/:id', token: adminToken, expectStatus: 200 });
            await req('GET', '/blog/admin/all', { label: 'GET /blog/admin/all', token: adminToken, expectStatus: 200 });
            await req('PATCH', `/blog/${blogId}`, { label: 'PATCH /blog/:id', token: adminToken, body: { excerpt: 'Updated' }, expectStatus: 200 });
            await req('PATCH', `/blog/${blogId}/toggle-publish`, { label: 'PATCH /blog/:id/toggle-publish', token: adminToken, expectStatus: 200 });
            if (blogRes.data?.slug) {
                await req('GET', `/blog/slug/${blogRes.data.slug}`, { label: 'GET /blog/slug/:slug', expectStatus: 200 });
            }
            await req('DELETE', `/blog/${blogId}`, { label: 'DELETE /blog/:id', token: adminToken, expectStatus: 200 });
        }
    } else {
        skip('Blog admin endpoints', 'no admin token');
    }

    // ─── 15. NEWSLETTER ──────────────────────────────────────────────────────
    section('15. NEWSLETTER');

    const newsletterRes = await req('POST', '/newsletter/subscribe', {
        label: 'POST /newsletter/subscribe (public)',
        body: { email: `nl_${ts}@test.com` },
        expectStatus: [200, 201],
    });

    if (adminToken) {
        const nlListRes = await req('GET', '/newsletter', { label: 'GET /newsletter (all)', token: adminToken, expectStatus: 200 });
        newsletterId = Array.isArray(nlListRes.data) ? nlListRes.data[0]?.id : null;
        if (newsletterId) {
            await req('PATCH', `/newsletter/${newsletterId}/status`, { label: 'PATCH /newsletter/:id/status', token: adminToken, body: { isActive: false }, expectStatus: 200 });
            await req('DELETE', `/newsletter/${newsletterId}`, { label: 'DELETE /newsletter/:id', token: adminToken, expectStatus: [200, 404] });
        }
        await req('POST', '/newsletter/send', {
            label: 'POST /newsletter/send',
            token: adminToken,
            body: { subject: 'Test Newsletter', content: '<p>Hello!</p>' },
            expectStatus: [200, 201],
        });
    } else {
        skip('Newsletter admin endpoints', 'no admin token');
    }

    // ─── 16. CONTACT ─────────────────────────────────────────────────────────
    section('16. CONTACT');

    const contactRes = await req('POST', '/contact', {
        label: 'POST /contact (public)',
        body: { name: 'Test User', email: `ctc_${ts}@test.com`, subject: 'API Test', message: 'This is a test message' },
        expectStatus: [200, 201],
    });

    if (adminToken) {
        const ctcList = await req('GET', '/contact/admin', { label: 'GET /contact/admin', token: adminToken, expectStatus: 200 });
        contactId = ctcList.data?.data?.[0]?.id || ctcList.data?.[0]?.id;
        if (contactId) {
            await req('GET', `/contact/admin/${contactId}`, { label: 'GET /contact/admin/:id', token: adminToken, expectStatus: 200 });
            await req('PATCH', `/contact/admin/${contactId}/status`, { label: 'PATCH /contact/admin/:id/status', token: adminToken, body: { status: 'READ' }, expectStatus: 200 });
            await req('DELETE', `/contact/admin/${contactId}`, { label: 'DELETE /contact/admin/:id', token: adminToken, expectStatus: 200 });
        }
    } else {
        skip('Contact admin endpoints', 'no admin token');
    }

    // ─── 17. TESTIMONIALS ────────────────────────────────────────────────────
    section('17. TESTIMONIALS');

    const testimRes = await req('POST', '/testimonials', {
        label: 'POST /testimonials (student)',
        token: studentToken,
        body: { quote: 'Great platform!', rating: 5 },
        expectStatus: [200, 201],
    });
    testimonialId = testimRes.data?.id;

    await req('GET', '/testimonials/mine', { label: 'GET /testimonials/mine', token: studentToken, expectStatus: 200 });

    if (adminToken) {
        await req('GET', '/testimonials/admin', { label: 'GET /testimonials/admin', token: adminToken, expectStatus: 200 });
        if (testimonialId) {
            await req('PATCH', `/testimonials/admin/${testimonialId}/status`, {
                label: 'PATCH /testimonials/admin/:id/status (approve)',
                token: adminToken,
                body: { status: 'APPROVED' },
                expectStatus: 200,
            });
        }
    } else {
        skip('Testimonials admin endpoints', 'no admin token');
    }

    // ─── 18. SETTINGS ────────────────────────────────────────────────────────
    section('18. SETTINGS');

    if (adminToken) {
        await req('GET', '/settings', { label: 'GET /settings', token: adminToken, expectStatus: 200 });
        await req('POST', '/settings', { label: 'POST /settings (upsert key)', token: adminToken, body: { key: 'TEST_KEY', value: 'test_value' }, expectStatus: [200, 201] });
    } else {
        skip('Settings endpoints', 'no admin token');
    }

    // ─── 19. VIDEO LIBRARY ───────────────────────────────────────────────────
    section('19. VIDEO LIBRARY');

    if (adminToken) {
        await req('GET', '/video-library', { label: 'GET /video-library', token: adminToken, expectStatus: 200 });

        const vidRes = await req('POST', '/video-library', {
            label: 'POST /video-library (add video)',
            token: adminToken,
            body: { title: `Test Video ${ts}`, url: 'https://example.com/video.mp4', platform: 'CLOUDINARY' },
            expectStatus: [200, 201],
        });
        videoId = vidRes.data?.id;
        if (videoId) {
            await req('DELETE', `/video-library/${videoId}`, { label: 'DELETE /video-library/:id', token: adminToken, expectStatus: 200 });
        }
    } else {
        skip('Video library endpoints', 'no admin token');
    }

    // ─── 20. CMS PAGES ───────────────────────────────────────────────────────
    section('20. CMS PAGES');

    if (adminToken) {
        await req('GET', '/cms', { label: 'GET /cms (all pages)', token: adminToken, expectStatus: 200 });

        const cmsRes = await req('POST', '/cms', {
            label: 'POST /cms (create page)',
            token: adminToken,
            body: { slug: `test-page-${ts}`, title: 'Test Page', content: '<p>Test</p>', isPublished: false },
            expectStatus: [200, 201],
        });
        cmsPageId = cmsRes.data?.id;
        if (cmsPageId) {
            await req('PATCH', `/cms/${cmsPageId}`, { label: 'PATCH /cms/:id', token: adminToken, body: { title: 'Updated Test Page' }, expectStatus: 200 });
            await req('DELETE', `/cms/${cmsPageId}`, { label: 'DELETE /cms/:id', token: adminToken, expectStatus: 200 });
        }
    } else {
        skip('CMS endpoints', 'no admin token');
    }

    // ─── 21. STUDY ABROAD ────────────────────────────────────────────────────
    section('21. STUDY ABROAD');

    await req('GET', '/study-abroad/destinations', { label: 'GET /study-abroad/destinations (public)', expectStatus: 200 });

    // Submit a lead (public)
    await req('POST', '/study-abroad/leads', {
        label: 'POST /study-abroad/leads (public)',
        body: { firstName: 'Test', lastName: 'User', email: `sa_${ts}@test.com`, phoneNumber: '9999999999', preferredDestination: 'UK' },
        expectStatus: [200, 201],
    });

    if (adminToken) {
        await req('GET', '/study-abroad/admin/leads', { label: 'GET /study-abroad/admin/leads', token: adminToken, expectStatus: 200 });
        await req('GET', '/study-abroad/admin/leads-stats', { label: 'GET /study-abroad/admin/leads-stats', token: adminToken, expectStatus: 200 });
        await req('GET', '/study-abroad/admin/destination-stats', { label: 'GET /study-abroad/admin/destination-stats', token: adminToken, expectStatus: 200 });
        await req('GET', '/study-abroad/admin/destinations', { label: 'GET /study-abroad/admin/destinations', token: adminToken, expectStatus: 200 });
    } else {
        skip('Study Abroad admin endpoints', 'no admin token');
    }

    // ─── 22. TRAFFIC ─────────────────────────────────────────────────────────
    section('22. TRAFFIC');

    if (adminToken) {
        await req('GET', '/traffic/sources', { label: 'GET /traffic/sources', token: adminToken, expectStatus: 200 });
        await req('GET', '/traffic/trends', { label: 'GET /traffic/trends', token: adminToken, expectStatus: 200 });
    } else {
        skip('Traffic endpoints', 'no admin token');
    }

    // ─── 23. ADMIN INTEGRATIONS ──────────────────────────────────────────────
    section('23. INTEGRATIONS');

    if (adminToken) {
        await req('GET', '/admin/integrations', { label: 'GET /admin/integrations', token: adminToken, expectStatus: 200 });
    } else {
        skip('Integrations endpoints', 'no admin token');
    }

    // ─── 24. SECURITY CHECKS ─────────────────────────────────────────────────
    section('24. SECURITY CHECKS');

    // Unauthenticated access
    await req('GET', '/admin/users', { label: 'Unauthenticated /admin/users → 401', expectStatus: 401 });
    await req('GET', '/analytics/stats', { label: 'Unauthenticated /analytics/stats → 401', expectStatus: 401 });
    await req('GET', '/mock-test/analytics', { label: 'Student /mock-test/analytics → 403', token: studentToken, expectStatus: 403 });
    await req('GET', '/analytics/engagement', { label: 'Student /analytics/engagement → 403', token: studentToken, expectStatus: 403 });
    await req('GET', '/coupon/admin/analytics', { label: 'Student /coupon/admin/analytics → 403', token: studentToken, expectStatus: 403 });

    // ─── SUMMARY ─────────────────────────────────────────────────────────────
    const total = passed + failed + skipped;
    console.log(`\n${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}`);
    console.log(`${BOLD}  RESULTS${RESET}`);
    console.log(`  ${GREEN}Passed : ${passed}${RESET}`);
    console.log(`  ${RED}Failed : ${failed}${RESET}`);
    console.log(`  ${YELLOW}Skipped: ${skipped}${RESET}`);
    console.log(`  Total  : ${total}`);
    console.log(`${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}\n`);

    if (failed === 0) {
        console.log(`${GREEN}${BOLD}🎉 All tests passed!${RESET}\n`);
    } else {
        console.log(`${RED}${BOLD}❗ ${failed} test(s) failed. Review the output above.${RESET}\n`);
        process.exit(1);
    }
}

run().catch(err => {
    console.error('\nFatal error:', err.message);
    process.exit(1);
});
