import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting to seed institution details...');

  const commonPassword = 'admin274401';
  const hashedPassword = await bcrypt.hash(commonPassword, 10);

  // 1. Ensure User exists and has role INSTITUTION
  const user = await prisma.user.upsert({
    where: { email: 'institution@eduwala.com' },
    update: {
      role: Role.INSTITUTION,
    },
    create: {
      email: 'institution@eduwala.com',
      name: 'Test Institution Owner',
      role: Role.INSTITUTION,
      password: hashedPassword,
    },
  });

  const institutionId = user.id;

  // 2. Create Category if needed
  const category = await prisma.category.upsert({
    where: { name: 'Development' },
    update: {},
    create: {
      name: 'Development',
      description: 'Software development, web, mobile, and programming courses.',
    },
  });

  // 3. Create or update Institution Profile
  const profile = await prisma.institutionProfile.upsert({
    where: { userId: institutionId },
    update: {
      instituteName: 'EduWala Institute of Technology & Management (EITM)',
      logo: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?q=80&w=200&auto=format&fit=crop',
      banner: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop',
      contactNumber: '+91 98765 43210',
      email: 'admissions@eit-eduwala.in',
      address: 'Sector 62, Noida, Uttar Pradesh, India',
      description: 'EduWala Institute of Technology & Management (EITM) is a premier higher education institution dedicated to nurturing global leaders in engineering, business, and technology. EITM offers world-class online and hybrid learning programs designed in collaboration with leading industry experts to ensure maximum career growth and practical skills acquisition.',
      website: 'https://eit-eduwala.in',
      admissionDeadline: 'July 31, 2026',
      placementDetails: '98% Placement Rate | 15 LPA Average Package',
      certifications: 'ISO 9001:2015 Certified | NAAC A+ Grade',
      accreditation: 'NAAC A+ Accredited | AICTE Approved',
      careerOpportunities: 'Software Engineer, Product Manager, Business Analyst, Data Scientist',
      whatYouLearn: 'Cutting edge engineering concepts, business leadership, full-stack software development, marketing and sales management.',
      mode: 'Online & Hybrid',
      brochureUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      gallery: [
        'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop'
      ],
      isPublished: true,
      rankings: [
        { source: 'NIRF Engineering', rank: '12th', year: '2025' },
        { source: 'Times Higher Education', rank: 'Top 50', year: '2025' },
        { source: 'Outlook India', rank: '5th Private', year: '2024' }
      ],
      benefits: [
        { title: 'Industry-Aligned Curriculum', description: 'Courses curated by top engineering leaders from Google, Amazon, and Microsoft.' },
        { title: 'Dual Certification', description: 'Receive an academic degree coupled with globally recognized vendor certifications.' },
        { title: '1-on-1 Mentorship', description: 'Personalized guidance from industry veterans to accelerate career progression.' },
        { title: 'Dedicated Placement Cell', description: 'Guaranteed interview opportunities with over 150+ hiring partners.' }
      ],
      hiringPartners: [
        { name: 'Google', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg' },
        { name: 'Amazon', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg' },
        { name: 'Microsoft', logo: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_Standard_translation.svg' },
        { name: 'Meta', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg' }
      ],
      faq: [
        { question: 'What is the duration of the courses?', answer: 'The undergraduate programs are 4 years, and post-graduate programs are 2 years. Certification paths range from 6 to 12 months.' },
        { question: 'Is financial aid or scholarship available?', answer: 'Yes, merit-based scholarships up to 50% are awarded to eligible candidates based on performance in qualifying exams.' },
        { question: 'Can I study while working?', answer: 'Absolutely. EITM offers flexible hybrid and weekend online classes tailored for working professionals.' }
      ],
      admissionProcess: [
        { title: 'Step 1: Online Application', description: 'Fill out the application form on the EduWala portal and upload required academic documents.' },
        { title: 'Step 2: Eligibility Check & Interview', description: 'Our academic panel will review the application and conduct an online technical and behavioral interview.' },
        { title: 'Step 3: Admission Offer & Enrollment', description: 'Selected students receive an official offer letter. Secure the seat by paying the initial registration fee.' }
      ],
      fees: [
        { program: 'Bachelor of Technology (B.Tech in CSE)', amount: 250000, details: 'Per Annum. Includes lab charges, tuition, exam fees, and online learning portal access.' },
        { program: 'Master of Business Administration (MBA)', amount: 320000, details: 'Per Annum. Includes global immersion program cost, study material, and mentorship fees.' },
        { program: 'Advanced Full Stack Web Development', amount: 95000, details: 'Full Course Fee. EMI options available starting at ₹7,500/month.' }
      ],
      degreeCertificate: {
        imageUrl: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?q=80&w=800&auto=format&fit=crop',
        description: 'EITM Official Degree Certificate awarded upon successful completion of the course, recognized globally.'
      }
    },
    create: {
      userId: institutionId,
      instituteName: 'EduWala Institute of Technology & Management (EITM)',
      logo: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?q=80&w=200&auto=format&fit=crop',
      banner: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop',
      contactNumber: '+91 98765 43210',
      email: 'admissions@eit-eduwala.in',
      address: 'Sector 62, Noida, Uttar Pradesh, India',
      description: 'EduWala Institute of Technology & Management (EITM) is a premier higher education institution dedicated to nurturing global leaders in engineering, business, and technology. EITM offers world-class online and hybrid learning programs designed in collaboration with leading industry experts to ensure maximum career growth and practical skills acquisition.',
      website: 'https://eit-eduwala.in',
      admissionDeadline: 'July 31, 2026',
      placementDetails: '98% Placement Rate | 15 LPA Average Package',
      certifications: 'ISO 9001:2015 Certified | NAAC A+ Grade',
      accreditation: 'NAAC A+ Accredited | AICTE Approved',
      careerOpportunities: 'Software Engineer, Product Manager, Business Analyst, Data Scientist',
      whatYouLearn: 'Cutting edge engineering concepts, business leadership, full-stack software development, marketing and sales management.',
      mode: 'Online & Hybrid',
      brochureUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      gallery: [
        'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop'
      ],
      isPublished: true,
      rankings: [
        { source: 'NIRF Engineering', rank: '12th', year: '2025' },
        { source: 'Times Higher Education', rank: 'Top 50', year: '2025' },
        { source: 'Outlook India', rank: '5th Private', year: '2024' }
      ],
      benefits: [
        { title: 'Industry-Aligned Curriculum', description: 'Courses curated by top engineering leaders from Google, Amazon, and Microsoft.' },
        { title: 'Dual Certification', description: 'Receive an academic degree coupled with globally recognized vendor certifications.' },
        { title: '1-on-1 Mentorship', description: 'Personalized guidance from industry veterans to accelerate career progression.' },
        { title: 'Dedicated Placement Cell', description: 'Guaranteed interview opportunities with over 150+ hiring partners.' }
      ],
      hiringPartners: [
        { name: 'Google', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg' },
        { name: 'Amazon', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg' },
        { name: 'Microsoft', logo: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_Standard_translation.svg' },
        { name: 'Meta', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg' }
      ],
      faq: [
        { question: 'What is the duration of the courses?', answer: 'The undergraduate programs are 4 years, and post-graduate programs are 2 years. Certification paths range from 6 to 12 months.' },
        { question: 'Is financial aid or scholarship available?', answer: 'Yes, merit-based scholarships up to 50% are awarded to eligible candidates based on performance in qualifying exams.' },
        { question: 'Can I study while working?', answer: 'Absolutely. EITM offers flexible hybrid and weekend online classes tailored for working professionals.' }
      ],
      admissionProcess: [
        { title: 'Step 1: Online Application', description: 'Fill out the application form on the EduWala portal and upload required academic documents.' },
        { title: 'Step 2: Eligibility Check & Interview', description: 'Our academic panel will review the application and conduct an online technical and behavioral interview.' },
        { title: 'Step 3: Admission Offer & Enrollment', description: 'Selected students receive an official offer letter. Secure the seat by paying the initial registration fee.' }
      ],
      fees: [
        { program: 'Bachelor of Technology (B.Tech in CSE)', amount: 250000, details: 'Per Annum. Includes lab charges, tuition, exam fees, and online learning portal access.' },
        { program: 'Master of Business Administration (MBA)', amount: 320000, details: 'Per Annum. Includes global immersion program cost, study material, and mentorship fees.' },
        { program: 'Advanced Full Stack Web Development', amount: 95000, details: 'Full Course Fee. EMI options available starting at ₹7,500/month.' }
      ],
      degreeCertificate: {
        imageUrl: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?q=80&w=800&auto=format&fit=crop',
        description: 'EITM Official Degree Certificate awarded upon successful completion of the course, recognized globally.'
      }
    }
  });

  // 4. Create some courses linked to the institution
  const coursesToSeed = [
    {
      title: 'B.Tech Computer Science & Engineering',
      description: 'You will master computer engineering, code advanced software, manage complex databases, and architect scalable systems in this comprehensive program.',
      price: 250000,
      category: 'Development',
      categoryId: category.id,
      published: true,
      isFeatured: true,
      duration: '4 Years',
      mode: 'Hybrid',
      location: 'Noida, India',
      status: 'ACTIVE',
      isApproved: true,
      institutionId: institutionId,
      instructor: 'Dr. Ramesh Sharma',
      shortDesc: 'Complete CSE degree with Cloud & AI specialization.',
      fullDesc: 'You will prepare for the future of tech by building cloud infrastructures, developing machine learning models, and mastering modern software engineering practices.',
      creditReward: 100,
      level: 'Advanced'
    },
    {
      title: 'Advanced Full Stack Web Development Program',
      description: 'You will build production-grade web applications with React, Node.js, Next.js, and deploy them confidently to cloud platforms.',
      price: 95000,
      category: 'Development',
      categoryId: category.id,
      published: true,
      isFeatured: true,
      duration: '6 Months',
      mode: 'Online',
      location: 'Remote',
      status: 'ACTIVE',
      isApproved: true,
      institutionId: institutionId,
      instructor: 'Prateek Shukla',
      shortDesc: 'Job ready full stack engineering program.',
      fullDesc: 'You will master the modern JavaScript ecosystem, build real production-grade applications, and graduate hire-ready.',
      creditReward: 50,
      level: 'Beginner'
    }
  ];

  for (const courseData of coursesToSeed) {
    const existing = await prisma.course.findFirst({
      where: {
        title: courseData.title,
        institutionId: institutionId
      }
    });

    if (existing) {
      await prisma.course.update({
        where: { id: existing.id },
        data: courseData
      });
    } else {
      await prisma.course.create({
        data: courseData
      });
    }
  }

  console.log('✅ Seeding completed! EITM Institution and Courses are successfully seeded.');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
