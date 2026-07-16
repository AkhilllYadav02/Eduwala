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
                className="w-full h-full rounded-[28px]"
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
            className="w-full h-full rounded-[28px] bg-black"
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
            forNo: 'Not for people looking for placement guarantees — this is a clarity course, not a hiring agency.',
            faqs: [
                {q:'Is this a coding / technical course?',a:'No. This is a career clarity course. It answers whether AI / ML is the right path for you, not how to code in Python.'},
                {q:'Will this guarantee me admission or a job?',a:'No course can guarantee that. This course gives you the clarity to make the right decision and prepare correctly.'},
                {q:'I already know the basics of AI. Is this still useful?',a:'Yes — most learners know the basics but are unclear on cost, timeline, and career ROI. That\'s exactly what this covers.'},
                {q:'What happens after I finish?',a:'You can book a 30-minute paid counselling session (₹1,000) where we personally recommend the right institute for your budget and goals.'}
            ]
        };
    }
    if (t.includes("mba") || t.includes("business") || t.includes("management") || c.includes("business") || c.includes("management")) {
        return {
            whatYouWillLearn: [
                'What an MBA actually buys you in the next 10 years',
                'Real subjects — Finance, Marketing, Operations, Analytics, Leadership',
                'A 60-second honest self-audit on whether you\'re ready right now',
                'Offline vs Online vs Flexible MBA — real costs behind each',
                'How many hours per week MBA actually demands (50–70 hrs full-time)',
                'Exact resume and LinkedIn formula that gets MBA graduates shortlisted'
            ],
            forYes: [
                'Working professionals confused between specializations — Product, Strategy, Consulting, Analytics',
                'Final-year students deciding if MBA is the right next step',
                'Anyone comparing offline vs online MBA formats'
            ],
            forNo: 'Not for people expecting a guaranteed high package — this is an honest decision-making course.',
            faqs: [
                {q:'Is this for a specific MBA specialization?',a:'No — it covers Product, Strategy, Consulting, and Analytics so you can decide which one actually fits you.'},
                {q:'I\'m confused between online and offline MBA. Will this help?',a:'Yes — Module 4 breaks down both formats honestly, including real costs and trade-offs for each.'},
                {q:'I already work full-time. Is MBA even possible for me?',a:'Module 5 covers exactly this — realistic weekly time commitment for working professionals.'},
                {q:'What happens after I finish?',a:'You can book a 30-minute paid counselling session (₹1,000) for a personalized recommendation on format, institute, and ROI.'}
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
            forNo: 'Not for people expecting a guaranteed high package — this is an honest decision-making course.',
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
        forNo: 'Not for individuals expecting placement guarantees or instant job offers.',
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

function FAQItem({ q, a }: { q: string; a: string }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b border-slate-100 py-5">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex w-full items-center justify-between text-left font-bold text-lg text-primary hover:text-accent transition-colors py-1"
            >
                <span>{q}</span>
                <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`} />
            </button>
            <div className={`grid transition-all duration-200 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                    <p className="text-base text-muted-foreground leading-relaxed pl-1 pb-1">
                        {a}
                    </p>
                </div>
            </div>
        </div>
    );
}

function transformCourseData(apiData: any) {
    const modules = apiData.modules || [];
    const totalLessons = modules.reduce((acc: number, mod: any) => acc + (mod.videos?.length || 0), 0);
    const config = getCourseConfig(apiData.title, apiData.category || "General");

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
                    className={`rounded-2xl px-6 py-3 bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white text-sm font-black shadow-[0_20px_60px_rgba(0,208,132,0.35)] transition-all hover:scale-[1.02] ${classNameExtra}`}
                >
                    {isApplying ? "Processing..." : "Apply Now"}
                </Button>
            );
        }

        if (isEnrolled) {
            return (
                <Link href={`/my-learning/${id}`} className="w-full">
                    <Button className={`w-full rounded-2xl px-6 py-3 bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white text-sm font-black shadow-[0_20px_60px_rgba(0,208,132,0.35)] transition-all hover:scale-[1.02] flex items-center justify-center gap-2 ${classNameExtra}`}>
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
                    className="flex-1 rounded-2xl px-6 py-3 bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white text-sm font-black shadow-[0_20px_60px_rgba(0,208,132,0.35)] transition-all hover:scale-[1.02]"
                >
                    {isEnrolling ? "Processing..." : course.price > 0 ? `Enroll Now — ₹${course.price}` : "Enroll Now (Free)"}
                </Button>
                <Button
                    variant="outline"
                    className="rounded-2xl px-6 py-3 text-sm font-black border-[rgba(70,53,177,0.35)] text-primary hover:border-[var(--color-ed-green-growth)] hover:text-[var(--color-ed-green-growth)]"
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
                <h2 className="text-2xl font-black text-primary mb-2">Course Not Found</h2>
                <p className="text-gray-400 mb-8 max-w-sm">{error || "The course you are looking for does not exist or has been removed."}</p>
                <Link href="/courses">
                    <Button variant="outline" className="font-bold border-gray-200">Back to Courses</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Header Section - Premium Mesh Gradient */}
            <div className="bg-background border-b border-gray-100 pt-24 md:pt-36 pb-16 md:pb-20 relative overflow-hidden">
                <div className="absolute inset-0 mesh-bg opacity-30 -z-10" />
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px] -z-10 animate-pulse" />
                <div className="container relative z-10 px-4 md:px-6">
                    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] items-start">
                        <div className="space-y-8">
                            <div className="flex flex-wrap gap-3">
                                <span className="bg-accent/10 text-accent px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-accent/20 shadow-sm">
                                    {course.category}
                                </span>
                                <span className="bg-primary/5 text-primary px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-primary/10 shadow-sm">
                                    Premium Program
                                </span>
                            </div>

                            <h1 className="text-4xl md:text-6xl font-black leading-[1.1] text-primary tracking-tight">
                                {course.title}
                            </h1>

                            <div className="space-y-4">
                                <p className="text-base md:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-3xl">
                                    {course.description}
                                </p>
                                
                                {/* Ratings & Reviews */}
                                <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                    <div className="flex items-center text-amber-500 gap-0.5">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star key={star} className="w-4 h-4 md:w-5 md:h-5 fill-current" />
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm md:text-base font-black text-primary">4.9/5</span>
                                        <span className="text-xs md:text-sm font-medium text-muted-foreground underline decoration-dashed underline-offset-4 cursor-pointer hover:text-primary transition-colors">
                                            (1,240+ verified reviews)
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-6 text-sm font-semibold text-muted-foreground">
                                <div className="flex items-center gap-3 bg-white/70 backdrop-blur-sm rounded-full px-4 py-2 border border-[rgba(70,53,177,0.15)] shadow-sm">
                                    <div className="h-10 w-10 rounded-full bg-primary/10 border border-white flex items-center justify-center text-primary text-xs font-black tracking-wider">
                                        EW
                                    </div>
                                    <span>by <span className="text-accent underline decoration-accent/20 underline-offset-4">Eduwala Team</span></span>
                                </div>
                                <div className="flex items-center gap-2 border-l border-[rgba(70,53,177,0.2)] pl-6">
                                    <Globe className="h-4 w-4 text-accent" />
                                    {course.language}
                                </div>
                                <div className="flex items-center gap-2 border-l border-[rgba(70,53,177,0.2)] pl-6">
                                    <Clock className="h-4 w-4 text-accent" />
                                    Updated {course.lastUpdated}
                                </div>
                            </div>

                            <div className="hidden lg:flex flex-wrap gap-4">
                                {renderCTAButtons()}
                            </div>
                            {course.creditReward > 0 && (
                                <div className="rounded-2xl border border-slate-100 bg-white/80 px-6 py-4 mt-6 text-sm space-y-1 shadow-sm">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                        Credits awarded on enrollment
                                    </p>
                                    <p className="text-lg font-black text-primary">
                                        Earn {course.creditReward} EduCredits for mock tests
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Added to your Credits section immediately after you enroll.
                                    </p>
                                </div>
                            )}
                        </div>

                        <Card className="rounded-[32px] border border-[rgba(70,53,177,0.15)] bg-white/90 shadow-[0_30px_80px_rgba(70,53,177,0.15)] p-4">
                            <div className="rounded-[28px] overflow-hidden relative aspect-[1.25] mb-6">
                                {isEnrolling ? (
                                    <div className="relative w-full h-full bg-slate-900 flex items-center justify-center rounded-[28px]">
                                        {course.thumbnail && <Image src={course.thumbnail} alt={course.title} fill className="object-cover opacity-60" />}
                                        <div className="absolute inset-0 bg-black/40" />
                                        <div className="relative z-10 flex flex-col items-center gap-2 text-center p-4">
                                            <Loader2 className="h-10 w-10 text-white animate-spin" />
                                            <span className="text-xs font-black text-white uppercase tracking-[0.15em]">Opening Checkout...</span>
                                        </div>
                                    </div>
                                ) : activePreviewUrl ? (
                                    // course-level preview video (signed Bunny URL or external link) or curriculum preview video fallback
                                    <CourseVideoPlayer url={activePreviewUrl} thumbnail={course.thumbnail} title={course.title} autoplay={isReturning} />
                                ) : course.thumbnail ? (
                                    <div className="relative w-full h-full bg-gradient-to-br from-[var(--color-ed-blue-primary)] via-[rgba(70,53,177,0.9)] to-[var(--color-ed-accent-vibrant)] flex items-center justify-center">
                                        <Image src={course.thumbnail} alt={course.title} fill className="object-cover opacity-80" />
                                        <div className="absolute inset-0 bg-black/30" />
                                        <div className="relative z-10 flex flex-col items-center gap-2">
                                            <div className="h-20 w-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/40 shadow-2xl">
                                                <PlayCircle className="h-10 w-10 text-white" />
                                            </div>
                                            <span className="text-[10px] uppercase tracking-[0.3em] text-white/80">No Preview Video</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-[var(--color-ed-blue-primary)] to-[var(--color-ed-green-growth)] flex items-center justify-center">
                                        <div className="h-20 w-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/40 shadow-2xl">
                                            <PlayCircle className="h-10 w-10 text-white" />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <CardContent className="px-2 py-0 space-y-6">
                                <div className="space-y-3">
                                    <div className="flex items-baseline gap-3">
                                        <span className="text-4xl font-black text-primary">₹{course.price}</span>
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                        Prices inclusive of all course materials and tech support.
                                    </div>
                                </div>

                                <div className="w-full">
                                    {renderCTAButtons("w-full")}
                                </div>

                                <div className="space-y-3">
                                    {[`${course.lessons} Practical Modules`, "Industry Verified Certificate", "Exclusive Alumni Network"].map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-3 text-sm font-semibold text-primary">
                                            <span className="h-10 w-10 rounded-2xl bg-accent/10 flex items-center justify-center">
                                                <CheckCircle2 className="h-5 w-5 text-accent" />
                                            </span>
                                            {item}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container py-8 md:py-12 space-y-8 md:space-y-12">
                <StatsBanner />
                <UniversitiesSection />
            </div>

            <div className="container pt-4 pb-16 px-4 md:px-6">
                <div className="max-w-4xl lg:pr-24">
                    {/* Course Highlights */}
                    {course.highlights?.length > 0 && (
                        <div className="mb-12">
                            <h2 className="text-4xl font-black mb-8 text-primary tracking-tight">
                                Course <span className="text-accent underline decoration-accent/20 underline-offset-8">Highlights</span>
                            </h2>
                            <div className="grid md:grid-cols-2 gap-6">
                                {course.highlights.map((item: string, idx: number) => (
                                    <div
                                        key={idx}
                                        className="flex gap-4 p-6 rounded-[2rem] bg-white border border-[rgba(70,53,177,0.1)] shadow-[0_10px_40px_-20px_rgba(0,0,0,0.1)] transition-all hover:shadow-[0_20px_60px_-25px_rgba(0,0,0,0.15)] group"
                                    >
                                        <div className="h-10 w-10 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0">
                                            <CheckCircle2 className="h-5 w-5 text-accent" />
                                        </div>
                                        <span className="text-base font-semibold text-muted-foreground leading-relaxed">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* What you'll learn */}
                    {course.whatYouWillLearn?.length > 0 && (
                        <div className="mb-16">
                            <h2 className="text-4xl font-black mb-8 text-primary tracking-tight">
                                What You'll <span className="text-accent underline decoration-accent/20 underline-offset-8">Learn</span>
                            </h2>
                            <div className="grid md:grid-cols-2 gap-6">
                                {course.whatYouWillLearn.map((item: string, idx: number) => (
                                    <div
                                        key={idx}
                                        className="flex gap-4 p-6 rounded-[2rem] bg-white border border-[rgba(70,53,177,0.1)] shadow-[0_10px_40px_-20px_rgba(0,0,0,0.1)] transition-all hover:shadow-[0_20px_60px_-25px_rgba(0,0,0,0.15)] group"
                                    >
                                        <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                        </div>
                                        <span className="text-base font-semibold text-muted-foreground leading-relaxed">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Who this is for */}
                    {(course.forYes?.length > 0 || course.forNo) && (
                        <div className="mb-20">
                            <h2 className="text-4xl font-black mb-8 text-primary tracking-tight">
                                Who This Is <span className="text-accent underline decoration-accent/20 underline-offset-8">For</span>
                            </h2>
                            <div className="grid md:grid-cols-2 gap-6">
                                {course.forYes?.length > 0 && (
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-black text-primary flex items-center gap-2">
                                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                            Ideal for:
                                        </h3>
                                        <div className="space-y-3">
                                            {course.forYes.map((item: string, idx: number) => (
                                                <div key={idx} className="p-5 rounded-2xl border border-emerald-100 bg-emerald-50/20 text-sm font-medium text-slate-700">
                                                    {item}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {course.forNo && (
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-black text-primary flex items-center gap-2">
                                            <AlertCircle className="h-5 w-5 text-amber-500" />
                                            Who it is NOT for:
                                        </h3>
                                        <div className="p-5 rounded-2xl border border-amber-100 bg-amber-50/20 text-sm font-medium text-slate-700">
                                            {course.forNo}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Curriculum */}
                    <div className="mb-20">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
                            <h2 className="text-4xl font-black text-primary tracking-tight">Program <span className="text-accent underline decoration-accent/20 underline-offset-8">Structure</span></h2>
                            <span className="self-start sm:self-auto text-xs font-black text-muted-foreground bg-gray-100 px-4 py-2 rounded-full uppercase tracking-[0.2em]">{course.lessons} Practical Lessons</span>
                        </div>

                        {/* Module Filters */}
                        <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl mb-8 max-w-md border border-slate-200/50">
                            <button
                                onClick={() => setActiveTab("all")}
                                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                                    activeTab === "all"
                                        ? "bg-white text-primary shadow-sm"
                                        : "text-muted-foreground hover:text-primary"
                                }`}
                            >
                                All modules
                            </button>
                            <button
                                onClick={() => setActiveTab("core")}
                                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                                    activeTab === "core"
                                        ? "bg-white text-primary shadow-sm"
                                        : "text-muted-foreground hover:text-primary"
                                }`}
                            >
                                Core concepts
                            </button>
                            <button
                                onClick={() => setActiveTab("career")}
                                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                                    activeTab === "career"
                                        ? "bg-white text-primary shadow-sm"
                                        : "text-muted-foreground hover:text-primary"
                                }`}
                            >
                                Career & money
                            </button>
                        </div>

                        <div className="space-y-6">
                            {course.curriculum.filter((section: any) => activeTab === 'all' || section.tag === activeTab).length > 0 ? (
                                course.curriculum
                                    .filter((section: any) => activeTab === 'all' || section.tag === activeTab)
                                    .map((section: any, idx: number) => (
                                        <div key={idx} className="bg-white border border-[rgba(70,53,177,0.1)] rounded-[2.5rem] overflow-hidden group shadow-[0_10px_40px_-20px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_60px_-25px_rgba(0,0,0,0.1)] transition-all">
                                            <div className="p-6 flex items-center justify-between cursor-pointer group-hover:bg-gray-50/50 transition-colors">
                                                <div className="flex items-center gap-8">
                                                    <div className="h-14 w-14 rounded-3xl bg-primary text-white flex items-center justify-center font-black text-xl shadow-lg shadow-primary/20">0{idx + 1}</div>
                                                    <div className="min-w-0">
                                                        <span className="block text-2xl font-black text-primary">{section.title}</span>
                                                        {section.description && (
                                                            <p className="mt-2 max-w-2xl text-sm font-medium text-muted-foreground leading-relaxed">{section.description}</p>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-all">
                                                    <ChevronRight className="h-6 w-6 transition-transform group-hover:translate-x-0.5" />
                                                </div>
                                            </div>
                                            <div className="px-6 pb-6">
                                                {section.lessons.length > 0 ? (
                                                    section.lessons.map((lesson: any, lIdx: number) => (
                                                        <div key={lIdx} className="flex items-center justify-between py-4 border-t border-[rgba(70,53,177,0.07)] group/lesson">
                                                            <div className="flex items-center gap-5">
                                                                <div className="h-10 w-10 rounded-2xl bg-accent/5 flex items-center justify-center group-hover/lesson:bg-accent/10 transition-colors">
                                                                    <PlayCircle className="h-5 w-5 text-muted-foreground group-hover/lesson:text-accent transition-colors" />
                                                                </div>
                                                                <span className="text-lg font-bold text-muted-foreground group-hover/lesson:text-primary transition-colors">{lesson.title}</span>
                                                            </div>
                                                            <div className="flex items-center gap-6">
                                                                {(isEnrolled || lesson.isPreview) && lesson.url ? (
                                                                    <button
                                                                        onClick={() => setPreviewVideo({ url: lesson.url, title: lesson.title })}
                                                                        className="text-[10px] font-black text-accent uppercase tracking-widest bg-accent/5 px-3 py-1 rounded-full hover:bg-accent hover:text-white transition-all flex items-center gap-1"
                                                                    >
                                                                        <PlayCircle className="h-3 w-3" /> Play
                                                                    </button>
                                                                ) : (
                                                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-gray-100/80 px-3 py-1 rounded-full flex items-center gap-1">
                                                                        <Lock className="h-3 w-3" /> Locked
                                                                    </span>
                                                                )}
                                                                <span className="text-sm font-black text-muted-foreground/50">{lesson.duration}</span>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <p className="py-4 text-sm text-gray-400 italic">No lessons in this module yet.</p>
                                                )}
                                            </div>
                                        </div>
                                    ))
                            ) : (
                                <div className="p-8 bg-white rounded-3xl border border-gray-100 text-center">
                                    <p className="text-gray-400 font-medium">Curriculum details coming soon.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Rankings & Accreditations */}
                    {((course.institution?.rankings && course.institution.rankings.length > 0) || course.institution?.accreditation) && (
                        <div className="mb-20">
                            <Rankings rankings={course.institution.rankings} accreditation={course.institution.accreditation} id="rankings" />
                        </div>
                    )}

                    {/* Mentor Info */}
                    {course.mentor?.name && (
                        <div className="bg-muted p-10 rounded-[3rem] border border-[rgba(70,53,177,0.1)] relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-56 h-56 bg-primary/5 rounded-full blur-[80px] -z-10 group-hover:bg-primary/10 transition-all" />
                            <div className="flex flex-col md:flex-row gap-10 items-center">
                                <div className="h-48 w-48 rounded-[3rem] bg-white p-3 shadow-2xl border border-gray-50 shrink-0 rotate-3 group-hover:rotate-0 transition-transform duration-700 relative overflow-hidden ring-4 ring-primary/5">
                                    {course.mentor.image ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={resolveGDriveImageUrl(course.mentor.image)}
                                            alt={course.mentor.name}
                                            className="w-full h-full object-cover rounded-[2.8rem]"
                                            onError={(e) => {
                                                (e.currentTarget as HTMLImageElement).style.display = "none";
                                                (e.currentTarget.nextElementSibling as HTMLElement)?.classList.remove("hidden");
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-primary/5 rounded-[2.8rem] flex items-center justify-center p-4">
                                            <Image src="/logo.png" alt="Eduwala Logo" width={100} height={100} className="object-contain opacity-80" />
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-6 flex-1 text-center md:text-left">
                                    <div>
                                        <h3 className="text-4xl font-black text-primary mb-3 tracking-tight">{course.mentor.name}</h3>
                                        <p className="text-accent font-black tracking-[0.3em] uppercase text-[10px] bg-accent/10 inline-block px-4 py-1.5 rounded-full">Course Mentor</p>
                                    </div>
                                    {course.mentor.bio && (
                                        <p className="text-lg text-muted-foreground font-medium leading-relaxed">{course.mentor.bio}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Student Success Stories & Outcomes */}
                    <div className="mb-12 md:mb-20">
                        <div className="flex flex-col gap-2 md:gap-3 mb-6 md:mb-8">
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">Real Outcomes</p>
                            <h2 className="text-3xl md:text-4xl font-black text-primary tracking-tight">
                                Learner <span className="text-accent underline decoration-accent/20 underline-offset-8">Success Stories</span>
                            </h2>
                        </div>
                        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                            {[
                                { title: "Career Transition", icon: Briefcase, desc: "75% of our learners successfully transition to their desired roles within 6 months.", stat: "75%" },
                                { title: "Salary Growth", icon: TrendingUp, desc: "Average salary hike reported by learners after completing our premium programs.", stat: "40%+" },
                                { title: "Top Admissions", icon: GraduationCap, desc: "Students placed in Ivy League & top-tier global universities.", stat: "500+" }
                            ].map((item, idx) => (
                                <div key={idx} className="bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] border border-[rgba(70,53,177,0.1)] shadow-[0_10px_40px_-20px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_60px_-25px_rgba(0,0,0,0.1)] transition-all flex flex-col items-center text-center group">
                                    <div className="h-12 w-12 md:h-16 md:w-16 rounded-full bg-accent/10 flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform">
                                        <item.icon className="h-6 w-6 md:h-8 md:w-8 text-accent" />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-black text-primary mb-1 md:mb-2">{item.stat}</h3>
                                    <h4 className="text-base md:text-lg font-bold text-slate-800 mb-2 md:mb-3">{item.title}</h4>
                                    <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Testimonials */}
                    <div className="mb-12 md:mb-20">
                        <div className="flex flex-col gap-2 md:gap-3 mb-6 md:mb-8">
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">Real Stories</p>
                            <h2 className="text-3xl md:text-4xl font-black text-primary tracking-tight">
                                Hear From Our <span className="text-accent underline decoration-accent/20 underline-offset-8">Learners</span>
                            </h2>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-6">
                            <TestimonialCard
                                name="Priya Sharma"
                                role="Data Analyst at TechCorp"
                                image="https://randomuser.me/api/portraits/women/44.jpg"
                                quote="The career clarity I got from this program was unmatched. I finally knew which master's specialization actually aligned with my goals and budget."
                                outcome="Secured Admission at Ivy League"
                            />
                            <TestimonialCard
                                name="Rahul Verma"
                                role="Software Engineer"
                                image="https://randomuser.me/api/portraits/men/43.jpg"
                                quote="I was confused between bootcamp and a degree. This course broke down the real ROI of each option. Highly recommended for anyone feeling stuck!"
                                outcome="Transitioned to Senior Role"
                            />
                        </div>
                    </div>

                    {/* Transparent Support & Refund Information */}
                    {course.price > 0 && (
                        <div className="mb-12 md:mb-20">
                            <div className="bg-gradient-to-br from-primary to-[var(--color-ed-blue-dark)] rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 relative overflow-hidden shadow-2xl">
                                <div className="absolute top-0 right-0 w-64 h-64 md:w-96 md:h-96 bg-white/5 rounded-full blur-[80px] md:blur-[100px] pointer-events-none" />
                                <div className="relative z-10 flex flex-col md:flex-row gap-8 md:gap-10 items-center justify-between">
                                    <div className="space-y-4 md:space-y-6 max-w-2xl text-center md:text-left">
                                        <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-full border border-white/20">
                                            <ShieldCheck className="w-4 h-4 md:w-5 md:h-5 text-emerald-400" />
                                            <span className="text-[10px] md:text-xs font-black uppercase tracking-wider text-white">100% Secure & Supported</span>
                                        </div>
                                        <h2 className="text-2xl md:text-4xl font-black text-white leading-tight">
                                            Enroll with Confidence
                                        </h2>
                                        <p className="text-white/80 text-base md:text-lg">
                                            We are committed to your success. If you're not satisfied, neither are we.
                                        </p>
                                        <div className="grid sm:grid-cols-2 gap-4 md:gap-6 pt-2 md:pt-4 text-left">
                                            <div className="flex items-start gap-3 md:gap-4 bg-white/5 p-4 rounded-2xl md:bg-transparent md:p-0 md:rounded-none">
                                                <div className="mt-0.5 md:mt-1 h-8 w-8 md:h-10 md:w-10 shrink-0 rounded-full bg-white/10 flex items-center justify-center">
                                                    <LifeBuoy className="w-4 h-4 md:w-5 md:h-5 text-accent" />
                                                </div>
                                                <div>
                                                    <h4 className="text-white text-sm md:text-base font-bold mb-1">Dedicated Support</h4>
                                                    <p className="text-white/60 text-xs md:text-sm">1:1 mentorship, career guidance, and 24/7 doubt resolution.</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 md:gap-4 bg-white/5 p-4 rounded-2xl md:bg-transparent md:p-0 md:rounded-none">
                                                <div className="mt-0.5 md:mt-1 h-8 w-8 md:h-10 md:w-10 shrink-0 rounded-full bg-white/10 flex items-center justify-center">
                                                    <Trophy className="w-4 h-4 md:w-5 md:h-5 text-emerald-400" />
                                                </div>
                                                <div>
                                                    <h4 className="text-white text-sm md:text-base font-bold mb-1">Money-Back Guarantee</h4>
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
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">Watch More</p>
                                    <h2 className="text-4xl font-black text-primary tracking-tight">
                                        Featured <span className="text-accent underline decoration-accent/20 underline-offset-8">Videos</span>
                                    </h2>
                                </div>

                                <div className="grid md:grid-cols-2 gap-8">
                                    {filteredVideos.slice(0, 2).map((video: any, idx: number) => {
                                        const embed = getVideoEmbed(video.url);
                                        const isIframe = embed.type === "iframe";

                                        return (
                                            <Card
                                                key={`${video.url}-${idx}`}
                                                className="overflow-hidden rounded-[2rem] border border-[rgba(70,53,177,0.1)] bg-white shadow-[0_20px_60px_-25px_rgba(0,0,0,0.15)] hover:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.2)] transition-all"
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
                                                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-accent">
                                                        {video.source || "Video"}
                                                    </p>
                                                    <h3 className="text-xl font-black text-primary leading-tight">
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

                      {/* FAQ Section */}
                      {course.faqs?.length > 0 && (
                          <div className="mt-20 mb-10">
                              <div className="flex flex-col gap-3 mb-8">
                                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">Questions</p>
                                  <h2 className="text-4xl font-black text-primary tracking-tight">
                                      Frequently Asked <span className="text-accent underline decoration-accent/20 underline-offset-8">Questions</span>
                                  </h2>
                              </div>
                              <div className="bg-white border border-[rgba(70,53,177,0.1)] rounded-[2.5rem] p-8 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_60px_-25px_rgba(0,0,0,0.1)] transition-all">
                                  {course.faqs.map((faq: any, idx: number) => (
                                      <FAQItem key={idx} q={faq.q} a={faq.a} />
                                  ))}
                              </div>
                          </div>
                      )}
                  </div>
              </div>

            {/* Free Preview Video Modal */}
            <Dialog open={!!previewVideo} onOpenChange={(open) => !open && setPreviewVideo(null)}>
                <DialogContent className="sm:max-w-3xl p-0 overflow-hidden rounded-2xl border-none">
                    <DialogHeader className="px-6 pt-5 pb-3">
                        <DialogTitle className="text-lg font-black text-primary">{previewVideo?.title}</DialogTitle>
                    </DialogHeader>
                    <div className="aspect-video w-full bg-black">
                        {previewVideo && <CourseVideoPlayer url={previewVideo.url} title={previewVideo.title} />}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Featured Videos Modal */}
            <Dialog open={!!playingVideoUrl} onOpenChange={(open) => !open && setPlayingVideoUrl(null)}>
                <DialogContent className="sm:max-w-4xl p-0 overflow-hidden rounded-2xl border-none">
                    <DialogTitle className="sr-only">Featured Video</DialogTitle>
                    <div className="aspect-video w-full bg-black">
                        {playingVideoUrl && <CourseVideoPlayer url={playingVideoUrl} title="Featured Video" />}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Sticky Mobile Buy Section */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-2xl border-t border-gray-100 px-6 py-5 z-50 flex items-center justify-between shadow-[0_-20px_50px_rgba(0,0,0,0.1)] rounded-t-[3.5rem]">
                <div>
                    <div className="flex items-baseline gap-2">
                        {course.price > 0 ? (
                            <span className="text-3xl font-black text-primary">₹{course.price}</span>
                        ) : (
                            <span className="text-3xl font-black text-accent">Free</span>
                        )}
                    </div>
                    {course.creditReward > 0 && (
                        <p className="text-[10px] text-muted-foreground mt-1">
                            Earn {course.creditReward} credits after enrollment.
                        </p>
                    )}
                    <p className="text-[10px] font-black text-accent uppercase tracking-[0.2em] mt-1">Limited Enrollment</p>
                </div>
                {course.institutionId ? (
                    <Button
                        onClick={handleApply}
                        disabled={isApplying}
                        className="banner-btn bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white hover:opacity-90 px-10 h-16 text-md font-black rounded-2xl shadow-[0_20px_60px_rgba(0,208,132,0.25)] disabled:opacity-70"
                    >
                        {isApplying ? "Wait..." : "Apply Now"}
                    </Button>
                ) : isEnrolled ? (
                    <Link href={`/my-learning/${id}`}>
                        <Button className="bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white hover:opacity-90 px-10 h-16 text-md font-black rounded-2xl shadow-[0_20px_60px_rgba(0,208,132,0.25)] flex items-center gap-2">
                            <BookOpen className="h-5 w-5" /> Continue Learning
                        </Button>
                    </Link>
                ) : (
                    <Button
                        onClick={handleEnroll}
                        disabled={isEnrolling}
                        className="bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white hover:opacity-90 px-10 h-16 text-md font-black rounded-2xl shadow-[0_20px_60px_rgba(0,208,132,0.25)] disabled:opacity-70"
                    >
                        {isEnrolling ? "Wait..." : course.price > 0 ? "Enroll Now" : "Enroll Free"}
                    </Button>
                )}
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

