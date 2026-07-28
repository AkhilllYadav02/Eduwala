const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Cleaning up placeholder testimonials...");
    const courses = await prisma.course.findMany();
    let cleaned = 0;
    
    for (const course of courses) {
        if (course.pageConfig && course.pageConfig.testimonials) {
            const originalLength = course.pageConfig.testimonials.length;
            // Filter out the known placeholders
            const filteredTestimonials = course.pageConfig.testimonials.filter(t => {
                const name = t.name || "";
                return !(
                    name === "[Name]" || 
                    name === "Priya Sharma" || 
                    name === "Rahul Verma"
                );
            });
            
            if (filteredTestimonials.length !== originalLength) {
                const newConfig = { ...course.pageConfig, testimonials: filteredTestimonials };
                await prisma.course.update({
                    where: { id: course.id },
                    data: { pageConfig: newConfig }
                });
                cleaned++;
                console.log(`Cleaned up placeholders for course: ${course.title}`);
            }
        }
    }
    console.log(`Cleanup complete. Cleaned ${cleaned} courses.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
