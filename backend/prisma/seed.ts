import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const commonPassword = 'admin274401';
    const hashedPassword = await bcrypt.hash(commonPassword, 10);

    console.log('🌱 Starting database seeding...');

    // 1. Seed Users for all Roles
    const users = [
        {
            email: 'superadmin@eduwala.com',
            name: 'Super Admin',
            role: Role.SUPER_ADMIN,
        },
        {
            email: 'admin@eduwala.com',
            name: 'Primary Admin',
            role: Role.ADMIN,
        },
        {
            email: 'academic@eduwala.com',
            name: 'Academic Head',
            role: Role.ACADEMIC_ADMIN,
        },
        {
            email: 'marketing@eduwala.com',
            name: 'Marketing lead',
            role: Role.MARKETING_MANAGER,
        },
        {
            email: 'sales@eduwala.com',
            name: 'Sales Executive',
            role: Role.SALES_TEAM,
        },
        {
            email: 'support@eduwala.com',
            name: 'Support Agent',
            role: Role.SUPPORT_TEAM,
        },
        {
            email: 'student@eduwala.com',
            name: 'Test Student',
            role: Role.STUDENT,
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
        { name: 'Web Development', description: 'Learn to build modern websites and web applications.' },
        { name: 'Data Science', description: 'Analyze data and build machine learning models.' },
        { name: 'Marketing', description: 'Digital marketing, SEO, and social media strategies.' },
        { name: 'Design', description: 'UI/UX design and graphic design fundamentals.' },
        { name: 'Personal Development', description: 'Soft skills and leadership training.' },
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
            visibleToRole: Role.SUPER_ADMIN,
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
            visibleToRole: Role.ACADEMIC_ADMIN,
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
            visibleToRole: Role.SUPER_ADMIN,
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
