const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    where: { role: 'INSTITUTION' }
  });

  const parseJson = (json) => {
    try {
      return typeof json === 'string' ? JSON.parse(json) : json;
    } catch (e) {
      return [];
    }
  };

  for (const user of users) {
    const profile = await prisma.institutionProfile.findUnique({
      where: { userId: user.id },
      include: {
        user: {
          select: {
            id: true,
            managedCourses: {
              where: {},
              select: {
                id: true,
                title: true,
                description: true,
                price: true,
                category: true,
                duration: true,
                mode: true,
                location: true,
                level: true,
                thumbnail: true,
                rating: true,
                studentsCount: true,
              },
            },
          },
        },
      },
    });

    if (!profile) {
      console.log(`No profile for institution user ${user.name} (${user.id})`);
      continue;
    }

    let courses = profile.user.managedCourses;
    console.log(`Institution: ${profile.instituteName}`);
    console.log(`Courses Count in DB relation: ${courses.length}`);

    if (courses.length === 0) {
      console.log('Managed courses is empty! Attempting default course creation...');
      try {
        const defaultCourse = await prisma.course.create({
          data: {
            title: 'General Inquiry / Institutional Programs',
            description: 'Default placeholder course for institutional inquiries',
            institutionId: user.id,
            published: true,
            isApproved: true,
            price: 0,
            category: 'General',
            instructor: 'Institution',
          },
        });
        console.log(`Successfully created default course: ${defaultCourse.title} (ID: ${defaultCourse.id})`);
        courses = [defaultCourse];
      } catch (e) {
        console.error('Failed to create default shadow course for institution', e);
      }
    } else {
      for (const c of courses) {
        console.log(` - ${c.title} (ID: ${c.id})`);
      }
    }
    console.log('-----------------------------\n');
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
