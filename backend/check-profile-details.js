const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const profiles = await prisma.institutionProfile.findMany({
    include: {
      user: {
        include: {
          managedCourses: true
        }
      }
    }
  });

  for (const p of profiles) {
    console.log(`Profile: ${p.instituteName} (User ID: ${p.userId})`);
    console.log(`Fees:`, JSON.stringify(p.fees, null, 2));
    console.log(`Courses in DB:`, p.user.managedCourses.map(c => ({ id: c.id, title: c.title })));
    console.log('===================================\n');
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
