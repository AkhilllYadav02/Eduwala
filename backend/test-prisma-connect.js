const { PrismaClient } = require('@prisma/client');

async function test(name, options) {
    console.log(`\nTesting ${name}...`);
    const prisma = new PrismaClient(options);
    try {
        await prisma.$connect();
        console.log(`  PASSED: ${name} connected successfully`);
    } catch (e) {
        console.log(`  FAILED: ${name} connection failed:`, e.message);
    } finally {
        await prisma.$disconnect();
    }
}

async function main() {
    await test('datasources.db.url', {
        datasources: {
            db: {
                url: "postgresql://postgres:1234@localhost:5432/eduwala"
            }
        }
    });

    await test('datasource.url', {
        datasource: {
            url: "postgresql://postgres:1234@localhost:5432/eduwala"
        }
    });
}

main();
