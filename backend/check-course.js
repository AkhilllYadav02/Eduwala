const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const courseId = '09ea6dfb-8f57-409b-a5fb-6a4ccde7c5a9';
  console.log(`Querying course ${courseId}...`);
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        include: {
          videos: true
        }
      }
    }
  });
  console.log(JSON.stringify(course, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
