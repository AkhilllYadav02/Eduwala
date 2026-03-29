const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const counts = {
      courses: await prisma.course.count(),
      leads: await prisma.lead.count(),
      auditLogs: await prisma.auditLog.count(),
      users: await prisma.user.count(),
      institutions: await prisma.user.count({ where: { role: 'INSTITUTION' } })
    };
    
    console.log('--- Database Metadata ---');
    console.table(counts);

    if (counts.courses > 0) {
      console.log('\n--- Latest 5 Courses ---');
      const courses = await prisma.course.findMany({ take: 5, orderBy: { createdAt: 'desc' } });
      console.table(courses.map(c => ({ id: c.id, title: c.title, isApproved: c.isApproved })));
    }
  } catch (err) {
    console.error('Database query failed:', err.message);
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
