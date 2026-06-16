const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
    const vids = await p.video.findMany({
        include: {
            module: {
                include: {
                    course: { select: { id: true, title: true } }
                }
            }
        }
    });

    console.log(`Total videos: ${vids.length}`);
    vids.forEach(v => {
        console.log(`---`);
        console.log(`  ID: ${v.id}`);
        console.log(`  Title: ${v.title}`);
        console.log(`  URL: ${JSON.stringify(v.url)}`);
        console.log(`  Course: ${v.module?.course?.title}`);
    });
}

main().then(() => p.$disconnect()).catch(e => { console.error(e); p.$disconnect(); });
