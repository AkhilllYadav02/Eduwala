import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createRootAdmin() {
  const email = 'root@eduwala.com';
  const password = 'root123456';
  const hashedPassword = await bcrypt.hash(password, 10);

  console.log('🌱 Creating recovery root admin user...');

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      role: Role.ADMIN,
    },
    create: {
      email,
      name: 'Recovery Root Admin',
      password: hashedPassword,
      role: Role.ADMIN,
      careerGoal: 'System Recovery',
      budgetRange: '0',
      targetLocation: 'Cloud',
    },
  });

  console.log(`✅ Recovery admin created successfully!`);
  console.log(`📧 Email: ${email}`);
  console.log(`🔑 Password: ${password}`);
}

createRootAdmin()
  .catch((e) => {
    console.error('❌ Error creating root admin:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
