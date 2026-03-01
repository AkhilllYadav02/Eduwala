"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    const commonPassword = 'admin274401';
    const hashedPassword = await bcrypt.hash(commonPassword, 10);
    console.log('🌱 Starting database seeding...');
    const users = [
        {
            email: 'superadmin@eduwala.com',
            name: 'Super Admin',
            role: client_1.Role.SUPER_ADMIN,
        },
        {
            email: 'admin@eduwala.com',
            name: 'Primary Admin',
            role: client_1.Role.ADMIN,
        },
        {
            email: 'academic@eduwala.com',
            name: 'Academic Head',
            role: client_1.Role.ACADEMIC_ADMIN,
        },
        {
            email: 'marketing@eduwala.com',
            name: 'Marketing lead',
            role: client_1.Role.MARKETING_MANAGER,
        },
        {
            email: 'sales@eduwala.com',
            name: 'Sales Executive',
            role: client_1.Role.SALES_TEAM,
        },
        {
            email: 'support@eduwala.com',
            name: 'Support Agent',
            role: client_1.Role.SUPPORT_TEAM,
        },
        {
            email: 'student@eduwala.com',
            name: 'Test Student',
            role: client_1.Role.STUDENT,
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
    console.log('🔌 Seeding integrations...');
    const integrations = [
        {
            name: 'Razorpay',
            slug: 'razorpay',
            description: 'Payment gateway integration for processing course enrollments.',
            icon: '💳',
            apiKeyRef: 'RAZORPAY_KEY',
            visibleToRole: client_1.Role.SUPER_ADMIN,
        },
        {
            name: 'OpenAI',
            slug: 'openai',
            description: 'AI-powered mock test generation and analysis.',
            icon: '🤖',
            apiKeyRef: 'OPENAI_API_KEY',
            visibleToRole: client_1.Role.ADMIN,
        },
        {
            name: 'Cloudinary',
            slug: 'cloudinary',
            description: 'Image and video hosting and transformation.',
            icon: '☁️',
            apiKeyRef: 'CLOUDINARY_URL',
            visibleToRole: client_1.Role.ACADEMIC_ADMIN,
        },
        {
            name: 'SMTP Email',
            slug: 'smtp',
            description: 'Email service for newsletters and notifications.',
            icon: '📧',
            apiKeyRef: 'SMTP_PASSWORD',
            visibleToRole: client_1.Role.MARKETING_MANAGER,
        },
        {
            name: 'Hostinger',
            slug: 'hostinger',
            description: 'Web hosting and domain management.',
            icon: '🌐',
            apiKeyRef: 'HOSTINGER_API_TOKEN',
            visibleToRole: client_1.Role.SUPER_ADMIN,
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
//# sourceMappingURL=seed.js.map