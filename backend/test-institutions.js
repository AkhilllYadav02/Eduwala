const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
  try {
    const insts = await prisma.user.findMany({
      where: { role: 'INSTITUTION' },
      include: {
        institutionProfile: true,
        _count: {
          select: {
            managedCourses: true,
            receivedLeads: true,
          },
        },
      },
    });

    console.log('--- Institutions found in database ---');
    insts.forEach(inst => {
      console.log(`- ${inst.name} (${inst.email})`);
      console.log(`  Profile: ${inst.institutionProfile ? inst.institutionProfile.instituteName : 'NULL'}`);
      console.log(`  Courses: ${inst._count.managedCourses}`);
      console.log(`  Leads: ${inst._count.receivedLeads}`);
    });

    if (insts.length === 0) {
      console.log('No institutions found. Creating a test institution...');
      const testInst = await prisma.user.create({
        data: {
          email: 'test-inst@eduwala.com',
          password: 'password123',
          name: 'Test University',
          role: 'INSTITUTION',
          institutionProfile: {
            create: {
              instituteName: 'Test University Campus',
              contactNumber: '1234567890',
              address: '123 Test St, Education City',
            }
          }
        }
      });
      console.log(`Created test institution: ${testInst.email}`);
    }
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

test();
