const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
    // Get admin user credentials
    const admins = await p.user.findMany({
        where: { role: 'ADMIN' },
        select: { id: true, email: true, name: true }
    });
    console.log('Admins:', admins);

    // Get enrollments
    const enrollments = await p.enrollment.findMany({
        include: {
            user: { select: { email: true, role: true } },
            course: { select: { title: true } }
        },
        take: 10
    });
    console.log('\nEnrollments:');
    enrollments.forEach(e => {
        console.log(`  ${e.user.email} (${e.user.role}) -> ${e.course.title}`);
    });
}

main().then(() => p.$disconnect()).catch(e => { console.error(e); p.$disconnect(); });
