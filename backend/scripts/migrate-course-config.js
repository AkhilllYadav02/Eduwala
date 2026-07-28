const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function getCourseConfig(title = "", category = "") {
    const t = title.toLowerCase();
    const c = category.toLowerCase();
    
    if (t.includes("mba") || t.includes("business") || t.includes("management") || c.includes("business") || c.includes("management") || t.includes("career guidance")) {
        return {
            heroTitle: "Is an MBA Right for You?",
            heroDescription: "Get a 50-minute expert career roadmap that tells you — before you spend lakhs — whether an MBA is actually worth it for you.\nEverything you need to know about careers, colleges, costs, placements, ROI and long-term growth. No guesswork. No generic advice.",
            areYouFeeling: [
                'Parents pushing you toward one career, friends pulling you toward another',
                'Scrolling YouTube for "is MBA worth it" videos at 1am and still no clearer',
                'Weeks of research and you\'re more confused than when you started',
                'Terrified of spending ₹10-25 lakhs on the wrong decision',
                'Everyone has an opinion — nobody has your actual answer'
            ],
            whatYouWillLearn: [
                'Know whether an MBA will actually increase your salary over the next 10 years',
                'Compare real subjects — Finance, Marketing, Operations, Analytics, Leadership — in plain language',
                'Decide offline vs online MBA using real cost and outcome data, not opinions',
                'Get a 50-minute session built entirely around your background, goals and budget',
                'Walk away with a research-backed roadmap, not a generic template'
            ],
            afterSession: [
                'Whether this career is actually right for you',
                'Expected salary — realistic numbers, not brochure numbers',
                'The skills you\'ll actually need to build',
                'Future demand for this career over the next 5-10 years',
                'The best-fit colleges for your profile and budget',
                'A realistic timeline from decision to placement',
                'The real investment required — fees, living costs, opportunity cost',
                'Your expected ROI, calculated for your specific situation'
            ],
            beforeAfter: [
                { before: 'Confused about which career is right', after: 'A clear, personalized roadmap' },
                { before: 'Watching random YouTube videos for answers', after: 'A concrete, step-by-step action plan' },
                { before: 'Afraid of making the wrong ₹10-25L decision', after: 'Confidence backed by real data' },
                { before: 'Listening to everyone\'s opinion', after: 'Expert, unbiased advice built for you' },
                { before: 'No direction, no timeline', after: 'A clear path with milestones' }
            ],
            testimonials: [
                {
                    name: "Priya Sharma",
                    role: "Marketing Analyst",
                    quote: "The career clarity I got from this program was incredible. I finally knew which specialization suited my budget and goals.",
                },
                {
                    name: "Rahul Verma",
                    role: "Software Engineer",
                    quote: "I was confused between backend and management. This session broke down the real ROI of each option and recommended the smartest path for me.",
                },
                {
                    name: "[Name]",
                    role: "[Current role]",
                    quote: "[Quote — specific confusion before, specific outcome after: salary jump, college shortlist, or timeline clarity]",
                },
                {
                    name: "[Name]",
                    role: "[Current role]",
                    quote: "[Quote — parents/peer pressure resolved by a data-backed session]",
                }
            ],
            bonuses: [
                'Bonus 1: A downloadable MBA cost-vs-ROI calculator template',
                'Bonus 2: Access to the EduWala alumni community for peer perspectives',
                'Bonus 3: A follow-up email with your personalized action checklist'
            ],
            howItWorks: [
                '1. Enroll for ₹149 and get instant access',
                '2. Complete the 50-minute guided session at your own pace',
                '3. Fill a short profile form so the roadmap reflects your background and goals',
                '4. Walk away with a personalized MBA decision roadmap — colleges, costs, ROI, timeline'
            ],
            forYes: [
                'Working professionals confused between MBA specializations — Product, Strategy, Consulting, Analytics',
                'Final-year students weighing an MBA against a job offer or another postgrad path',
                'Anyone comparing offline vs online MBA formats and unsure which fits their goals'
            ],
            forNo: [
                'Anyone expecting a guaranteed placement package — this is an honest decision-making course, not a job guarantee',
                'Anyone who has already finalized their college and specialization and just needs application help'
            ],
            faqs: [
                {q:'Is this for a specific MBA specialization?',a:'No — this session is designed to help you decide whether an MBA is right for you at all, and if so, which specialization fits your goals. It\'s not locked to one track.'},
                {q:'I\'m confused between online and offline MBA. Will this help?',a:'Yes. The session compares both formats using real cost and outcome data so you can choose based on facts, not opinions.'},
                {q:'I already work full-time. Is MBA even possible for me?',a:'Yes. We\'ll walk through executive and part-time MBA options alongside full-time ones, matched to your schedule and goals.'},
                {q:'What happens after I finish?',a:'You\'ll receive a personalized roadmap covering colleges, costs, ROI and next steps, plus access to the EduWala alumni community.'},
                {q:'Who is conducting this session, and what are their credentials?',a:'[Answer once mentor bio is finalized — reference the Meet Your Mentor section.]'},
                {q:'Is the ₹149 fee refundable if I don\'t find it useful?',a:'[Confirm refund policy with the team before publishing.]'}
            ]
        };
    }
    
    if (t.includes("ai") || t.includes("ml") || t.includes("data science") || t.includes("intelligence") || c.includes("ai") || c.includes("ml")) {
        return {
            whatYouWillLearn: [
                'Whether your background makes you a strong MS candidate',
                'Real difference between govt, private, online and international programs',
                'How many hours per week this actually demands',
                'Exact skills recruiters check — and how to prove you have them',
                'Resume, GitHub and LinkedIn setup that gets you shortlisted',
                'How to calculate your real ROI before spending on fees'
            ],
            forYes: [
                'Working professionals considering a switch into AI / ML',
                'Final-year students deciding between MS in AI and a job',
                'Anyone shortlisting 2–3 AI programs and unable to decide'
            ],
            forNo: ['Not for people looking for placement guarantees — this is a clarity course, not a hiring agency.'],
            faqs: [
                {q:'Is this a coding / technical course?',a:'No. This is a career clarity course. It answers whether AI / ML is the right path for you, not how to code in Python.'},
                {q:'Will this guarantee me admission or a job?',a:'No course can guarantee that. This course gives you the clarity to make the right decision and prepare correctly.'},
                {q:'I already know the basics of AI. Is this still useful?',a:'Yes — most learners know the basics but are unclear on cost, timeline, and career ROI. That\'s exactly what this covers.'},
                {q:'What happens after I finish?',a:'You can book a 30-minute paid counselling session (₹1,000) where we personally recommend the right institute for your budget and goals.'}
            ]
        };
    }
    
    if (t.includes("full stack") || t.includes("fullstack") || t.includes("developer") || t.includes("engineering") || t.includes("coding") || c.includes("programming") || c.includes("technology")) {
        return {
            whatYouWillLearn: [
                'What "senior" full-stack engineering actually means beyond writing code',
                'The 5 pillars — Frontend, Backend, Database, Cloud, System Design',
                'A 5-question self-test to know if you\'re ready for senior-level roles',
                'Degrees vs Bootcamps vs Online Platforms — by actual outcomes, not marketing',
                'Realistic weekly time commitment whether you\'re working or studying full-time',
                'What big tech, startups and remote-first companies actually test for'
            ],
            forYes: [
                'Developers with 2+ years experience aiming for senior or global remote roles',
                'Self-taught or bootcamp-trained developers unsure if skills are senior-ready',
                'Anyone choosing between a degree, bootcamp, or self-learning path'
            ],
            forNo: ['Not for people expecting a guaranteed high package — this is an honest decision-making course.'],
            faqs: [
                {q:'Will this teach me to code?',a:'No — this is a career clarity course. It tells you what to learn and why, not how to write the code itself.'},
                {q:'I\'m self-taught with no degree. Is this still relevant?',a:'Yes — Module 4 specifically compares degrees, bootcamps, and self-learning paths by real outcomes.'},
                {q:'Does this help with remote / global job applications?',a:'Yes — Module 8 covers exactly what remote-first global companies test for differently from local companies.'},
                {q:'What happens after I finish?',a:'You can book a 30-minute paid counselling session (₹1,000) for a personalized skill-gap and career roadmap.'}
            ]
        };
    }
    
    // General fallback
    return {
        whatYouWillLearn: [
            `Go from beginner to expert in ${title || 'this course'}, even with no prior experience.`,
            "Build a portfolio of real-world projects that will impress recruiters.",
            "Master the same tools and techniques used by industry professionals.",
            "Develop the confidence to tackle complex challenges and build advanced applications.",
            "Unlock new career opportunities and increase your earning potential."
        ],
        forYes: [
            'Students wanting to explore career paths in this field',
            'Professionals looking to switch roles or industries',
            'Anyone who wants to learn from industry experts'
        ],
        forNo: ['Not for individuals expecting placement guarantees or instant job offers.'],
        faqs: [
            {q:'Is this program suitable for me?',a:'Yes, whether you are a beginner or looking to upskill, this program is designed to guide you step-by-step from foundations to advanced concepts.'},
            {q:'What outcomes can I expect?',a:'You will gain practical skills, build a strong portfolio, and be well-prepared to transition into your desired role or secure admissions in top universities.'},
            {q:'Will I receive career or admission support?',a:'Yes, we provide 1:1 mentorship, resume reviews, interview preparation, and dedicated career guidance.'},
            {q:'How long will I have access?',a:'You will have lifetime access to the course materials, including all future updates and additions.'},
            {q:'What happens after completing the program?',a:'Upon completion, you receive an industry-verified certificate and can immediately utilize our career support services to start applying.'},
            {q:'How can I contact mentors or support?',a:'You can reach out via the 24/7 dedicated learner support channel or schedule 1:1 sessions with your mentors.'}
        ]
    };
}

async function main() {
    console.log("Starting migration...");
    const courses = await prisma.course.findMany();
    let migrated = 0;
    
    for (const course of courses) {
        if (!course.pageConfig) {
            const config = getCourseConfig(course.title, course.category || "General");
            await prisma.course.update({
                where: { id: course.id },
                data: { pageConfig: config }
            });
            migrated++;
            console.log(`Migrated course: ${course.title}`);
        }
    }
    console.log(`Migration complete. Migrated ${migrated} courses.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
