const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const institutions = await prisma.user.findMany({
    where: { role: 'INSTITUTION' },
    include: {
      institutionProfile: true,
      managedCourses: true
    }
  });

  for (const inst of institutions) {
    console.log(`Institution: ${inst.name} (ID: ${inst.id})`);
    console.log(`- Profile Name: ${inst.institutionProfile?.instituteName}`);
    console.log(`- Courses count: ${inst.managedCourses.length}`);
    for (const course of inst.managedCourses) {
      console.log(`  * Course: ${course.title} (ID: ${course.id})`);
    }
    console.log('-----------------------------\n');
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
