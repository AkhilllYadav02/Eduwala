const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const institution = await prisma.user.findFirst({ where: { role: 'INSTITUTION' } });
    if (!institution) {
        console.log('No institution found to associate course with.');
        return;
    }

    const course = await prisma.course.create({
      data: {
        title: "Test Course via Script v2",
        description: "Test Description",
        shortDesc: "Short desc",
        fullDesc: "Full desc here",
        price: 100,
        category: "Other",
        instructor: "Script Instructor",
        institutionId: institution.id,
        isApproved: false,
        mode: "Online",
        studentsCount: 10,
        rating: 4.8
      }
    });
    
    console.log('Course created successfully:', course.id);
  } catch (err) {
    console.error('Course creation failed:', err.message);
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
