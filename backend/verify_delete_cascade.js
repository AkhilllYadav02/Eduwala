const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyDelete() {
  console.log('--- Starting Deletion Verification ---');
  
  try {
    // 1. Create a dummy user
    const user = await prisma.user.create({
      data: {
        email: `test_delete_${Date.now()}@example.com`,
        name: 'Test Delete User',
        role: 'STUDENT',
      },
    });
    console.log(`Created user: ${user.id}`);

    // 2. Create some related activity
    // Enrollment
    const course = await prisma.course.findFirst();
    if (course) {
        await prisma.enrollment.create({
            data: {
                userId: user.id,
                courseId: course.id,
            }
        });
        console.log(`Created enrollment for course: ${course.title}`);
    }

    // Transaction
    await prisma.transaction.create({
        data: {
            userId: user.id,
            amount: 999,
            status: 'SUCCESS',
            orderId: 'TEST_ORDER_123'
        }
    });
    console.log('Created transaction for user');

    // 3. Try to delete the user
    console.log('Attempting to delete user...');
    await prisma.user.delete({
      where: { id: user.id },
    });
    console.log('User deleted successfully (Schema Cascade worked!)');

    // 4. Double check related data is gone
    const enrollments = await prisma.enrollment.findMany({ where: { userId: user.id } });
    const transactions = await prisma.transaction.findMany({ where: { userId: user.id } });
    
    if (enrollments.length === 0 && transactions.length === 0) {
        console.log('Verification PASSED: Related records were also deleted.');
    } else {
        console.log('Verification FAILED: Related records still exist!');
    }

  } catch (error) {
    console.error('Verification FAILED with error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyDelete();
