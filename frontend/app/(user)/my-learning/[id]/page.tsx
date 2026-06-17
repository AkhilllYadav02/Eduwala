"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { studentService } from "@/services/student.service";
import { userService } from "@/services/user.service";
import adminService from "@/services/admin.service";
import paymentService from "@/services/payment.service";
import { ICourse, IVideo, IModule } from "@/types/course";
import {
    Loader2, ArrowLeft, PlayCircle, Info, CheckCircle2,
    ChevronDown, ChevronRight, Trophy, X, PhoneCall,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UserDetailsForm } from "@/components/user/UserDetailsForm";
import { CourseInquiryForm } from "@/components/student/CourseInquiryForm";
import { toast } from "sonner";

function resolveVideoEmbed(url: string | null | undefined): { type: "iframe" | "video"; src: string } {
    // Guard: return empty video if url is null/undefined/empty
    if (!url) return { type: "video", src: "" };
    // Google Drive
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/?]+)/);
    if (driveMatch) {
        return { type: "iframe", src: `https://drive.google.com/file/d/${driveMatch[1]}/preview` };
    }
    // YouTube
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/);
    if (ytMatch) {
        return { type: "iframe", src: `https://www.youtube.com/embed/${ytMatch[1]}` };
    }
    // Bunny Stream embed player (mediadelivery.net iframe)
    if (url.includes("mediadelivery.net")) {
        return { type: "iframe", src: url };
    }
    // Bunny CDN direct signed URL (b-cdn.net or bunnycdn.com) — play as native video
    if (url.includes("b-cdn.net") || url.includes("bunnycdn.com")) {
        return { type: "video", src: url };
    }
    return { type: "video", src: url };
}

function VideoPlayer({ url, title, onEnded }: { url: string; title: string; onEnded?: () => void }) {
    if (!url) return null;
    const embed = resolveVideoEmbed(url);
    const firedRef = useRef(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isReturning, setIsReturning] = useState(false);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const returning = localStorage.getItem("user-returning");
            if (returning === "true") {
                setIsReturning(true);
            } else {
                localStorage.setItem("user-returning", "true");
            }
        }
    }, []);

    // Reset fired flag when the video URL changes
    useEffect(() => {
        firedRef.current = false;
    }, [url]);

    const triggerOnce = useCallback(() => {
        if (firedRef.current) return;
        firedRef.current = true;
        onEnded?.();
    }, [onEnded]);

    // ── YouTube: postMessage API ──────────────────────────────────────────────
    useEffect(() => {
        if (embed.type !== "iframe" || !embed.src.includes("youtube.com")) return;
        const handleMessage = (event: MessageEvent) => {
            if (typeof event.data !== "string") return;
            try {
                const data = JSON.parse(event.data);
                if (data.event === "onStateChange" && data.info === 0) triggerOnce();
            } catch { /* ignore */ }
        };
        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, [embed.src, embed.type, triggerOnce]);

    // ── Google Drive / generic iframe: focus-time tracking ───────────────────
    // When the user clicks into the iframe, window loses focus. We count that
    // elapsed time. Once accumulated time ≥ COMPLETION_THRESHOLD_MS we fire.
    const COMPLETION_THRESHOLD_MS = 4 * 60 * 1000; // 4 minutes default
    const watchTimeRef = useRef(0);
    const focusStartRef = useRef<number | null>(null);

    useEffect(() => {
        if (embed.type !== "iframe" || embed.src.includes("youtube.com")) return;

        const onBlur = () => { focusStartRef.current = Date.now(); };
        const onFocus = () => {
            if (focusStartRef.current !== null) {
                watchTimeRef.current += Date.now() - focusStartRef.current;
                focusStartRef.current = null;
                if (watchTimeRef.current >= COMPLETION_THRESHOLD_MS) triggerOnce();
            }
        };

        window.addEventListener("blur", onBlur);
        window.addEventListener("focus", onFocus);
        return () => {
            window.removeEventListener("blur", onBlur);
            window.removeEventListener("focus", onFocus);
        };
    }, [embed.src, embed.type, triggerOnce]);

    // Reset watch-time counter when URL changes
    useEffect(() => {
        watchTimeRef.current = 0;
        focusStartRef.current = null;
    }, [url]);

    // Save currentTime every 3 seconds to localStorage
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const interval = setInterval(() => {
            if (video && !video.paused) {
                localStorage.setItem(`video-time-${url}`, video.currentTime.toString());
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [url]);

    // Restore currentTime on load
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const savedTime = localStorage.getItem(`video-time-${url}`);
        if (savedTime) {
            video.currentTime = parseFloat(savedTime);
        }
    }, [url]);

    if (embed.type === "iframe") {
        let iframeSrc = embed.src;
        if (iframeSrc.includes("youtube.com/embed")) {
            const sep = iframeSrc.includes("?") ? "&" : "?";
            const origin = typeof window !== "undefined" ? encodeURIComponent(window.location.origin) : "";
            iframeSrc = `${iframeSrc}${sep}enablejsapi=1&origin=${origin}`;
        }
        return (
            <iframe
                src={iframeSrc}
                className="w-full h-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                title={title}
            />
        );
    }

    // ── Native video: onTimeUpdate (90%) + onEnded ───────────────────────────
    const handleProgress = (e: React.SyntheticEvent<HTMLVideoElement>) => {
        const v = e.currentTarget;
        if (!v.duration || v.duration === Infinity) return;
        if (v.currentTime / v.duration >= 0.9) triggerOnce();
    };

    return (
        <video
            key={url}
            ref={videoRef}
            src={url}
            controls
            autoPlay={isReturning}
            className="w-full h-full"
            controlsList="nodownload"
            onContextMenu={(e) => e.preventDefault()}
            onTimeUpdate={handleProgress}
            onEnded={triggerOnce}
        >
            Your browser does not support the video tag.
        </video>
    );
}

// ─── Counselling popup ────────────────────────────────────────────────────────
function CounsellingPopup({
    onClose,
    onPaid,
    userId,
    hasNextModule,
}: {
    onClose: () => void;
    onPaid: () => void;
    userId: string;
    hasNextModule: boolean;
}) {
    const [step, setStep] = useState<"offer" | "loading" | "success">("offer");

    const loadRazorpay = (): Promise<boolean> =>
        new Promise((resolve) => {
            if ((window as any).Razorpay) { resolve(true); return; }
            const s = document.createElement("script");
            s.src = "https://checkout.razorpay.com/v1/checkout.js";
            s.onload = () => resolve(true);
            s.onerror = () => resolve(false);
            document.body.appendChild(s);
        });

    const handleBook = async () => {
        setStep("loading");
        const ok = await loadRazorpay();
        if (!ok) {
            toast.error("Payment system unavailable. Please try again.");
            setStep("offer");
            return;
        }
        try {
            const order = await paymentService.createOrder(1000);
            const rzp = new (window as any).Razorpay({
                key: order.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: order.currency,
                name: "EduWala",
                description: "1-on-1 Counselling Session",
                image: "/logo.png",
                order_id: order.orderId,
                handler: async (response: any) => {
                    try {
                        await paymentService.verifyPayment({
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature,
                        });
                        setStep("success");
                        onPaid();
                    } catch {
                        toast.error("Payment verification failed. Contact support.");
                        setStep("offer");
                    }
                },
                modal: { ondismiss: () => setStep("offer") },
                prefill: {},
                theme: { color: "#4F46E5" },
            });
            rzp.open();
        } catch {
            toast.error("Could not initiate payment. Please try again.");
            setStep("offer");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-[32px] max-w-md w-full p-8 shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                    <X className="h-4 w-4 text-gray-500" />
                </button>

                {step === "success" ? (
                    <div className="text-center py-4">
                        <div className="h-16 w-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-5">
                            <CheckCircle2 className="h-8 w-8 text-green-500" />
                        </div>
                        <h2 className="text-2xl font-black text-primary mb-3 tracking-tight">Session Booked!</h2>
                        <p className="text-gray-500 font-medium leading-relaxed mb-6">
                            Our counsellor will reach out to you within 24 hours to schedule your 1-on-1 session.
                        </p>
                        <Button onClick={onClose} className="rounded-xl h-12 px-8 font-bold">
                            Close
                        </Button>
                    </div>
                ) : (
                    <div className="text-center">
                        <div className="h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-5">
                            <Trophy className="h-8 w-8 text-accent" />
                        </div>
                        <h2 className="text-2xl font-black text-primary mb-2 tracking-tight">
                            Module Completed! 🎉
                        </h2>
                        {hasNextModule && (
                            <p className="text-xs font-black text-accent uppercase tracking-[0.2em] mb-4">
                                Next module unlocked
                            </p>
                        )}
                        <p className="text-gray-500 font-medium leading-relaxed mb-6">
                            Great! You’ve finished this module. Take the next step — book a
                            personalised 1-on-1 counselling session with our expert.
                        </p>

                        <div className="bg-accent/5 border border-accent/20 rounded-2xl p-5 mb-6 text-left">
                            <div className="flex items-center gap-3 mb-3">
                                <PhoneCall className="h-5 w-5 text-accent shrink-0" />
                                <span className="font-black text-primary">1-on-1 Expert Counselling</span>
                            </div>
                            {["Personalised career guidance", "Study abroad advice", "Exam strategy & planning"].map((item) => (
                                <div key={item} className="flex items-center gap-2 mb-1.5">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                                    <span className="text-sm text-gray-600 font-medium">{item}</span>
                                </div>
                            ))}
                            <div className="mt-4 pt-4 border-t border-accent/10 flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-500">Session fee</span>
                                <span className="text-2xl font-black text-primary">₹1,000</span>
                            </div>
                        </div>

                        <Button
                            onClick={handleBook}
                            disabled={step === "loading"}
                            className="w-full h-12 rounded-xl font-bold text-base mb-3"
                        >
                            {step === "loading" ? (
                                <><Loader2 className="h-4 w-4 animate-spin mr-2" />Processing...</>
                            ) : (
                                "Book Now — ₹1,000"
                            )}
                        </Button>
                        <button
                            onClick={onClose}
                            className="text-sm text-gray-400 hover:text-gray-600 font-medium transition-colors"
                        >
                            Skip for now
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function CoursePlayerPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status } = useSession();
    const [course, setCourse] = useState<ICourse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showDetailsForm, setShowDetailsForm] = useState(false);

    // Video navigation
    const [selectedVideo, setSelectedVideo] = useState<IVideo | null>(null);
    const [streamUrl, setStreamUrl] = useState<string | null>(null);
    const [streamLoading, setStreamLoading] = useState(false);
    const [streamError, setStreamError] = useState<string | null>(null);
    const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
    const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

    useEffect(() => {
        if (!selectedVideo) { setStreamUrl(null); setStreamLoading(false); setStreamError(null); return; }

        const rawUrl = selectedVideo.url as string | null;

        // Always fetch a fresh signed URL from the server for Bunny-hosted videos.
        // This avoids playback failures due to expired signed URLs (15-min TTL).
        // Also handles the case where url is null (non-enrolled users get url: null from the API).
        if (!rawUrl || rawUrl.startsWith('/courses/') || rawUrl.includes('b-cdn.net') || rawUrl.includes('bunnycdn.com')) {
            setStreamLoading(true);
            setStreamError(null);
            adminService.getVideoStreamUrl(selectedVideo.id)
                .then(({ url }) => { setStreamUrl(url); setStreamLoading(false); })
                .catch((err) => {
                    console.error('Failed to get stream URL:', err);
                    const status = err?.response?.status;
                    if (status === 403) {
                        setStreamError('Access denied. Please ensure your purchase was completed.');
                    } else {
                        setStreamError('Failed to load video. Please refresh and try again.');
                    }
                    setStreamUrl(null);
                    setStreamLoading(false);
                });
        } else {
            // External URL (YouTube, Google Drive, etc.) — use directly
            setStreamUrl(rawUrl);
            setStreamError(null);
        }
    }, [selectedVideo]);

    // Module completion
    const [completedModuleIds, setCompletedModuleIds] = useState<string[]>([]);
    const [isMarkingComplete, setIsMarkingComplete] = useState(false);
    const [showCounsellingPopup, setShowCounsellingPopup] = useState(false);
    const [counsellingPaid, setCounsellingPaid] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
            return;
        }

        const fetchData = async () => {
            if (!params?.id || !session?.user?.id) return;
            try {
                const [data, completions] = await Promise.all([
                    adminService.getCourseById(params.id as string),
                    userService.getModuleCompletions(session.user.id, params.id as string).catch((): string[] => []),
                ]);

                setCourse(data);
                setCompletedModuleIds(completions);

                // Check if there is a last watched video stored in localStorage for this course
                let restoredVideo = null;
                let restoredModuleId = null;
                try {
                    const stored = localStorage.getItem(`last-watched-${params.id}`);
                    if (stored) {
                        const { moduleId, videoId } = JSON.parse(stored);
                        const targetMod = data?.modules?.find((m: any) => m.id === moduleId);
                        if (targetMod) {
                            const targetVid = targetMod.videos?.find((v: any) => v.id === videoId);
                            if (targetVid) {
                                restoredVideo = targetVid;
                                restoredModuleId = moduleId;
                            }
                        }
                    }
                } catch (e) {
                    console.error("Failed to restore playback position", e);
                }

                if (restoredVideo && restoredModuleId) {
                    setSelectedVideo(restoredVideo);
                    setSelectedModuleId(restoredModuleId);
                    setExpandedModules(new Set([restoredModuleId]));
                } else {
                    // Auto-select first video from first visible (unlocked) module
                    const firstMod = data?.modules?.find(
                        (m: IModule, idx: number, arr: IModule[]) => {
                            const isUnlocked = !m.isLocked || idx === 0 || completions.includes(arr[idx - 1]?.id);
                            return isUnlocked && (m.videos ?? []).length > 0;
                        }
                    );
                    if (firstMod) {
                        setSelectedVideo(firstMod.videos[0]);
                        setSelectedModuleId(firstMod.id);
                        setExpandedModules(new Set([firstMod.id]));
                    }
                }

                try {
                    const profile = await userService.getProfile(session.user.id);
                    if (!profile?.careerGoal || !profile?.targetExam) setShowDetailsForm(true);
                } catch {
                    setShowDetailsForm(true);
                }
            } catch (error) {
                console.error("Failed to fetch course details", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (session?.user?.id) fetchData();
    }, [params?.id, session?.user?.id, status, router]);

    // Only show unlocked modules to students (sequential lock & admin-controlled)
    const visibleModules = (course?.modules ?? []).filter((m, idx, arr) => {
        if (!m.isLocked) return true;
        if (idx === 0) return true;
        const prevModule = arr[idx - 1];
        return completedModuleIds.includes(prevModule.id);
    });

    const handleMarkModuleComplete = async (moduleId: string) => {
        if (!session?.user?.id || isMarkingComplete) return;
        setIsMarkingComplete(true);
        try {
            const result = await userService.markModuleComplete(session.user.id, moduleId);
            if (result.alreadyCompleted) {
                toast.success("Module already completed.");
                setIsMarkingComplete(false);
                return;
            }
            const updated = [...new Set([...completedModuleIds, moduleId])];
            setCompletedModuleIds(updated);

            // Show counselling popup when all currently visible modules are done
            const allVisibleDone = visibleModules.every((m) => updated.includes(m.id));
            if (allVisibleDone && visibleModules.length > 0) {
                setShowCounsellingPopup(true);
            } else {
                toast.success("Module marked as completed!");
            }
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Failed to mark module as completed.");
        } finally {
            setIsMarkingComplete(false);
        }
    };

    const handleVideoEnded = useCallback(() => {
        if (!selectedModuleId) return;
        const mod = visibleModules.find((m) => m.id === selectedModuleId);
        if (!mod) return;

        const videos = mod.videos ?? [];
        const isLastVideoInModule = selectedVideo && videos[videos.length - 1]?.id === selectedVideo.id;

        // Auto-mark module complete when its last video finishes
        if (isLastVideoInModule && !completedModuleIds.includes(selectedModuleId)) {
            handleMarkModuleComplete(selectedModuleId);
        }

        // Always advance to the next video regardless of module boundary
        const allVids = visibleModules.flatMap((m) => m.videos ?? []);
        const idx = allVids.findIndex((v) => v.id === selectedVideo?.id);
        if (idx >= 0 && idx < allVids.length - 1) {
            const next = allVids[idx + 1];
            const nextMod = visibleModules.find((m) => m.videos?.some((v) => v.id === next.id));
            if (nextMod) {
                setSelectedVideo(next);
                setSelectedModuleId(nextMod.id);
                setExpandedModules((prev) => new Set([...prev, nextMod.id]));
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedModuleId, selectedVideo, visibleModules, completedModuleIds]);

    const toggleModule = (moduleId: string) => {
        setExpandedModules((prev) => {
            const next = new Set(prev);
            next.has(moduleId) ? next.delete(moduleId) : next.add(moduleId);
            return next;
        });
    };

    const allVideos = visibleModules.flatMap((m) => m.videos ?? []);
    const currentIndex = selectedVideo ? allVideos.findIndex((v) => v.id === selectedVideo.id) : -1;
    const nextVideo = currentIndex >= 0 && currentIndex < allVideos.length - 1 ? allVideos[currentIndex + 1] : null;

    const handleSelectVideo = (video: IVideo, moduleId: string) => {
        setSelectedVideo(video);
        setSelectedModuleId(moduleId);
    };

    const isCurrentModuleCompleted = selectedModuleId ? completedModuleIds.includes(selectedModuleId) : false;

    if (isLoading || status === "loading") {
        return (
            <div className="flex h-screen items-center justify-center bg-[#FDFDFF]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary/20" />
                    <p className="text-xs font-black text-primary/40 uppercase tracking-widest">Initializing Learning Vector...</p>
                </div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="flex h-screen flex-col items-center justify-center gap-6 bg-[#FDFDFF] p-6 text-center">
                <div className="h-20 w-20 bg-red-50 rounded-3xl flex items-center justify-center mb-2">
                    <Info className="h-10 w-10 text-red-500" />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-primary mb-2">Course Node Not Found</h2>
                    <p className="text-gray-400 max-w-xs font-medium">The designated learning vector is either restricted or does not exist.</p>
                </div>
                <Link href="/my-learning">
                    <Button variant="outline" className="font-bold border-gray-100 rounded-xl px-8 h-12 shadow-sm">
                        Return to Learning Hub
                    </Button>
                </Link>
            </div>
        );
    }

    const hasModuleVideos = visibleModules.some((m) => (m.videos ?? []).length > 0);
    const totalVisibleModules = visibleModules.length;
    const completedVisible = completedModuleIds.filter((id) => visibleModules.some((m) => m.id === id)).length;
    const completionPercent = totalVisibleModules > 0 ? Math.round((completedVisible / totalVisibleModules) * 100) : 0;

    return (
        <div className="min-h-screen bg-[#FDFDFF] flex flex-col">
            {/* Counselling popup */}
            {showCounsellingPopup && !counsellingPaid && (
                <CounsellingPopup
                    onClose={() => setShowCounsellingPopup(false)}
                    onPaid={() => setCounsellingPaid(true)}
                    userId={session?.user?.id as string}
                    hasNextModule={completedModuleIds.length < (course?.modules?.length ?? 0)}
                />
            )}

            {/* Header */}
            <div className="h-16 md:h-20 bg-white border-b border-gray-100 flex items-center px-4 md:px-8 shrink-0 relative z-10">
                <Link href="/my-learning" className="h-10 w-10 flex items-center justify-center rounded-xl hover:bg-gray-50 transition-colors mr-4 group">
                    <ArrowLeft className="h-5 w-5 text-gray-400 group-hover:text-primary transition-colors" />
                </Link>
                <div className="flex-1 overflow-hidden">
                    <div className="flex items-center gap-2 mb-0.5">
                        <div className="h-1 bg-accent w-4 rounded-full" />
                        <span className="text-[9px] font-black text-primary/30 uppercase tracking-[0.2em]">{course.category}</span>
                    </div>
                    <h1 className="text-sm md:text-md font-black text-primary truncate tracking-tight">{course.title}</h1>
                </div>
                {/* Progress pill */}
                {totalVisibleModules > 0 && (
                    <div className="hidden md:flex items-center gap-3 ml-6 bg-gray-50 rounded-xl px-4 py-2 border border-gray-100">
                        <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-accent rounded-full transition-all"
                                style={{ width: `${completionPercent}%` }}
                            />
                        </div>
                        <span className="text-[10px] font-black text-gray-400">{completionPercent}%</span>
                    </div>
                )}
                <div className="hidden md:flex items-center gap-4 ml-4 border-l border-gray-100 pl-6">
                    <div className="text-right">
                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-0.5">Session Status</p>
                        <div className="flex items-center gap-1.5 justify-end">
                            <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                            <span className="text-[10px] font-bold text-primary">LIVE ECOSYSTEM</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
                <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/5 blur-[120px] pointer-events-none" />
                <div className="absolute bottom-[20%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

                {/* Video Column */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative z-10">
                    <div className="max-w-5xl mx-auto space-y-6">
                        {/* Video Player */}
                        <div className="sticky top-0 z-20 xl:relative aspect-video bg-slate-900 rounded-[32px] md:rounded-[48px] overflow-hidden shadow-2xl shadow-blue-900/10 border-8 border-white">
                            {streamLoading ? (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#1E293B] gap-4">
                                    <div className="h-12 w-12 rounded-full border-4 border-white/10 border-t-accent animate-spin" />
                                    <p className="text-white/40 text-sm font-medium">Loading video...</p>
                                </div>
                            ) : streamError ? (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#1E293B] gap-6 text-center p-8">
                                    <div className="h-20 w-20 rounded-full bg-red-500/10 flex items-center justify-center">
                                        <Info className="h-10 w-10 text-red-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-black text-xl mb-2">Playback Error</h3>
                                        <p className="text-white/50 text-sm max-w-xs font-medium mx-auto">{streamError}</p>
                                    </div>
                                </div>
                            ) : selectedVideo && streamUrl ? (
                                <VideoPlayer
                                    url={streamUrl}
                                    title={selectedVideo.title}
                                    onEnded={handleVideoEnded}
                                />
                            ) : course.videoUrl ? (
                                <VideoPlayer url={course.videoUrl} title={course.title} />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#1E293B] gap-6 text-center p-8">
                                    <div className="h-20 w-20 rounded-full bg-white/5 flex items-center justify-center animate-pulse">
                                        <PlayCircle className="h-10 w-10 text-white/20" />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-black text-xl mb-2">Video Stream Offline</h3>
                                        <p className="text-white/40 text-sm max-w-xs font-medium mx-auto">No videos have been added to this course yet.</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Now playing + Mark as Completed */}
                        {selectedVideo && (
                            <div className="flex items-center justify-between gap-4 flex-wrap">
                                <div className="flex items-center gap-3">
                                    <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Now Playing</span>
                                    <span className="text-sm font-bold text-primary">{selectedVideo.title}</span>
                                </div>
                                {selectedModuleId && !isCurrentModuleCompleted && (
                                    <Button
                                        size="sm"
                                        onClick={() => handleMarkModuleComplete(selectedModuleId)}
                                        disabled={isMarkingComplete}
                                        className="rounded-xl h-9 px-5 font-bold bg-green-600 hover:bg-green-700 text-white shrink-0"
                                    >
                                        {isMarkingComplete ? (
                                            <><Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />Saving...</>
                                        ) : (
                                            <><CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />Mark Module as Completed</>
                                        )}
                                    </Button>
                                )}
                                {isCurrentModuleCompleted && (
                                    <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-4 py-2 rounded-xl border border-green-100">
                                        <CheckCircle2 className="h-4 w-4" />
                                        <span className="text-xs font-bold">Module Completed</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Course info card */}
                        <div className="bg-white rounded-[32px] p-8 border border-gray-50 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] rotate-12 pointer-events-none">
                                <PlayCircle className="h-32 w-32 text-primary" />
                            </div>
                            <div className="relative z-10">
                                <div className="flex flex-wrap items-center gap-3 mb-6">
                                    <div className="px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-[9px] font-black uppercase tracking-widest">Core Module</div>
                                    <div className="px-4 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-primary text-[9px] font-black uppercase tracking-widest">High Definition</div>
                                </div>
                                <h2 className="text-2xl md:text-3xl font-black text-primary mb-4 leading-tight tracking-tight">{course.title}</h2>
                                <p className="text-gray-400 font-medium leading-relaxed max-w-3xl mb-8">{course.description}</p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-gray-50">
                                    <div>
                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">Instructor</p>
                                        <p className="text-sm font-bold text-primary">{course.instructor}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">Duration</p>
                                        <p className="text-sm font-bold text-primary">{course.duration || "Self-Paced"}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">Progress</p>
                                        <div className="flex items-center gap-1.5">
                                            <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                                            <span className="text-sm font-bold text-primary">{completionPercent}%</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">Videos</p>
                                        <p className="text-sm font-bold text-primary">{allVideos.length} lesson{allVideos.length !== 1 ? "s" : ""}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Mobile module/video list */}
                        {hasModuleVideos && (
                            <div className="xl:hidden bg-white rounded-[32px] border border-gray-50 shadow-sm overflow-hidden">
                                <div className="p-6 border-b border-gray-50">
                                    <h3 className="font-black text-primary tracking-tight">Course Content</h3>
                                    <p className="text-xs text-gray-400 mt-0.5">{allVideos.length} video{allVideos.length !== 1 ? "s" : ""} · {totalVisibleModules} module{totalVisibleModules !== 1 ? "s" : ""}</p>
                                </div>
                                <ModuleList
                                    modules={visibleModules}
                                    selectedVideo={selectedVideo}
                                    expandedModules={expandedModules}
                                    completedModuleIds={completedModuleIds}
                                    onToggleModule={toggleModule}
                                    onSelectVideo={handleSelectVideo}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Desktop Sidebar */}
                <div className="hidden xl:flex xl:flex-col w-96 border-l border-gray-100 bg-white/50 backdrop-blur-md overflow-hidden">
                    <div className="p-6 border-b border-gray-100 shrink-0">
                        <div className="flex items-center justify-between mb-1">
                            <h3 className="font-black text-lg text-primary tracking-tight">Your <span className="text-accent">Vectors.</span></h3>
                            <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">
                                {allVideos.length} VIDEO{allVideos.length !== 1 ? "S" : ""}
                            </span>
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-accent rounded-full transition-all"
                                    style={{ width: `${completionPercent}%` }}
                                />
                            </div>
                            <span className="text-[10px] font-black text-gray-400 shrink-0">{completionPercent}% done</span>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {hasModuleVideos ? (
                            <ModuleList
                                modules={visibleModules}
                                selectedVideo={selectedVideo}
                                expandedModules={expandedModules}
                                completedModuleIds={completedModuleIds}
                                onToggleModule={toggleModule}
                                onSelectVideo={handleSelectVideo}
                            />
                        ) : (
                            <div className="p-8 text-center">
                                <PlayCircle className="h-8 w-8 text-gray-200 mx-auto mb-3" />
                                <p className="text-sm font-bold text-gray-300">No videos yet</p>
                            </div>
                        )}
                    </div>

                    <div className="p-6 border-t border-gray-100 space-y-4 shrink-0">
                        {nextVideo && (
                            <button
                                onClick={() => {
                                    const mod = visibleModules.find((m) => m.videos?.some((v) => v.id === nextVideo.id));
                                    if (mod) handleSelectVideo(nextVideo, mod.id);
                                }}
                                className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-center gap-3 hover:border-accent/20 hover:bg-accent/5 transition-all text-left group"
                            >
                                <div className="h-9 w-9 rounded-xl bg-gray-200 flex items-center justify-center text-white shrink-0 group-hover:bg-accent group-hover:scale-105 transition-all">
                                    <PlayCircle className="h-4 w-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-0.5">Up Next</p>
                                    <p className="text-xs font-bold text-primary truncate">{nextVideo.title}</p>
                                </div>
                                <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-accent shrink-0 transition-colors" />
                            </button>
                        )}

                        <CourseInquiryForm courseId={course.id} />
                    </div>
                </div>
            </div>

            <UserDetailsForm
                userId={session?.user?.id as string}
                isOpen={showDetailsForm}
                onClose={() => setShowDetailsForm(false)}
                onSuccess={() => setShowDetailsForm(false)}
            />
        </div>
    );
}

// ─── Module/video list ────────────────────────────────────────────────────────
// Receives only visible (unlocked) modules — locking is done by hiding, not graying out
function ModuleList({
    modules,
    selectedVideo,
    expandedModules,
    completedModuleIds,
    onToggleModule,
    onSelectVideo,
}: {
    modules: IModule[];
    selectedVideo: IVideo | null;
    expandedModules: Set<string>;
    completedModuleIds: string[];
    onToggleModule: (id: string) => void;
    onSelectVideo: (video: IVideo, moduleId: string) => void;
}) {
    return (
        <div className="divide-y divide-gray-50">
            {modules.map((mod, modIdx) => {
                const isExpanded = expandedModules.has(mod.id);
                const hasVideos = (mod.videos ?? []).length > 0;
                const isCompleted = completedModuleIds.includes(mod.id);

                return (
                    <div key={mod.id}>
                        {/* Module header */}
                        <button
                            onClick={() => onToggleModule(mod.id)}
                            className="w-full flex items-center gap-3 px-6 py-4 text-left transition-colors hover:bg-gray-50/80"
                        >
                            <div className={`h-7 w-7 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0 ${
                                isCompleted ? "bg-green-100 text-green-600" : "bg-primary/10 text-primary"
                            }`}>
                                {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : modIdx + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-primary truncate">{mod.title}</p>
                                {mod.description && (
                                    <p className="mt-1 text-[10px] text-gray-400 font-medium line-clamp-2">{mod.description}</p>
                                )}
                                <p className="text-[10px] text-gray-400 font-medium">
                                    {mod.videos?.length ?? 0} video{(mod.videos?.length ?? 0) !== 1 ? "s" : ""}
                                    {isCompleted && <span className="ml-2 text-green-500 font-bold">· Completed</span>}
                                </p>
                            </div>
                            {hasVideos ? (
                                isExpanded
                                    ? <ChevronDown className="h-4 w-4 text-gray-300 shrink-0" />
                                    : <ChevronRight className="h-4 w-4 text-gray-300 shrink-0" />
                            ) : null}
                        </button>

                        {/* Video list inside module */}
                        {isExpanded && hasVideos && (
                            <div className="bg-gray-50/50">
                                {mod.videos.map((video, vidIdx) => {
                                    const isSelected = selectedVideo?.id === video.id;
                                    return (
                                        <button
                                            key={video.id}
                                            onClick={() => onSelectVideo(video, mod.id)}
                                            className={`w-full flex items-center gap-3 pl-10 pr-6 py-3.5 text-left transition-all ${
                                                isSelected
                                                    ? "bg-accent/10 border-l-2 border-accent"
                                                    : "hover:bg-white/80 border-l-2 border-transparent"
                                            }`}
                                        >
                                            <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                                                isSelected ? "bg-accent" : "bg-white border border-gray-100"
                                            }`}>
                                                <PlayCircle className={`h-3.5 w-3.5 ${isSelected ? "text-white" : "text-gray-400"}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-xs font-bold truncate ${isSelected ? "text-accent" : "text-primary"}`}>
                                                    {video.title}
                                                </p>
                                                <p className="text-[9px] text-gray-400 font-medium">Lesson {vidIdx + 1}</p>
                                            </div>
                                            {isSelected && (
                                                <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse shrink-0" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
