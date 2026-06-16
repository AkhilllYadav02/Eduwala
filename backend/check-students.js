const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
    const students = await p.user.findMany({
        where: { role: 'STUDENT' },
        select: { id: true, email: true, name: true }
    });
    console.log('Students:');
    students.forEach(s => console.log(' -', s.email, '|', s.name));

    // Check if BUNNY_CDN_HOSTNAME is set
    console.log('\nEnv check:');
    console.log('BUNNY_CDN_HOSTNAME:', process.env.BUNNY_CDN_HOSTNAME || 'NOT SET');
    console.log('BUNNY_TOKEN_KEY:', process.env.BUNNY_TOKEN_KEY ? 'SET' : 'NOT SET');
}

main().then(() => p.$disconnect()).catch(e => { console.error(e); p.$disconnect(); });
