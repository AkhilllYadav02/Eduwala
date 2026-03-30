import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function checkAdmin() {
  const email = 'admin@eduwala.com';
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    console.log(`❌ User ${email} not found.`);
  } else {
    console.log(`✅ User ${email} found!`);
    console.log('Role:', user.role);
    console.log('Has Password:', !!user.password);
    
    const passwordToTest = 'admin274401';
    const isValid = await bcrypt.compare(passwordToTest, user.password || '');
    console.log(`🔐 Password "${passwordToTest}" valid:`, isValid);
  }
}

checkAdmin()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
