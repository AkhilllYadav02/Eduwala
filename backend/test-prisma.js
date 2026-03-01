const { PrismaClient } = require('@prisma/client');
console.log('Testing Prisma 7 with datasourceUrl...');
const prisma = new PrismaClient({
    datasourceUrl: "postgresql://postgres:1234@localhost:5432/eduwala"
});

async function main() {
    try {
        await prisma.$connect();
        console.log('Successfully connected to database');
        const users = await prisma.user.findMany({ take: 1 });
        console.log('Query successful, found users:', users.length);
    } catch (e) {
        console.error('Connection failed:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
