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
} from "lucide-react";
import { LeadFormDialog } from "@/components/marketing/LeadFormDialog";
import { Rankings } from "@/components/institution/Rankings";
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
        language: "English",
        lastUpdated: new Date(apiData.updatedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        institutionId: apiData.institutionId,
        mode: apiData.mode,
        location: apiData.location,
        shortDesc: apiData.shortDesc,
        creditReward: apiData.creditReward || 0,
        videoUrl: apiData.videoUrl || "",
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
            description: mod.description || "",
            lessons: (mod.videos || []).map((vid: any) => ({
                title: vid.title,
                url: vid.url || "",
                duration: "10:00",
                isPreview: vid.isPreview === true
            }))
        })),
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

                            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl">
                                {course.description}
                            </p>

                            <div className="flex flex-wrap gap-6 text-sm font-semibold text-muted-foreground">
                                <div className="flex items-center gap-3 bg-white/70 backdrop-blur-sm rounded-full px-4 py-2 border border-[rgba(70,53,177,0.15)] shadow-sm">
                                    <div className="h-10 w-10 rounded-full bg-primary/10 border border-white flex items-center justify-center text-primary text-xs font-black tracking-wider">
                                        EW
                                    </div>
                                    <span>Led by <span className="text-accent underline decoration-accent/20 underline-offset-4">{course.mentor?.name}</span></span>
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
            <div className="container pt-6 pb-16 px-4 md:px-6">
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

                    {/* Curriculum */}
                    <div className="mb-20">
                        <div className="flex items-center justify-between mb-10">
                            <h2 className="text-4xl font-black text-primary tracking-tight">Program <span className="text-accent underline decoration-accent/20 underline-offset-8">Structure</span></h2>
                            <span className="text-xs font-black text-muted-foreground bg-gray-100 px-4 py-2 rounded-full uppercase tracking-[0.2em]">{course.lessons} Practical Lessons</span>
                        </div>
                        <div className="space-y-6">
                            {course.curriculum.length > 0 ? (
                                course.curriculum.map((section: any, idx: number) => (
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
                                    ) : null}
                                    <div className={`w-full h-full bg-primary/10 rounded-[2.8rem] flex items-center justify-center text-primary text-2xl font-black tracking-widest ${course.mentor.image ? "hidden" : ""}`}>
                                        {course.mentor.name.charAt(0)}
                                    </div>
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

