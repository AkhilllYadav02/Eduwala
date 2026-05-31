import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const commonPassword = 'admin274401';
    const hashedPassword = await bcrypt.hash(commonPassword, 10);

    console.log('🌱 Starting database seeding...');

    const users = [
        {
            email: 'admin@eduwala.com',
            name: 'Primary Admin',
            role: Role.ADMIN,
        },
        {
            email: 'marketing@eduwala.com',
            name: 'Marketing Lead',
            role: Role.MARKETING_MANAGER,
        },
        {
            email: 'student@eduwala.com',
            name: 'Test Student',
            role: Role.STUDENT,
        },
        {
            email: 'institution@eduwala.com',
            name: 'Test Institution',
            role: Role.INSTITUTION,
        },
    ];

    console.log('👤 Seeding users...');
    for (const userData of users) {
        await prisma.user.upsert({
            where: { email: userData.email },
            update: {
                role: userData.role,
                password: hashedPassword,
            },
            create: {
                ...userData,
                password: hashedPassword,
                careerGoal: `Goal for ${userData.role}`,
                budgetRange: '0-5000',
                targetLocation: 'Remote',
            },
        });
    }

    // 2. Seed Categories
    console.log('📂 Seeding categories...');
    const categories = [
        { name: 'Development', description: 'Software development, web, mobile, and programming courses.' },
        { name: 'Business', description: 'Entrepreneurship, management, finance, and business strategy.' },
        { name: 'Design', description: 'UI/UX design, graphic design, and creative fundamentals.' },
        { name: 'Marketing', description: 'Digital marketing, SEO, social media, and growth strategies.' },
        { name: 'IT & Software', description: 'IT certifications, cloud, networking, and software tools.' },
    ];

    for (const cat of categories) {
        await prisma.category.upsert({
            where: { name: cat.name },
            update: {},
            create: cat,
        });
    }

    // 3. Seed Integrations
    console.log('🔌 Seeding integrations...');
    const integrations = [
        {
            name: 'Razorpay',
            slug: 'razorpay',
            description: 'Payment gateway integration for processing course enrollments.',
            icon: '💳',
            apiKeyRef: 'RAZORPAY_KEY',
            visibleToRole: Role.ADMIN,
        },
        {
            name: 'OpenAI',
            slug: 'openai',
            description: 'AI-powered mock test generation and analysis.',
            icon: '🤖',
            apiKeyRef: 'OPENAI_API_KEY',
            visibleToRole: Role.ADMIN,
        },
        {
            name: 'Cloudinary',
            slug: 'cloudinary',
            description: 'Image and video hosting and transformation.',
            icon: '☁️',
            apiKeyRef: 'CLOUDINARY_URL',
            visibleToRole: Role.ADMIN,
        },
        {
            name: 'SMTP Email',
            slug: 'smtp',
            description: 'Email service for newsletters and notifications.',
            icon: '📧',
            apiKeyRef: 'SMTP_PASSWORD',
            visibleToRole: Role.MARKETING_MANAGER,
        },
        {
            name: 'Hostinger',
            slug: 'hostinger',
            description: 'Web hosting and domain management.',
            icon: '🌐',
            apiKeyRef: 'HOSTINGER_API_TOKEN',
            visibleToRole: Role.ADMIN,
        },
    ];

    for (const integration of integrations) {
        await prisma.integration.upsert({
            where: { slug: integration.slug },
            update: {
                visibleToRole: integration.visibleToRole,
                description: integration.description,
                icon: integration.icon,
            },
            create: integration,
        });
    }

    console.log('✅ Seeding completed successfully!');
}

main()
    .catch((e) => {
        console.error('❌ Error during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
