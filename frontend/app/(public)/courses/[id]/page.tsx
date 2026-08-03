"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
    Clock,
    CheckCircle2,
    PlayCircle,
    Globe,
    ChevronRight,
    AlertCircle,
    BookOpen,
    Lock,
    Loader2,
    Star,
    ShieldCheck,
    LifeBuoy,
    Trophy,
    GraduationCap,
    TrendingUp,
    Briefcase
} from "lucide-react";
import { LeadFormDialog } from "@/components/marketing/LeadFormDialog";
import { CallbackDialog } from "@/components/marketing/CallbackDialog";
import { Rankings } from "@/components/institution/Rankings";
import { TestimonialCard } from "@/components/marketing/TestimonialCard";
import { StatsBanner } from "@/components/marketing/StatsBanner";
import { UniversitiesSection } from "@/components/marketing/UniversitiesSection";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import adminService from "@/services/admin.service";
import publicService from "@/services/public.service";
import { studentService } from "@/services/student.service";
import paymentService from "@/services/payment.service";

/** Convert a Google Drive share/view URL to a direct embeddable image URL */
function resolveGDriveImageUrl(url: string): string {
    if (!url) return "";
    const match = url.match(/drive\.google\.com\/file\/d\/([^/?]+)/);
    if (match) return `https://lh3.googleusercontent.com/d/${match[1]}`;
    return url;
}

type VideoEmbed = {
    type: "iframe" | "video";
    src: string;
    platform: "youtube" | "gdrive" | "instagram" | "bunny" | "direct";
};

function getVideoEmbed(url: string): VideoEmbed {
    // Google Drive: convert /view to /preview
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (driveMatch) {
        return { type: "iframe", src: `https://drive.google.com/file/d/${driveMatch[1]}/preview`, platform: "gdrive" };
    }
    // YouTube
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/);
    if (ytMatch) {
        return { type: "iframe", src: `https://www.youtube.com/embed/${ytMatch[1]}`, platform: "youtube" };
    }
    // Instagram reels / posts
    const instaMatch = url.match(/instagram\.com\/(?:reel|p)\/([^/?#]+)/);
    if (instaMatch) {
        return { type: "iframe", src: `https://www.instagram.com/reel/${instaMatch[1]}/embed/`, platform: "instagram" };
    }
    // Bunny Stream embed player (mediadelivery.net iframe)
    if (url.includes("mediadelivery.net")) {
        return { type: "iframe", src: url, platform: "bunny" };
    }
    // Bunny CDN — stored path (/courses/...) or signed CDN URL (https://eduwala.b-cdn.net/...)
    // These are direct video files served via CDN, NOT embeddable iframe pages
    if (
        url.startsWith("/courses/") ||
        url.includes("b-cdn.net") ||
        url.includes("bunnycdn.com")
    ) {
        return { type: "video", src: url, platform: "bunny" };
    }
    // Direct video file (Cloudinary, etc.)
    return { type: "video", src: url, platform: "direct" };
}

/** Build an autoplay-ready src URL, respecting each platform's requirements */
function buildAutoplaySrc(embed: VideoEmbed): string {
    const { src, platform } = embed;
    const sep = src.includes("?") ? "&" : "?";
    if (platform === "youtube") {
        // YouTube requires both autoplay=1 AND mute=1 (browser autoplay policy)
        let result = src;
        if (!result.includes("autoplay")) result += `${sep}autoplay=1`;
        if (!result.includes("mute")) result += "&mute=1";
        return result;
    }
    if (platform === "gdrive") {
        // Google Drive iframes use autoplay=true
        if (src.includes("autoplay")) return src;
        return `${src}${sep}autoplay=true`;
    }
    if (platform === "bunny") {
        // Bunny Stream iframe embeds use autoplay=true
        let result = src;
        if (!result.includes("autoplay")) result += `${sep}autoplay=true`;
        return result;
    }
    // Instagram and other iframes — no reliable autoplay param
    return src;
}

/**
 * CourseVideoPlayer
 * - autoplay=true  → used for the course-level PREVIEW video (hero card)
 * - autoplay=false → used for lesson / modal videos (user-triggered)
 */
function CourseVideoPlayer({
    url,
    thumbnail,
    title,
    autoplay = false,
}: {
    url: string;
    thumbnail?: string;
    title: string;
    autoplay?: boolean;
}) {
    const embed = getVideoEmbed(url);
    if (embed.type === "iframe") {
        const iframeSrc = autoplay ? buildAutoplaySrc(embed) : embed.src;
        return (
            <iframe
                src={iframeSrc}
                title={title}
                className="w-full h-full rounded-xl"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
            />
        );
    }
    // Native <video> — autoplay only for the course preview, always muted to satisfy browser policy
    return (
        <video
            src={embed.src}
            controls
            autoPlay={autoplay}
            muted={autoplay}
            playsInline={autoplay}
            className="w-full h-full rounded-xl bg-black"
            poster={thumbnail ? resolveGDriveImageUrl(thumbnail) : undefined}
            preload="metadata"
        />
    );
}

// Skeleton Component
const CourseSkeleton = () => (
    <div className="min-h-screen bg-muted animate-pulse">
        <div className="bg-muted py-20 md:py-32 container">
            <div className="h-6 w-32 bg-gray-200 rounded-full mb-8" />
            <div className="h-12 w-3/4 bg-gray-200 rounded-lg mb-8" />
            <div className="h-24 w-full max-w-2xl bg-gray-200 rounded-lg mb-10" />
            <div className="flex gap-8">
                <div className="h-6 w-24 bg-gray-200 rounded" />
                <div className="h-6 w-24 bg-gray-200 rounded" />
            </div>
        </div>
    </div>
);

function getCourseConfig(title: string = "", category: string = "") {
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
            {q:'What happens after completing the program?',a:'Upon completion, you can immediately utilize our career support services to start applying.'},
            {q:'How can I contact mentors or support?',a:'You can reach out via the 24/7 dedicated learner support channel or schedule 1:1 sessions with your mentors.'}
        ]
    };
}

function FAQItem({ q, a }: { q: string; a: string }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="py-5">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex w-full items-center justify-between text-left font-normal text-lg text-slate-800 hover:text-[var(--color-ed-blue-primary)] transition-colors py-1 group"
            >
                <span>{q}</span>
                <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-[var(--color-ed-blue-primary)]/10 transition-colors ml-4">
                    <ChevronRight className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${isOpen ? "rotate-90 text-[var(--color-ed-blue-primary)]" : "group-hover:text-[var(--color-ed-blue-primary)]"}`} />
                </div>
            </button>
            <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100 mt-4" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                    <div className="p-5 rounded-xl bg-slate-50 text-base text-slate-600 leading-relaxed font-medium">
                        {a}
                    </div>
                </div>
            </div>
        </div>
    );
}

function transformCourseData(apiData: any) {
    const modules = apiData.modules || [];
    const totalLessons = modules.reduce((acc: number, mod: any) => acc + (mod.videos?.length || 0), 0);
    const fallbackConfig = getCourseConfig(apiData.title, apiData.category || "General");
    const config = apiData.pageConfig || fallbackConfig;

    return {
        id: apiData.id,
        title: apiData.title,
        description: apiData.description,
        price: apiData.price,
        currrency: "â‚¹",
        category: apiData.category || "General",
        thumbnail: apiData.thumbnail,
        mentor: {
            name: apiData.mentorName || apiData.instructor || "EduWala Expert",
            bio: apiData.mentorBio || "",
            image: apiData.mentorImage || "",
        },
        lessons: totalLessons,
        language: "English",
        lastUpdated: new Date(apiData.updatedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        institutionId: apiData.institutionId,
        mode: apiData.mode,
        location: apiData.location,
        shortDesc: apiData.shortDesc,
        creditReward: apiData.creditReward || 0,
        videoUrl: apiData.videoUrl || "",
        highlights: apiData.highlights || [],
        whatYouWillLearn: config.whatYouWillLearn,
        forYes: config.forYes,
        forNo: config.forNo,
        faqs: config.faqs,
        heroTitle: config.heroTitle || null,
        heroDescription: config.heroDescription || null,
        areYouFeeling: config.areYouFeeling || null,
        afterSession: config.afterSession || null,
        beforeAfter: config.beforeAfter || null,
        testimonials: config.testimonials || null,
        bonuses: config.bonuses || null,
        howItWorks: config.howItWorks || null,
        curriculum: modules.map((mod: any, index: number) => {
            const tag = index < Math.ceil(modules.length / 2) ? 'core' : 'career';
            return {
                title: mod.title,
                description: mod.description || "",
                tag,
                lessons: (mod.videos || []).map((vid: any) => ({
                    title: vid.title,
                    url: vid.url || "",
                    duration: "10:00",
                    isPreview: vid.isPreview === true
                }))
            };
        }),
        institution: apiData.institution ? {
            name: apiData.institution.name,
            logo: apiData.institution.institutionProfile?.logo,
            accreditation: apiData.institution.institutionProfile?.accreditation,
            rankings: (() => {
                const r = apiData.institution.institutionProfile?.rankings;
                if (!r) return [];
                try {
                    return typeof r === 'string' ? JSON.parse(r) : r;
                } catch (e) {
                    return [];
                }
            })()
        } : null
    };
}

export default function CourseDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status } = useSession();
    const id = params?.id as string;

    const [course, setCourse] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEnrolling, setIsEnrolling] = useState(false);
    const [isEnrolled, setIsEnrolled] = useState(false);
    const isApplying = false;
    const [isLeadDialogOpen, setIsLeadDialogOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [previewVideo, setPreviewVideo] = useState<{ url: string; title: string } | null>(null);
    const [promoVideos, setPromoVideos] = useState<Array<{ title: string; description?: string; url: string; source?: string }>>([]);

    const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);
    const [isReturning, setIsReturning] = useState(false);
    const [activeTab, setActiveTab] = useState<"all" | "core" | "career">("all");
    const [activeOverviewTab, setActiveOverviewTab] = useState<"highlights" | "feeling" | "learn" | "after" | "who">("highlights");
    const [isCallbackDialogOpen, setIsCallbackDialogOpen] = useState(false);

    const previewLessonUrl = course?.curriculum
        ?.flatMap((mod: any) => mod.lessons || [])
        ?.find((lesson: any) => lesson.isPreview && lesson.url)?.url || "";

    const activePreviewUrl = course?.videoUrl || previewLessonUrl;

    const handleApply = () => {
        setIsLeadDialogOpen(true);
    };

    const loadRazorpayScript = (): Promise<boolean> =>
        new Promise((resolve) => {
            if ((window as any).Razorpay) { resolve(true); return; }
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });

    const handleEnroll = async () => {
        if (status !== "authenticated" || !session?.user?.id) {
            toast.error("Please login to enroll in this course");
            if (typeof window !== "undefined") {
                sessionStorage.setItem("pendingEnrollCourseId", id);
            }
            router.push(`/login?callbackUrl=${encodeURIComponent(`/courses/${id}`)}`);
            return;
        }

        // Free course — direct enrollment
        if (!course.price || course.price === 0) {
            setIsEnrolling(true);
            try {
                await studentService.enrollCourse(session.user.id, id);
                toast.success("Successfully enrolled!");
                router.push(`/my-learning/${id}`);
            } catch {
                toast.error("Failed to enroll. You might already be enrolled.");
            } finally {
                setIsEnrolling(false);
            }
            return;
        }

        // Paid course — Razorpay checkout
        setIsEnrolling(true);

        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
            toast.error("Payment system unavailable. Please try again.");
            setIsEnrolling(false);
            return;
        }

        try {
            const order = await paymentService.createOrder(course.price, id);
            const courseName = encodeURIComponent(course.title);

            const rzp = new (window as any).Razorpay({
                key: order.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: order.currency,
                name: "EduWala",
                description: course.title,
                image: "/logo.png",
                order_id: order.orderId,
                handler: async (response: any) => {
                    try {
                        await paymentService.verifyPayment({
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature,
                            courseId: id,
                        });
                        router.push(`/payment/success?courseId=${id}&courseName=${courseName}`);
                    } catch {
                        router.push(`/payment/failure?courseId=${id}&courseName=${courseName}`);
                    }
                },
                prefill: {
                    name: session.user.name || "",
                    email: session.user.email || "",
                },
                theme: { color: "#4635B1" },
                modal: {
                    ondismiss: () => {
                        setIsEnrolling(false);
                        toast.error("Payment was cancelled.");
                    },
                },
            });

            rzp.on("payment.failed", () => {
                setIsEnrolling(false);
                router.push(`/payment/failure?courseId=${id}&courseName=${courseName}`);
            });

            rzp.open();
        } catch {
            toast.error("Could not initiate payment. Please try again.");
            setIsEnrolling(false);
        }
    };

    const renderCTAButtons = (classNameExtra = "") => {
        if (course.institutionId) {
            return (
                <Button
                    onClick={handleApply}
                    disabled={isApplying}
                    className={`rounded-xl px-6 py-3 bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white text-sm font-normal shadow-[0_20px_60px_rgba(0,208,132,0.35)] transition-all hover:scale-[1.02] ${classNameExtra}`}
                >
                    {isApplying ? "Processing..." : "Apply Now"}
                </Button>
            );
        }

        if (isEnrolled) {
            return (
                <Link href={`/my-learning/${id}`} className="w-full">
                    <Button className={`w-full rounded-xl px-6 py-3 bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white text-sm font-normal shadow-[0_20px_60px_rgba(0,208,132,0.35)] transition-all hover:scale-[1.02] flex items-center justify-center gap-2 ${classNameExtra}`}>
                        <BookOpen className="h-4 w-4" />
                        Continue Learning
                    </Button>
                </Link>
            );
        }

        return (
            <div className={`flex flex-col sm:flex-row gap-4 w-full ${classNameExtra}`}>
                <Button
                    onClick={handleEnroll}
                    disabled={isEnrolling}
                    className="flex-1 rounded-xl px-6 py-3 bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white text-sm font-normal shadow-[0_20px_60px_rgba(0,208,132,0.35)] transition-all hover:scale-[1.02]"
                >
                    {isEnrolling ? "Processing..." : course.price > 0 ? `Enroll Now — ₹${course.price}` : "Enroll Now (Free)"}
                </Button>
                <Button
                    variant="outline"
                    className="rounded-xl px-6 py-3 text-sm font-normal border-[rgba(70,53,177,0.35)] text-primary hover:border-[var(--color-ed-green-growth)] hover:text-[var(--color-ed-green-growth)]"
                >
                    Add to Learning Path
                </Button>
            </div>
        );
    };

    /* Data transformation to match UI needs
    function transformCourseData(apiData: any) {
        const modules = apiData.modules || [];
        const totalLessons = modules.reduce((acc: number, mod: any) => acc + (mod.videos?.length || 0), 0);

        return {
            id: apiData.id,
            title: apiData.title,
            description: apiData.description,
            price: apiData.price,
            currrency: "â‚¹",
            category: apiData.category || "General",
            thumbnail: apiData.thumbnail,
            mentor: {
                name: apiData.mentorName || apiData.instructor || "EduWala Expert",
                bio: apiData.mentorBio || "",
                image: apiData.mentorImage || "",
            },
            lessons: totalLessons,
            language: "English", // Default
            lastUpdated: new Date(apiData.updatedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            institutionId: apiData.institutionId,
            mode: apiData.mode,
            location: apiData.location,
            shortDesc: apiData.shortDesc,
            creditReward: apiData.creditReward || 0,
            videoUrl: apiData.videoUrl || "",
            videoGallery: [
                ...(apiData.videoUrl
                    ? [{
                        title: `${apiData.title} Overview`,
                        url: apiData.videoUrl,
                        source: "Course Preview",
                    }]
                    : []),
                ...modules.flatMap((mod: any) =>
                    (mod.videos || [])
                        .filter((vid: any) => vid?.url)
                        .map((vid: any) => ({
                            title: vid.title,
                            url: vid.url,
                            source: vid.isPreview ? "Preview" : mod.title,
                        }))
                ),
            ].slice(0, 8),
            highlights: apiData.highlights || [],
            whatYouWillLearn: [
                `Go from beginner to expert in ${apiData.title}, even with no prior experience.`,
                "Build a portfolio of real-world projects that will impress recruiters.",
                "Master the same tools and techniques used by industry professionals.",
                "Develop the confidence to tackle complex challenges and build advanced applications.",
                "Unlock new career opportunities and increase your earning potential."
            ],
            curriculum: modules.map((mod: any) => ({
                title: mod.title,
                lessons: (mod.videos || []).map((vid: any) => ({
                    title: vid.title,
                    url: vid.url || "",
                    duration: "10:00",
                    isPreview: vid.isPreview === true
                }))
            }))
        };
    } */

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const data = await adminService.getCourseById(id);
                setCourse(transformCourseData(data));
            } catch (err) {
                console.error("Failed to fetch course details", err);
                setError("Failed to load course details. Please try again later.");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) fetchCourse();
    }, [id]);

    useEffect(() => {
        if (status !== "authenticated" || !session?.user?.id || !id) return;
        studentService.getEnrolledCourses(session.user.id).then((enrollments) => {
            setIsEnrolled(enrollments.some((e) => e.courseId === id));
        }).catch(() => { });
    }, [status, session?.user?.id, id]);

    // Auto-enroll if pending enroll stored in sessionStorage
    useEffect(() => {
        if (status === "authenticated" && session?.user?.id && id && course && !isEnrolled && !isLoading) {
            const pendingEnroll = sessionStorage.getItem("pendingEnrollCourseId");
            if (pendingEnroll === id) {
                sessionStorage.removeItem("pendingEnrollCourseId");
                handleEnroll();
            }
        }
    }, [status, session, id, course, isEnrolled, isLoading]);

    useEffect(() => {
        const loadPromoVideos = async () => {
            try {
                const settings = await publicService.getLandingSettings();
                const rawVideos = settings.LANDING_PROMO_VIDEOS;
                const normalized = Array.isArray(rawVideos) ? rawVideos : [];
                setPromoVideos(
                    normalized
                        .filter((item: any) => item && typeof item.url === "string" && item.url.trim())
                        .map((item: any) => ({
                            title: item.title || "Promo Video",
                            description: item.description || "",
                            url: item.url,
                            source: item.source || "Promo",
                        }))
                );
            } catch (err) {
                console.error("Failed to load promo videos", err);
                setPromoVideos([]);
            }
        };

        loadPromoVideos();
    }, []);

    if (isLoading) return <CourseSkeleton />;

    if (error || !course) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
                <div className="h-20 w-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
                    <AlertCircle className="h-10 w-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-normal text-primary mb-2">Course Not Found</h2>
                <p className="text-gray-400 mb-8 max-w-sm">{error || "The course you are looking for does not exist or has been removed."}</p>
                <Link href="/courses">
                    <Button variant="outline" className="font-normal border-gray-200">Back to Courses</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Header Section - Premium Seamless Design */}
            <div className="pt-16 md:pt-20 pb-12 md:pb-16 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 50%, #312e81 100%)' }}>
                <div className="absolute inset-0 mesh-bg opacity-20 -z-10" />
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[var(--color-ed-blue-primary)]/10 rounded-full blur-[120px] -z-10 animate-pulse" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[var(--color-ed-green-growth)]/10 rounded-full blur-[100px] -z-10" />
                <div className="container relative z-10 px-4 md:px-6 lg:px-8">
                    <div className="grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,1fr)_460px] items-start">
                        
                        {/* 1. Top Left Area (Title & Description) */}
                        <div className="space-y-6 lg:col-start-1 lg:row-start-1">
                            <div className="flex flex-wrap gap-3">
                                <span className="bg-[var(--color-ed-blue-primary)]/20 text-[var(--color-ed-blue-primary)] px-4 py-2 rounded-full text-[10px] font-normal uppercase tracking-[0.2em]">
                                    {course.category}
                                </span>
                                <span className="bg-slate-400/20 text-slate-300 border border-slate-400/30 px-4 py-2 rounded-full text-[10px] font-normal uppercase tracking-[0.2em] shadow-[0_0_10px_rgba(148,163,184,0.1)]">
                                    Premium Program
                                </span>
                            </div>

                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-normal leading-[1.05] text-white tracking-tight whitespace-pre-line">
                                {course.heroTitle || course.title}
                            </h1>

                        </div>

                        {/* 2. Video Area (Mobile: Middle, Desktop: Right Column) */}
                        <div className="rounded-2xl overflow-hidden relative aspect-video shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] bg-blue-950 border border-blue-800/50 lg:col-start-2 lg:row-start-1 lg:row-span-2 mt-4 lg:mt-0">
                            {isEnrolling ? (
                                <div className="relative w-full h-full bg-blue-950 flex items-center justify-center rounded-xl">
                                    {course.thumbnail && <Image src={course.thumbnail} alt={course.title} fill className="object-cover opacity-30" />}
                                    <div className="absolute inset-0 bg-black/40" />
                                    <div className="relative z-10 flex flex-col items-center gap-2 text-center p-4">
                                        <Loader2 className="h-10 w-10 text-white animate-spin" />
                                        <span className="text-xs font-normal text-white uppercase tracking-[0.15em]">Opening Checkout...</span>
                                    </div>
                                </div>
                            ) : activePreviewUrl ? (
                                <CourseVideoPlayer url={activePreviewUrl} thumbnail={course.thumbnail} title={course.title} autoplay={isReturning} />
                            ) : course.thumbnail ? (
                                <div className="relative w-full h-full bg-blue-950 flex items-center justify-center cursor-pointer group">
                                    <Image src={course.thumbnail} alt={course.title} fill className="object-cover opacity-50 group-hover:opacity-30 transition-opacity" />
                                    <div className="relative z-10 h-20 w-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <PlayCircle className="h-10 w-10 text-white drop-shadow-md" />
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <div className="h-20 w-20 rounded-full bg-white/5 flex items-center justify-center shadow-lg border border-white/10">
                                        <PlayCircle className="h-10 w-10 text-slate-500" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 3. Bottom Left Area (Ratings, Info, CTA, Features) */}
                        <div className="space-y-6 lg:col-start-1 lg:row-start-2 pt-2 lg:pt-0">
                            <div className="space-y-4">
                                <p className="text-lg md:text-xl text-slate-300 leading-relaxed max-w-3xl whitespace-pre-line font-medium">
                                    {course.heroDescription || course.description}
                                </p>
                            </div>

                            {/* Ratings & Reviews */}
                            <div className="flex flex-wrap items-center gap-3 md:gap-4">
                                <div className="flex items-center text-amber-500 gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star key={star} className="w-5 h-5 fill-current" />
                                    ))}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-base font-normal text-white">4.9/5</span>
                                    <span className="text-sm font-normal text-slate-400 cursor-pointer hover:text-white transition-colors">
                                        (1,240+ verified reviews)
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-6 text-sm font-normal text-slate-400">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-[var(--color-ed-blue-primary)] text-white flex items-center justify-center text-xs font-normal tracking-wider shadow-lg shadow-[var(--color-ed-blue-primary)]/20">
                                        EW
                                    </div>
                                    <span>by <span className="text-white font-normal hover:text-[var(--color-ed-blue-primary)] cursor-pointer">Eduwala Team</span></span>
                                </div>
                                <div className="flex items-center gap-2 border-l border-slate-700 pl-6">
                                    <Globe className="h-4 w-4 text-slate-500" />
                                    {course.language}
                                </div>
                                <div className="flex items-center gap-2 border-l border-slate-700 pl-6">
                                    <Clock className="h-4 w-4 text-slate-500" />
                                    Updated {course.lastUpdated}
                                </div>
                            </div>

                            <div className="pt-2 space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-blue-900/30 p-4 rounded-xl border border-blue-800/50 max-w-xl">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className="text-3xl lg:text-4xl font-normal text-white tracking-tight">₹{course.price}</span>
                                            {course.price > 0 && <span className="text-sm lg:text-base font-normal text-slate-500 line-through">₹{Math.round(course.price * 1.5)}</span>}
                                        </div>
                                        <p className="text-[10px] sm:text-xs font-medium text-emerald-400 uppercase tracking-wider mt-1">
                                            One-time payment
                                        </p>
                                    </div>
                                    <div className="flex-1 shrink-0">
                                        {renderCTAButtons("w-full sm:w-auto")}
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4 text-sm font-normal text-slate-300">
                                    {[`${course.lessons} Practical Modules`, "Exclusive Alumni Network"].map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-3">
                                            <div className="h-6 w-6 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                                                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                            </div>
                                            {item}
                                        </div>
                                    ))}
                                </div>
                                
                                {course.creditReward > 0 && (
                                    <div className="flex items-center gap-3 text-sm font-normal">
                                        <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                                            <Trophy className="h-4 w-4 text-amber-400" />
                                        </div>
                                        <span className="text-slate-300">Earn <span className="text-amber-400 font-normal">{course.creditReward} EduCredits</span> on enrollment</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>



            <div className="container pt-4 pb-16 px-4 md:px-6 flex justify-center">
                <div className="w-full md:w-[80%] max-w-none">
                    {/* Unified Overview Section - Tabbed Interface */}
                    <div className="mb-16 md:mb-24">
                        <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-8 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                            {[
                                { id: "highlights", label: "Course Highlights", condition: course.highlights?.length > 0 },
                                { id: "feeling", label: "Are You Feeling...", condition: course.areYouFeeling?.length > 0 },
                                { id: "learn", label: "What You'll Learn", condition: course.whatYouWillLearn?.length > 0 },
                                { id: "after", label: "After This Session", condition: course.afterSession?.length > 0 },
                                { id: "who", label: "Who This Is For", condition: course.forYes?.length > 0 || course.forNo }
                            ].filter(t => t.condition).map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveOverviewTab(tab.id as any)}
                                    className={`px-6 py-3 rounded-xl whitespace-nowrap transition-all text-sm font-medium ${activeOverviewTab === tab.id ? "bg-white text-[var(--color-ed-blue-primary)] shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"}`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="bg-white rounded-2xl min-h-[300px]">
                            {/* Course Highlights */}
                            {activeOverviewTab === "highlights" && course.highlights?.length > 0 && (
                                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="grid md:grid-cols-2 gap-6 md:gap-8">
                                        {course.highlights.map((item: string, idx: number) => (
                                            <div key={idx} className="flex gap-5 p-6 rounded-xl bg-slate-50/80 transition-all hover:bg-slate-100 group border border-slate-100/50">
                                                <div className="h-12 w-12 rounded-xl bg-[var(--color-ed-blue-primary)]/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                    <CheckCircle2 className="h-6 w-6 text-[var(--color-ed-blue-primary)]" />
                                                </div>
                                                <span className="text-base md:text-lg font-normal text-slate-700 leading-relaxed">{item}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Are You Feeling... */}
                            {activeOverviewTab === "feeling" && course.areYouFeeling?.length > 0 && (
                                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        {course.areYouFeeling.map((item: string, idx: number) => (
                                            <div key={idx} className="flex gap-4 p-6 rounded-xl bg-amber-50/50 hover:bg-amber-50 transition-colors border border-amber-100/50">
                                                <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                                                    <AlertCircle className="h-5 w-5 text-amber-600" />
                                                </div>
                                                <span className="text-base md:text-lg font-medium text-slate-700 leading-relaxed pt-1">{item}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-8 p-6 md:p-8 rounded-xl bg-[var(--color-ed-blue-primary)]/5 text-lg text-[var(--color-ed-blue-primary)] font-normal italic text-center">
                                        Thousands of students make career decisions based on other people's opinions instead of their own facts. This session exists to change that — for you, specifically.
                                    </div>
                                </div>
                            )}

                            {/* What you'll learn */}
                            {activeOverviewTab === "learn" && course.whatYouWillLearn?.length > 0 && (
                                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="grid md:grid-cols-2 gap-6 md:gap-8">
                                        {course.whatYouWillLearn.map((item: string, idx: number) => (
                                            <div key={idx} className="flex gap-5 p-6 rounded-xl bg-emerald-50/50 hover:bg-emerald-50 transition-colors group border border-emerald-100/50">
                                                <div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                                                </div>
                                                <span className="text-base md:text-lg font-normal text-slate-700 leading-relaxed">{item}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* After This Session, You'll Know */}
                            {activeOverviewTab === "after" && course.afterSession?.length > 0 && (
                                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="grid md:grid-cols-2 gap-6 md:gap-8">
                                        {course.afterSession.map((item: string, idx: number) => (
                                            <div key={idx} className="flex gap-5 p-6 rounded-xl bg-slate-50/80 hover:bg-slate-100 transition-colors group border border-slate-100/50">
                                                <div className="h-12 w-12 rounded-xl bg-[var(--color-ed-blue-primary)]/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                    <CheckCircle2 className="h-6 w-6 text-[var(--color-ed-blue-primary)]" />
                                                </div>
                                                <span className="text-base md:text-lg font-normal text-slate-700 leading-relaxed">{item}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Who this is for */}
                            {activeOverviewTab === "who" && (course.forYes?.length > 0 || course.forNo) && (
                                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="grid md:grid-cols-2 gap-8 md:gap-12">
                                        {course.forYes?.length > 0 && (
                                            <div className="space-y-6">
                                                <h3 className="text-xl md:text-2xl font-normal text-slate-900 flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                                    </div>
                                                    Ideal for:
                                                </h3>
                                                <div className="space-y-4">
                                                    {course.forYes.map((item: string, idx: number) => (
                                                        <div key={idx} className="p-6 rounded-xl bg-emerald-50/50 text-base md:text-lg font-medium text-slate-700 border border-emerald-100/50">
                                                            {item}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {course.forNo && (
                                            <div className="space-y-6">
                                                <h3 className="text-xl md:text-2xl font-normal text-slate-900 flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-rose-100 flex items-center justify-center">
                                                        <AlertCircle className="h-5 w-5 text-rose-600" />
                                                    </div>
                                                    Who it is NOT for:
                                                </h3>
                                                <div className="space-y-4">
                                                    {Array.isArray(course.forNo) ? course.forNo.map((item: string, idx: number) => (
                                                        <div key={idx} className="p-6 rounded-xl bg-rose-50/50 text-base md:text-lg font-medium text-slate-700 border border-rose-100/50">
                                                            {item}
                                                        </div>
                                                    )) : (
                                                        <div className="p-6 rounded-xl bg-rose-50/50 text-base md:text-lg font-medium text-slate-700 border border-rose-100/50">
                                                            {course.forNo}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Where You Are vs. Where You'll Be */}
                    {course.beforeAfter?.length > 0 && (
                        <div className="mb-16 md:mb-24">
                            <h2 className="text-3xl md:text-5xl font-normal mb-10 text-slate-900 tracking-tight text-center md:text-left">
                                Where You Are vs. Where You'll Be
                            </h2>
                            <div className="bg-slate-50/80 rounded-2xl p-6 md:p-10">
                                <div className="grid grid-cols-2 gap-4 md:gap-8 mb-6 md:mb-8">
                                    <h3 className="text-xl md:text-2xl font-normal text-slate-500 text-center">Before EduWala</h3>
                                    <h3 className="text-xl md:text-2xl font-normal text-[var(--color-ed-blue-primary)] text-center">After EduWala</h3>
                                </div>
                                <div className="space-y-4">
                                    {course.beforeAfter.map((item: any, idx: number) => (
                                        <div key={idx} className="grid grid-cols-2 items-center bg-white rounded-xl p-5 md:p-6 shadow-sm">
                                            <div className="text-base md:text-lg font-medium text-slate-500 pr-4 md:pr-8 border-r border-slate-100">
                                                {item.before}
                                            </div>
                                            <div className="text-base md:text-lg font-normal text-emerald-600 pl-4 md:pl-8 flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 hidden md:flex">
                                                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                                </div>
                                                {item.after}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Curriculum */}
                    <div className="mb-20">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
                            <h2 className="text-3xl md:text-4xl font-normal text-slate-900 tracking-tight">Program Structure</h2>
                            <span className="self-start sm:self-auto text-xs font-normal text-muted-foreground bg-slate-100 px-4 py-2 rounded-full uppercase tracking-[0.2em]">{course.lessons} Practical Lessons</span>
                        </div>

                        {/* Module Filters */}
                        <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-xl mb-8 max-w-md border border-slate-200/50">
                            <button
                                onClick={() => setActiveTab("all")}
                                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-normal uppercase tracking-wider transition-all ${
                                    activeTab === "all"
                                        ? "bg-white text-primary shadow-sm"
                                        : "text-muted-foreground hover:text-primary"
                                }`}
                            >
                                All modules
                            </button>
                            <button
                                onClick={() => setActiveTab("core")}
                                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-normal uppercase tracking-wider transition-all ${
                                    activeTab === "core"
                                        ? "bg-white text-primary shadow-sm"
                                        : "text-muted-foreground hover:text-primary"
                                }`}
                            >
                                Core concepts
                            </button>
                            <button
                                onClick={() => setActiveTab("career")}
                                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-normal uppercase tracking-wider transition-all ${
                                    activeTab === "career"
                                        ? "bg-white text-primary shadow-sm"
                                        : "text-muted-foreground hover:text-primary"
                                }`}
                            >
                                Career & money
                            </button>
                        </div>

                        <div className="relative border-l-2 border-indigo-100/50 ml-4 md:ml-6 space-y-2 pb-2">
                            {course.curriculum.filter((section: any) => activeTab === 'all' || section.tag === activeTab).length > 0 ? (
                                course.curriculum
                                    .filter((section: any) => activeTab === 'all' || section.tag === activeTab)
                                    .map((section: any, idx: number) => (
                                        <div key={idx} className="relative pl-6 md:pl-8 group">
                                            {/* Flow Node (Dot on the line) */}
                                            <div className="absolute -left-[9px] top-4 h-4 w-4 rounded-full bg-white border-2 border-indigo-200 flex items-center justify-center shadow-sm">
                                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-400 group-hover:bg-indigo-600 transition-colors" />
                                            </div>

                                            {/* Module Content as Accordion */}
                                            <details className="group/details">
                                                <summary className="flex items-center justify-between py-3 cursor-pointer hover:bg-slate-50 rounded-xl px-4 -ml-4 transition-colors list-none outline-none [&::-webkit-details-marker]:hidden">
                                                    <div className="flex items-center gap-4 min-w-0">
                                                        <span className="text-sm font-medium text-indigo-500 shrink-0">
                                                            {String(idx + 1).padStart(2, '0')}
                                                        </span>
                                                        <span className="text-base font-normal text-slate-800 truncate">
                                                            {section.title}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-4 shrink-0">
                                                        <span className="text-[10px] uppercase tracking-wider text-slate-400 hidden sm:block bg-slate-100 px-2 py-1 rounded-md font-medium">{section.lessons.length} lessons</span>
                                                        <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-open/details:rotate-90" />
                                                    </div>
                                                </summary>
                                                <div className="pl-2 md:pl-8 pb-4 pt-2">
                                                    {section.lessons.length > 0 ? (
                                                        <div className="space-y-1 border-l border-slate-100 pl-4">
                                                            {section.lessons.map((lesson: any, lIdx: number) => (
                                                                <div key={lIdx} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50 transition-colors group/lesson gap-2 sm:gap-0">
                                                                    <div className="flex items-center gap-3">
                                                                        <PlayCircle className="h-4 w-4 text-slate-300 group-hover/lesson:text-indigo-500 transition-colors shrink-0" />
                                                                        <span className="text-sm font-normal text-slate-600 group-hover/lesson:text-indigo-600 transition-colors line-clamp-1">{lesson.title}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-4 sm:ml-8 shrink-0">
                                                                        {(isEnrolled || lesson.isPreview) && lesson.url ? (
                                                                            <button
                                                                                onClick={() => setPreviewVideo({ url: lesson.url, title: lesson.title })}
                                                                                className="text-[10px] font-normal text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-1"
                                                                            >
                                                                                Play
                                                                            </button>
                                                                        ) : (
                                                                            <Lock className="h-3 w-3 text-slate-300" />
                                                                        )}
                                                                        <span className="text-xs font-medium text-slate-400 min-w-[2.5rem] text-right">{lesson.duration}</span>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="py-2 text-xs text-gray-400 italic">No lessons in this module yet.</p>
                                                    )}
                                                </div>
                                            </details>
                                        </div>
                                    ))
                            ) : (
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-center ml-4">
                                    <p className="text-sm text-gray-400 font-medium">Curriculum details coming soon.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Comparison Section */}
                    <div className="mb-20">
                        <div className="flex flex-col gap-2 md:gap-3 mb-10 text-center md:text-left">
                            <p className="text-xs font-normal uppercase tracking-[0.3em] text-[var(--color-ed-blue-primary)]">The Eduwala Difference</p>
                            <h2 className="text-3xl md:text-4xl lg:text-5xl font-normal text-slate-900 tracking-tight">
                                Why Not Just Watch a Free YouTube Video?
                            </h2>
                            <p className="text-lg text-slate-500 font-medium">
                                Because a video can't tell you if it fits you.
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-0 rounded-2xl md:rounded-[2rem] overflow-hidden border border-indigo-500/20 shadow-2xl relative" style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 50%, #312e81 100%)' }}>
                            {/* Left Side - YouTube */}
                            <div className="bg-black/20 p-4 sm:p-6 md:p-10 border-r border-white/10 relative z-10 backdrop-blur-sm">
                                <h3 className="text-sm sm:text-base md:text-xl font-medium text-slate-300 mb-4 md:mb-6 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-3">
                                    <div className="h-6 w-6 md:h-10 md:w-10 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                                        <Globe className="h-3 w-3 md:h-5 md:w-5 text-slate-400" />
                                    </div>
                                    <span className="leading-tight">Free YouTube / Google / AI</span>
                                </h3>
                                <ul className="space-y-3 md:space-y-5">
                                    {[
                                        "Generic script, same for every viewer",
                                        "No idea what your background actually is",
                                        "Best-case numbers, rarely real outcomes",
                                        "No one to push back on your assumptions",
                                        "Ends the moment the video ends"
                                    ].map((text, i) => (
                                        <li key={i} className="flex gap-2 md:gap-4 items-start">
                                            <div className="h-4 w-4 md:h-6 md:w-6 rounded-full bg-rose-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                                <AlertCircle className="h-2.5 w-2.5 md:h-3.5 md:w-3.5 text-rose-400" />
                                            </div>
                                            <span className="text-xs sm:text-sm md:text-base text-slate-400 font-medium leading-relaxed">{text}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            
                            {/* Right Side - Eduwala */}
                            <div className="bg-transparent p-4 sm:p-6 md:p-10 relative overflow-hidden z-10">
                                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-[80px] pointer-events-none" />
                                <h3 className="text-sm sm:text-base md:text-xl font-medium text-white mb-4 md:mb-6 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-3 relative z-10">
                                    <div className="h-6 w-6 md:h-10 md:w-10 rounded-full bg-white/10 flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
                                        <ShieldCheck className="h-3 w-3 md:h-5 md:w-5 text-emerald-400" />
                                    </div>
                                    <span className="leading-tight">EduWala Career Clarity</span>
                                </h3>
                                <ul className="space-y-3 md:space-y-5 relative z-10">
                                    {[
                                        "Built on 50+ real 5–10 year professional journeys",
                                        "Mapped against your specific profile",
                                        "Real regrets and real ROI, not projections",
                                        "A structured path — not a scroll of opinions",
                                        "Ends with your next step, not just information"
                                    ].map((text, i) => (
                                        <li key={i} className="flex gap-2 md:gap-4 items-start">
                                            <div className="h-4 w-4 md:h-6 md:w-6 rounded-full bg-emerald-400/20 flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_10px_rgba(52,211,153,0.2)]">
                                                <CheckCircle2 className="h-2.5 w-2.5 md:h-3.5 md:w-3.5 text-emerald-400" />
                                            </div>
                                            <span className="text-xs sm:text-sm md:text-base text-white/90 font-medium leading-relaxed">{text}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Rankings & Accreditations */}
                    {((course.institution?.rankings && course.institution.rankings.length > 0) || course.institution?.accreditation) && (
                        <div className="mb-20">
                            <Rankings rankings={course.institution.rankings} accreditation={course.institution.accreditation} id="rankings" />
                        </div>
                    )}



                    {/* Student Success Stories & Outcomes */}
                    <div className="mb-12 md:mb-20">
                        <div className="flex flex-col gap-2 md:gap-3 mb-6 md:mb-8">
                            <p className="text-[10px] font-normal uppercase tracking-[0.3em] text-accent">Real Outcomes</p>
                            <h2 className="text-3xl md:text-4xl font-normal text-slate-900 tracking-tight">
                                Learner Success Stories
                            </h2>
                        </div>
                        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                            {[
                                { title: "Career Transition", icon: Briefcase, desc: "75% of our learners successfully transition to their desired roles within 6 months.", stat: "75%" },
                                { title: "Salary Growth", icon: TrendingUp, desc: "Average salary hike reported by learners after completing our premium programs.", stat: "40%+" },
                                { title: "Top Admissions", icon: GraduationCap, desc: "Students placed in Ivy League & top-tier global universities.", stat: "500+" }
                            ].map((item, idx) => (
                                <div key={idx} className="bg-white p-6 md:p-8 rounded-lg md:rounded-xl border border-[rgba(70,53,177,0.1)] shadow-[0_10px_40px_-20px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_60px_-25px_rgba(0,0,0,0.1)] transition-all flex flex-col items-center text-center group">
                                    <div className="h-12 w-12 md:h-16 md:w-16 rounded-full bg-accent/10 flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform">
                                        <item.icon className="h-6 w-6 md:h-8 md:w-8 text-accent" />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-normal text-primary mb-1 md:mb-2">{item.stat}</h3>
                                    <h4 className="text-base md:text-lg font-normal text-slate-800 mb-2 md:mb-3">{item.title}</h4>
                                    <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Testimonials */}
                    {course.testimonials?.length > 0 && (
                        <div className="mb-12 md:mb-20">
                            <div className="flex flex-col gap-2 md:gap-3 mb-6 md:mb-8">
                                <p className="text-[10px] font-normal uppercase tracking-[0.3em] text-accent">Real Stories</p>
                                <h2 className="text-3xl md:text-4xl font-normal text-slate-900 tracking-tight">
                                    Hear From Our Learners
                                </h2>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-6">
                                {course.testimonials.map((test: any, idx: number) => (
                                    <TestimonialCard
                                        key={idx}
                                        name={test.name}
                                        role={test.role}
                                        image={test.image ? resolveGDriveImageUrl(test.image) : `https://randomuser.me/api/portraits/${idx % 2 === 0 ? 'women' : 'men'}/${44 + idx}.jpg`}
                                        quote={test.quote}
                                        outcome={test.outcome || ""}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Transparent Support & Refund Information */}
                    {course.price > 0 && (
                        <div className="mb-12 md:mb-20">
                            <div className="rounded-xl md:rounded-2xl p-6 md:p-10 relative overflow-hidden shadow-2xl" style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 50%, #312e81 100%)' }}>
                                <div className="absolute top-0 right-0 w-64 h-64 md:w-96 md:h-96 bg-white/5 rounded-full blur-[80px] md:blur-[100px] pointer-events-none" />
                                <div className="relative z-10 flex flex-col md:flex-row gap-8 md:gap-10 items-center justify-between">
                                    <div className="space-y-4 md:space-y-6 max-w-2xl text-center md:text-left">
                                        <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-full border border-white/20">
                                            <ShieldCheck className="w-4 h-4 md:w-5 md:h-5 text-emerald-400" />
                                            <span className="text-[10px] md:text-xs font-normal uppercase tracking-wider text-white">100% Secure & Supported</span>
                                        </div>
                                        <h2 className="text-2xl md:text-4xl font-normal text-white leading-tight">
                                            Enroll with Confidence
                                        </h2>
                                        <p className="text-white/80 text-base md:text-lg">
                                            We are committed to your success. If you're not satisfied, neither are we.
                                        </p>
                                        <div className="grid sm:grid-cols-2 gap-4 md:gap-6 pt-2 md:pt-4 text-left">
                                            <div className="flex items-start gap-3 md:gap-4 bg-white/5 p-4 rounded-xl md:bg-transparent md:p-0 md:rounded-none">
                                                <div className="mt-0.5 md:mt-1 h-8 w-8 md:h-10 md:w-10 shrink-0 rounded-full bg-white/10 flex items-center justify-center">
                                                    <LifeBuoy className="w-4 h-4 md:w-5 md:h-5 text-accent" />
                                                </div>
                                                <div>
                                                    <h4 className="text-white text-sm md:text-base font-normal mb-1">Dedicated Support</h4>
                                                    <p className="text-white/60 text-xs md:text-sm">1:1 mentorship, career guidance, and 24/7 doubt resolution.</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 md:gap-4 bg-white/5 p-4 rounded-xl md:bg-transparent md:p-0 md:rounded-none">
                                                <div className="mt-0.5 md:mt-1 h-8 w-8 md:h-10 md:w-10 shrink-0 rounded-full bg-white/10 flex items-center justify-center">
                                                    <Trophy className="w-4 h-4 md:w-5 md:h-5 text-emerald-400" />
                                                </div>
                                                <div>
                                                    <h4 className="text-white text-sm md:text-base font-normal mb-1">Money-Back Guarantee</h4>
                                                    <p className="text-white/60 text-xs md:text-sm">7-day refund policy if the program doesn't meet your expectations.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="shrink-0 flex items-center justify-center mt-4 md:mt-0">
                                        <div className="relative w-32 h-32 md:w-48 md:h-48">
                                            <div className="absolute inset-0 border-[3px] md:border-4 border-dashed border-white/20 rounded-full animate-[spin_20s_linear_infinite]" />
                                            <div className="absolute inset-3 md:inset-4 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30 shadow-inner">
                                                <ShieldCheck className="w-12 h-12 md:w-20 md:h-20 text-white drop-shadow-lg" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Video Gallery */}
                    {promoVideos.length > 0 && (() => {
                        const filteredVideos = promoVideos.filter((video: any) => {
                            const isYouTube = /(?:youtube\.com\/watch\?v=|youtu\.be\/)/.test(video.url);
                            const isInstagram = /instagram\.com\/(?:reel|p)\//.test(video.url);
                            return isYouTube || isInstagram;
                        });

                        return filteredVideos.length > 0 && (
                            <div className="mt-20 mb-10">
                                <div className="flex flex-col gap-3 mb-8">
                                    <p className="text-[10px] font-normal uppercase tracking-[0.3em] text-accent">Watch More</p>
                                    <h2 className="text-3xl md:text-4xl font-normal text-slate-900 tracking-tight">
                                        Featured Videos
                                    </h2>
                                </div>

                                <div className="grid md:grid-cols-2 gap-8">
                                    {filteredVideos.slice(0, 2).map((video: any, idx: number) => {
                                        const embed = getVideoEmbed(video.url);
                                        const isIframe = embed.type === "iframe";

                                        return (
                                            <Card
                                                key={`${video.url}-${idx}`}
                                                className="overflow-hidden rounded-xl border border-[rgba(70,53,177,0.1)] bg-white shadow-[0_20px_60px_-25px_rgba(0,0,0,0.15)] hover:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.2)] transition-all"
                                            >
                                                <button
                                                    onClick={() => setPlayingVideoUrl(video.url)}
                                                    className="aspect-video bg-black relative group cursor-pointer block w-full overflow-hidden"
                                                >
                                                    {isIframe ? (
                                                        <iframe
                                                            src={embed.src}
                                                            title={video.title}
                                                            className="h-full w-full pointer-events-none"
                                                            allow="autoplay; fullscreen; picture-in-picture"
                                                            allowFullScreen
                                                        />
                                                    ) : (
                                                        <video
                                                            src={embed.src}
                                                            className="h-full w-full object-cover"
                                                            preload="metadata"
                                                        />
                                                    )}
                                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                                                        <div className="h-16 w-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/40 group-hover:bg-white/30 transition-all">
                                                            <PlayCircle className="h-8 w-8 text-white" />
                                                        </div>
                                                    </div>
                                                </button>
                                                <CardContent className="p-6 space-y-2">
                                                    <p className="text-[10px] font-normal uppercase tracking-[0.25em] text-accent">
                                                        {video.source || "Video"}
                                                    </p>
                                                    <h3 className="text-xl font-normal text-primary leading-tight">
                                                        {video.title}
                                                    </h3>
                                                    {video.description && (
                                                        <p className="text-sm text-muted-foreground">
                                                            {video.description}
                                                        </p>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })()}

                    {/* What Else You Get */}
                    {course.bonuses?.length > 0 && (
                        <div className="mb-20">
                            <h2 className="text-3xl md:text-4xl font-normal mb-8 text-slate-900 tracking-tight">
                                What Else You Get
                            </h2>
                            <div className="grid md:grid-cols-1 gap-4">
                                {course.bonuses.map((item: string, idx: number) => (
                                    <div key={idx} className="flex items-center gap-4 p-5 rounded-lg bg-gradient-to-r from-accent/5 to-transparent border border-accent/10">
                                        <div className="h-10 w-10 rounded-xl bg-accent text-white flex items-center justify-center shrink-0 shadow-md">
                                            <Trophy className="h-5 w-5" />
                                        </div>
                                        <span className="text-base font-normal text-primary">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* How It Works */}
                    {course.howItWorks?.length > 0 && (
                        <div className="mb-20">
                            <h2 className="text-3xl md:text-4xl font-normal mb-8 text-slate-900 tracking-tight">
                                How It Works
                            </h2>
                            <div className="space-y-6">
                                {course.howItWorks.map((item: string, idx: number) => (
                                    <div key={idx} className="flex gap-6 items-center relative">
                                        {idx !== course.howItWorks.length - 1 && (
                                            <div className="absolute top-14 bottom-[-1.5rem] left-7 w-0.5 bg-slate-200"></div>
                                        )}
                                        <div className="h-14 w-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center font-normal text-xl shrink-0 border-4 border-white shadow-sm z-10 relative">
                                            {idx + 1}
                                        </div>
                                        <div className="p-5 rounded-xl bg-white border border-slate-100 shadow-sm flex-1">
                                            <span className="text-base font-normal text-slate-700">{item.replace(/^\d+\.\s*/, '')}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                      {/* FAQ Section */}
                      {course.faqs?.length > 0 && (
                          <div className="mt-20 mb-10">
                              <div className="flex flex-col gap-2 md:gap-3 mb-10 text-center md:text-left">
                                  <p className="text-xs font-normal uppercase tracking-[0.3em] text-[var(--color-ed-blue-primary)]">Questions</p>
                                  <h2 className="text-3xl md:text-5xl font-normal text-slate-900 tracking-tight">
                                      Frequently Asked Questions
                                  </h2>
                              </div>
                              <div className="bg-white rounded-2xl p-6 md:p-10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border-none divide-y divide-slate-100/50">
                                  {course.faqs.map((faq: any, idx: number) => (
                                      <FAQItem key={idx} q={faq.q} a={faq.a} />
                                  ))}
                              </div>
                          </div>
                      )}
                  </div>
              </div>

              {/* Trusted by leading organizations */}
              <div className="container px-4 md:px-6 pt-4 pb-16 flex flex-col items-center">
                  <p className="text-xs text-slate-400 mb-6 uppercase tracking-widest text-center">
                      Trusted by leading organizations
                  </p>
                  <div className="w-full max-w-5xl relative overflow-hidden flex select-none group">
                      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent z-10" />
                      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent z-10" />
                      
                      <div className="flex shrink-0 min-w-full justify-around gap-12 px-6 items-center animate-marquee group-hover:[animation-play-state:paused]">
                          {[
                              { src: '/partners/GLA-University-Online-logo.webp', alt: 'GLA University' },
                              { src: '/partners/bimtech-logo-with-upgrad.webp', alt: 'upGrad' },
                              { src: '/partners/dy-patil-vidyapeeth-university-online.webp', alt: 'DPU Online' },
                              { src: '/partners/datta-meghe-institute-of-higher-education-online-logo.webp', alt: 'Datta Meghe' },
                              { src: '/partners/deakin-business-school-logo-with-upgrad.webp', alt: 'Deakin' },
                              { src: '/partners/chandigarh-online-university-logo.webp', alt: 'Chandigarh Uni' },
                              { src: '/partners/manipal-online-university-logo.webp', alt: 'Manipal Online' },
                              { src: '/partners/Jain-University-logo.webp', alt: 'Jain University' },
                              { src: '/partners/ignou-logo.webp', alt: 'IGNOU' },
                              { src: '/partners/UPES-University-logo.webp', alt: 'UPES' },
                              { src: '/partners/Symbiosis-SCDL-logo.webp', alt: 'Symbiosis SCDL' }
                          ].map((partner, idx) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                  key={idx}
                                  src={partner.src}
                                  alt={partner.alt}
                                  className="h-10 md:h-12 w-auto object-contain opacity-80 hover:opacity-100 transition-opacity"
                              />
                          ))}
                      </div>
                      <div className="flex shrink-0 min-w-full justify-around gap-12 px-6 items-center animate-marquee group-hover:[animation-play-state:paused]">
                          {[
                              { src: '/partners/GLA-University-Online-logo.webp', alt: 'GLA University' },
                              { src: '/partners/bimtech-logo-with-upgrad.webp', alt: 'upGrad' },
                              { src: '/partners/dy-patil-vidyapeeth-university-online.webp', alt: 'DPU Online' },
                              { src: '/partners/datta-meghe-institute-of-higher-education-online-logo.webp', alt: 'Datta Meghe' },
                              { src: '/partners/deakin-business-school-logo-with-upgrad.webp', alt: 'Deakin' },
                              { src: '/partners/chandigarh-online-university-logo.webp', alt: 'Chandigarh Uni' },
                              { src: '/partners/manipal-online-university-logo.webp', alt: 'Manipal Online' },
                              { src: '/partners/Jain-University-logo.webp', alt: 'Jain University' },
                              { src: '/partners/ignou-logo.webp', alt: 'IGNOU' },
                              { src: '/partners/UPES-University-logo.webp', alt: 'UPES' },
                              { src: '/partners/Symbiosis-SCDL-logo.webp', alt: 'Symbiosis SCDL' }
                          ].map((partner, idx) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                  key={idx}
                                  src={partner.src}
                                  alt={partner.alt}
                                  className="h-10 md:h-12 w-auto object-contain opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0"
                              />
                          ))}
                      </div>
                  </div>
              </div>

            {/* Learner Support Section */}
            <div className="bg-gradient-to-r from-[#f8f9ff] to-white relative overflow-hidden pt-12 md:pt-20 border-t border-gray-100">
                {/* Decorative Background Elements */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--color-ed-blue-light)] rounded-bl-full -z-0 opacity-30" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-[var(--color-ed-green-light)] rounded-tr-full -z-0 opacity-30" />
                
                <div className="container px-4 md:px-6 max-w-6xl mx-auto relative z-10 flex flex-row items-end justify-between gap-4 md:gap-16">
                    {/* Text Content */}
                    <div className="w-[55%] md:flex-1 text-left flex flex-col justify-center items-start pb-6 pt-4 md:pb-20">
                        <h3 className="text-xl md:text-4xl font-normal text-gray-900 mb-2 md:mb-4 leading-tight">
                            EduWala Learner Support
                        </h3>
                        <p className="text-xs md:text-lg font-medium text-gray-600 mb-4 md:mb-8">
                            Talk to our experts. Available 7 days a week, 10 AM to 7 PM.
                        </p>
                        <Button 
                            onClick={() => setIsCallbackDialogOpen(true)}
                            className="bg-[var(--color-ed-blue-primary)] hover:bg-[#5a46e5] text-white font-normal rounded-xl h-10 md:h-14 px-4 md:px-10 text-xs md:text-lg shadow-[0_8px_25px_rgba(70,53,177,0.25)] hover:shadow-[0_12px_35px_rgba(70,53,177,0.35)] transition-all transform hover:-translate-y-1 whitespace-nowrap"
                        >
                            Request Callback
                        </Button>
                    </div>

                    {/* Image */}
                    <div className="w-[45%] md:flex-1 relative z-10 flex justify-end items-end">
                        <div className="relative w-full max-w-xl translate-y-4 md:translate-y-0">
                            <Image 
                                src="/assets/avatars/Seramount-Product-Page-Header-Learning-1-1024x619.webp"
                                alt="EduWala Learner Support"
                                width={1024}
                                height={619}
                                className="object-cover w-full h-auto md:scale-110 origin-bottom"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <CallbackDialog 
                isOpen={isCallbackDialogOpen} 
                onClose={() => setIsCallbackDialogOpen(false)} 
                courseId={id} 
            />

            {/* Free Preview Video Modal */}
            <Dialog open={!!previewVideo} onOpenChange={(open) => !open && setPreviewVideo(null)}>
                <DialogContent className="sm:max-w-3xl p-0 overflow-hidden rounded-xl border-none">
                    <DialogHeader className="px-6 pt-5 pb-3">
                        <DialogTitle className="text-lg font-normal text-primary">{previewVideo?.title}</DialogTitle>
                    </DialogHeader>
                    <div className="aspect-video w-full bg-black">
                        {previewVideo && <CourseVideoPlayer url={previewVideo.url} title={previewVideo.title} />}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Featured Videos Modal */}
            <Dialog open={!!playingVideoUrl} onOpenChange={(open) => !open && setPlayingVideoUrl(null)}>
                <DialogContent className="sm:max-w-4xl p-0 overflow-hidden rounded-xl border-none">
                    <DialogTitle className="sr-only">Featured Video</DialogTitle>
                    <div className="aspect-video w-full bg-black">
                        {playingVideoUrl && <CourseVideoPlayer url={playingVideoUrl} title="Featured Video" />}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Sticky Mobile Buy Section */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-3xl border-t border-white/40 px-6 py-6 z-50 shadow-[0_-25px_50px_-12px_rgba(70,53,177,0.15)] rounded-t-[2.5rem] flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                        </span>
                        <span className="text-[10px] font-normal text-red-500 uppercase tracking-[0.2em]">Limited Spots</span>
                    </div>
                    
                    <div className="flex items-baseline gap-1.5">
                        {course.price > 0 ? (
                            <>
                                <span className="text-3xl font-normal text-slate-900 tracking-tight">₹{course.price}</span>
                                <span className="text-xs text-muted-foreground line-through font-normal">₹{Math.round(course.price * 1.5)}</span>
                            </>
                        ) : (
                            <span className="text-3xl font-normal text-[var(--color-ed-green-growth)] tracking-tight">Free</span>
                        )}
                    </div>
                    {course.creditReward > 0 && (
                        <div className="inline-flex items-center gap-1.5 mt-1 bg-amber-50 px-2 py-1 rounded-md border border-amber-100">
                            <Trophy className="h-3 w-3 text-amber-500" />
                            <span className="text-[10px] font-normal text-amber-700">
                                Earn {course.creditReward} Credits
                            </span>
                        </div>
                    )}
                </div>
                
                <div className="shrink-0">
                    {course.institutionId ? (
                        <Button
                            onClick={handleApply}
                            disabled={isApplying}
                            className="bg-[var(--color-ed-blue-primary)] hover:bg-[#5a46e5] text-white px-8 h-14 text-sm font-normal rounded-xl shadow-[0_15px_30px_rgba(70,53,177,0.3)] disabled:opacity-70 transition-all border-none active:scale-95"
                        >
                            {isApplying ? "Wait..." : "Apply Now"}
                        </Button>
                    ) : isEnrolled ? (
                        <Link href={`/my-learning/${id}`}>
                            <Button className="bg-[var(--color-ed-blue-primary)] hover:bg-[#5a46e5] text-white px-6 h-14 text-sm font-normal rounded-xl shadow-[0_15px_30px_rgba(70,53,177,0.3)] flex items-center gap-2 transition-all border-none active:scale-95">
                                <BookOpen className="h-4 w-4" /> Continue
                            </Button>
                        </Link>
                    ) : (
                        <Button
                            onClick={handleEnroll}
                            disabled={isEnrolling}
                            className="bg-[var(--color-ed-blue-primary)] hover:bg-[#5a46e5] text-white px-8 h-14 text-sm font-normal rounded-xl shadow-[0_15px_30px_rgba(70,53,177,0.3)] disabled:opacity-70 transition-all border-none active:scale-95"
                        >
                            {isEnrolling ? "Wait..." : course.price > 0 ? "Enroll Now" : "Enroll Free"}
                        </Button>
                    )}
                </div>
            </div>

            <LeadFormDialog
                isOpen={isLeadDialogOpen}
                onClose={() => setIsLeadDialogOpen(false)}
                courseId={id}
                courseTitle={course?.title || "Course"}
                initialData={{
                    name: session?.user?.name || "",
                    email: session?.user?.email || ""
                }}
            />
        </div>
    );
}

