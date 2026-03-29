const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const courses = await prisma.course.findMany({
    select: {
      id: true,
      title: true,
      isApproved: true,
      institutionId: true,
      createdAt: true
    },
    orderBy: { createdAt: 'desc' },
    take: 10
  });
  
  console.log('Recent Course Submissions:');
  console.table(courses);
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
