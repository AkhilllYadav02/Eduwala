const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const userId = 'bdcbcefd-d4a7-4f94-a2fd-3e722c9a4923'; // EITM
  
  try {
    const defaultCourse = await prisma.course.create({
      data: {
        title: 'General Inquiry / Institutional Programs',
        description: 'Default placeholder course for institutional inquiries',
        institutionId: userId,
        published: true,
        isApproved: true,
        price: 0,
        category: 'General',
        instructor: 'Institution',
      },
    });
    console.log('Successfully created:', defaultCourse);
  } catch (e) {
    console.error('FAILED to create course:', e);
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
