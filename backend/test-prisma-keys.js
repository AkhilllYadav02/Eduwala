const { PrismaClient } = require('@prisma/client');
console.log('Testing Prisma 7 with direct url property...');
try {
    const prisma = new PrismaClient({
        url: "postgresql://postgres:1234@localhost:5432/eduwala"
    });
    console.log('Constructed with url property successfully');
} catch (e) {
    console.log('url property failed');
}

console.log('Testing Prisma 7 with datasources.db.url property...');
try {
    const prisma = new PrismaClient({
        datasources: {
            db: {
                url: "postgresql://postgres:1234@localhost:5432/eduwala"
            }
        }
    });
    console.log('Constructed with datasources.db.url successfully');
} catch (e) {
    console.log('datasources.db.url failed');
}

console.log('Testing Prisma 7 with datasource.url property...');
try {
    const prisma = new PrismaClient({
        datasource: {
            url: "postgresql://postgres:1234@localhost:5432/eduwala"
        }
    });
    console.log('Constructed with datasource.url successfully');
} catch (e) {
    console.log('datasource.url failed');
}
