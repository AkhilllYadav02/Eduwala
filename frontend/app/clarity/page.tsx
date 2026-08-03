"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  X,
  ChevronDown,
  Users,
  ShieldCheck,
  HelpCircle,
  ListTodo,
  BookOpen,
  Clock,
  Award,
  Video,
  ExternalLink,
  Lock,
  Loader2,
  Play,
  ArrowRight,
  TrendingUp,
  Target,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import adminService from "@/services/admin.service";
import paymentService from "@/services/payment.service";
import { studentService } from "@/services/student.service";

import { useGsapFadeUp, useGsapStagger } from "@/hooks/useGsapAnimation";


// Video Embed Helper Functions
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
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch) {
    return { type: "iframe", src: `https://drive.google.com/file/d/${driveMatch[1]}/preview`, platform: "gdrive" };
  }
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/);
  if (ytMatch) {
    return { type: "iframe", src: `https://www.youtube.com/embed/${ytMatch[1]}`, platform: "youtube" };
  }
  const instaMatch = url.match(/instagram\.com\/(?:reel|p)\/([^/?#]+)/);
  if (instaMatch) {
    return { type: "iframe", src: `https://www.instagram.com/reel/${instaMatch[1]}/embed/`, platform: "instagram" };
  }
  if (url.includes("mediadelivery.net")) {
    return { type: "iframe", src: url, platform: "bunny" };
  }
  if (
    url.startsWith("/courses/") ||
    url.includes("b-cdn.net") ||
    url.includes("bunnycdn.com")
  ) {
    return { type: "video", src: url, platform: "bunny" };
  }
  return { type: "video", src: url, platform: "direct" };
}

function buildAutoplaySrc(embed: VideoEmbed): string {
  const { src, platform } = embed;
  const sep = src.includes("?") ? "&" : "?";
  if (platform === "youtube") {
    let result = src;
    if (!result.includes("autoplay")) result += `${sep}autoplay=1`;
    if (!result.includes("mute")) result += "&mute=1";
    return result;
  }
  if (platform === "gdrive") {
    if (src.includes("autoplay")) return src;
    return `${src}${sep}autoplay=true`;
  }
  if (platform === "bunny") {
    let result = src;
    if (!result.includes("autoplay")) result += `${sep}autoplay=true`;
    return result;
  }
  return src;
}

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
        className="w-full h-full rounded-2xl"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <video
      src={embed.src}
      controls
      autoPlay={autoplay}
      muted={autoplay}
      playsInline={autoplay}
      className="w-full h-full rounded-2xl bg-black"
      poster={thumbnail ? resolveGDriveImageUrl(thumbnail) : undefined}
      preload="metadata"
    />
  );
}


// Static Course Data from updation.txt
const COURSE_TEMPLATES: Record<string, any> = {
  ai: {
    key: 'ai',
    badge1: 'General',
    badge2: 'Premium Program',
    title: 'MS in AI / ML / Data Science — Career Clarity in 50 Minutes',
    desc: 'Before you spend 2 years and lakhs of rupees on this degree, get honest answers from people who actually work in AI — not just educators.',
    enroll: 'Get Career Clarity Now',
    micro: '10 Modules · 50 Minutes · Validated by Industry Professionals',
    learn: [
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
    modules: [
      { num: '01', title: 'Introduction & Career Outlook', hook: 'What an MS in AI actually is — and the real 10-year career map, not the marketing version.', tag: 'core' },
      { num: '02', title: 'Subjects, Chapters & Skills', hook: 'The exact subjects — Math, Core ML, Deep Learning, Applied AI — and what each means for your career.', tag: 'core' },
      { num: '03', title: 'Am I the Right Candidate?', hook: 'A green-flag / red-flag checklist to know honestly if you\'re ready — no sugarcoating.', tag: 'core' },
      { num: '04', title: 'Where to Study', hook: 'Government vs Private vs Online vs International — how to evaluate each for your budget.', tag: 'core' },
      { num: '05', title: 'Time Commitment', hook: 'The real number of hours per week required — not the brochure number.', tag: 'core' },
      { num: '06', title: 'In-Depth Skills & Real Work', hook: 'Exactly what you\'ll build, and how recruiters translate that into job tasks.', tag: 'career' },
      { num: '07', title: 'Resume, Profile & Network', hook: 'The exact resume formula and GitHub / LinkedIn setup that actually gets interviews.', tag: 'career' },
      { num: '08', title: 'Who Hires You & How Interviews Work', hook: 'Which companies, which roles, and what happens round-by-round in interviews.', tag: 'career' },
      { num: '09', title: 'Life After the Job', hook: 'The real stress, growth, and day-to-day reality nobody tells you before you enrol.', tag: 'career' },
      { num: '10', title: 'Before You Enrol', hook: 'A self-audit on budget, loans, and ROI — so you decide with money-sense, not panic.', tag: 'career' }
    ],
    trust: 'Every answer in this course comes from real conversations with working AI / ML / Data Science professionals — not just course writers. We built this with one goal: give you the same honest advice a senior engineer would give a younger sibling thinking about this path.',
    faqs: [
      { q: 'Is this a coding / technical course?', a: 'No. This is a career clarity course. It answers whether AI / ML is the right path for you, not how to code in Python.' },
      { q: 'Will this guarantee me admission or a job?', a: 'No course can guarantee that. This course gives you the clarity to make the right decision and prepare correctly.' },
      { q: 'I already know the basics of AI. Is this still useful?', a: 'Yes — most learners know the basics but are unclear on cost, timeline, and career ROI. That\'s exactly what this covers.' },
      { q: 'What happens after I finish?', a: 'You can book a 30-minute paid counselling session (₹1,000) where we personally recommend the right institute for your budget and goals.' }
    ],
    cta: '10 modules. 50 minutes. Honest answers — validated by real professionals.',
    ctabtn: 'Get Career Clarity Now — ₹149'
  },
  mba: {
    key: 'mba',
    badge1: 'Business & Management',
    badge2: 'Premium Program',
    title: 'MBA Career Clarity — Product, Strategy, Consulting & Analytics',
    desc: 'Before you spend 2 years and lakhs of rupees — understand exactly what an MBA will demand from you, and whether it\'s the strategic move or the emotional one.',
    enroll: 'Get MBA Clarity Now',
    micro: '10 Modules · 50 Minutes · Validated by Working MBA Graduates',
    learn: [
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
    modules: [
      { num: '01', title: 'Introduction & The Next 10 Years of Business Careers', hook: 'What an MBA actually prepares you for — and why the MBA market you imagine no longer exists.', tag: 'core' },
      { num: '02', title: 'Subjects, Chapters & Skills', hook: 'Finance, Marketing, Operations, Analytics, Leadership — what each subject demands and builds.', tag: 'core' },
      { num: '03', title: 'Am I the Right Candidate?', hook: 'Who actually succeeds in MBA — academics, experience, and the honest self-check.', tag: 'core' },
      { num: '04', title: 'Where to Study', hook: 'Offline vs Online vs Flexible MBA — real costs, real trade-offs, and what fits your situation.', tag: 'core' },
      { num: '05', title: 'Time Commitment', hook: 'The real weekly hours — and how working professionals balance MBA with their job.', tag: 'core' },
      { num: '06', title: 'In-Depth Skills & Real Work', hook: 'Communication, strategic thinking, leadership — how these translate into promotions and salary.', tag: 'career' },
      { num: '07', title: 'Resume, Profile & Network', hook: 'Why the corporate world isn\'t fully merit-based — and how to position yourself to be noticed.', tag: 'career' },
      { num: '08', title: 'Who Hires You & How Interviews Work', hook: 'Marketing, Analytics, Operations, HR, Consulting roles — and how interviews actually evaluate you.', tag: 'career' },
      { num: '09', title: 'Life After the Job', hook: 'The real stress, promotions, and corporate growth reality after your MBA placement.', tag: 'career' },
      { num: '10', title: 'Before You Enrol', hook: 'Self-audit, loans, ROI, and how to avoid the most expensive MBA mistakes.', tag: 'career' }
    ],
    trust: 'This course was built from real conversations with MBA graduates working across consulting, product, analytics, and strategy roles in India — not generic theory. We focus on what actually happens after you join, not just what colleges advertise.',
    faqs: [
      { q: 'Is this for a specific MBA specialization?', a: 'No — it covers Product, Strategy, Consulting, and Analytics so you can decide which one actually fits you.' },
      { q: 'I\'m confused between online and offline MBA. Will this help?', a: 'Yes — Module 4 breaks down both formats honestly, including real costs and trade-offs for each.' },
      { q: 'I already work full-time. Is MBA even possible for me?', a: 'Module 5 covers exactly this — realistic weekly time commitment for working professionals.' },
      { q: 'What happens after I finish?', a: 'You can book a 30-minute paid counselling session (₹1,000) for a personalized recommendation on format, institute, and ROI.' }
    ],
    cta: '10 modules. 50 minutes. The honest MBA guide nobody else is giving you.',
    ctabtn: 'Get MBA Clarity Now — ₹149'
  },
  fs: {
    key: 'fs',
    badge1: 'Technology',
    badge2: 'Premium Program',
    title: 'Full-Stack Engineering — Senior & Global Roles Clarity',
    desc: 'Before you invest months learning the wrong stack, understand exactly what senior engineers and global remote companies are actually looking for.',
    enroll: 'Get Engineering Clarity Now',
    micro: '10 Modules · 50 Minutes · Validated by Senior Engineers',
    learn: [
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
    forNo: 'Not a coding tutorial — this is a career clarity course, not a programming course.',
    modules: [
      { num: '01', title: 'Introduction & 10-Year Overview', hook: 'What senior full-stack engineering really means — and the real 10-year career map.', tag: 'core' },
      { num: '02', title: 'Subjects, Chapters & Skills', hook: 'The 5 pillars — Frontend, Backend, Database, Cloud, System Design — explained clearly.', tag: 'core' },
      { num: '03', title: 'Am I the Right Candidate?', hook: 'Experience benchmarks and a 5-question self-test to check senior-readiness honestly.', tag: 'core' },
      { num: '04', title: 'Where to Study', hook: 'Degrees vs Bootcamps vs Online Platforms — evaluated by real outcomes, not marketing.', tag: 'core' },
      { num: '05', title: 'Time Commitment', hook: '12–18 hrs / week if working, 35–45 hrs / week if studying full-time — the honest breakdown.', tag: 'core' },
      { num: '06', title: 'In-Depth Skills & Real Work', hook: 'System design, production engineering, security, leadership — how each builds your career.', tag: 'career' },
      { num: '07', title: 'Resume, GitHub & LinkedIn', hook: 'The exact formula and proof-of-work setup that gets senior engineers noticed.', tag: 'career' },
      { num: '08', title: 'Who Hires You & How Interviews Work', hook: 'Big tech, startups, remote-first companies — and what each tests for, round-by-round.', tag: 'career' },
      { num: '09', title: 'Life After the Offer', hook: 'On-call rotations, production incidents, and the real first 90 days at senior level.', tag: 'career' },
      { num: '10', title: 'Before You Invest', hook: 'Self-audit your current skill level and build your own personalized roadmap.', tag: 'career' }
    ],
    trust: 'Built from real conversations with senior engineers working at global product companies — covering what actually gets you hired and promoted, not just what bootcamp ads promise.',
    faqs: [
      { q: 'Will this teach me to code?', a: 'No — this is a career clarity course. It tells you what to learn and why, not how to write the code itself.' },
      { q: 'I\'m self-taught with no degree. Is this still relevant?', a: 'Yes — Module 4 specifically compares degrees, bootcamps, and self-learning paths by real outcomes.' },
      { q: 'Does this help with remote / global job applications?', a: 'Yes — Module 8 covers exactly what remote-first global companies test for differently from local companies.' },
      { q: 'What happens after I finish?', a: 'You can book a 30-minute paid counselling session (₹1,000) for a personalized skill-gap and career roadmap.' }
    ],
    cta: '10 modules. 50 minutes. Complete clarity — validated by real senior engineers.',
    ctabtn: 'Get Engineering Clarity Now — ₹149'
  }
};

function ClarityLandingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session, status } = useSession();

  const [activeCourseKey, setActiveCourseKey] = useState<string>("ai");
  const [courseList, setCourseList] = useState<any[]>([]);
  const [currentCourseId, setCurrentCourseId] = useState<string>("");
  const [currentPrice, setCurrentPrice] = useState<number>(149);
  const [matchedCourse, setMatchedCourse] = useState<any>(null);
  const [isEnrolled, setIsEnrolled] = useState<boolean>(false);
  const [isEnrolling, setIsEnrolling] = useState<boolean>(false);
  const [moduleFilter, setModuleFilter] = useState<"all" | "core" | "career">("all");
  const [openModuleIndex, setOpenModuleIndex] = useState<number | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const courseTemplate = COURSE_TEMPLATES[activeCourseKey] || COURSE_TEMPLATES.ai;

  const heroRef = useGsapFadeUp();
  const selectorRef = useGsapFadeUp(0.1);
  const contentRef = useGsapFadeUp(0.2);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const courses = await adminService.getCourses(true);
        setCourseList(courses);
      } catch (err) {
        console.error("Failed to load courses from database:", err);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    const qCourse = searchParams?.get("course");
    if (qCourse && COURSE_TEMPLATES[qCourse.toLowerCase()]) {
      setActiveCourseKey(qCourse.toLowerCase());
    }
  }, [searchParams]);

  useEffect(() => {
    if (!courseList.length) return;
    const match = courseList.find(c => {
      const title = c.title.toLowerCase();
      if (activeCourseKey === "ai") return title.includes("ai") || title.includes("ml") || title.includes("data science");
      if (activeCourseKey === "mba") return title.includes("mba") || title.includes("business") || title.includes("management");
      if (activeCourseKey === "fs") return title.includes("full stack") || title.includes("fullstack") || title.includes("developer") || title.includes("engineering");
      return false;
    });

    if (match) {
      setCurrentCourseId(match.id);
      setCurrentPrice(match.price || 149);
      setMatchedCourse(match);
    } else {
      setCurrentCourseId("");
      setCurrentPrice(149);
      setMatchedCourse(null);
    }
  }, [activeCourseKey, courseList]);

  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.id || !currentCourseId) {
      setIsEnrolled(false);
      return;
    }
    studentService.getEnrolledCourses(session.user.id)
      .then((enrollments) => setIsEnrolled(enrollments.some((e) => e.courseId === currentCourseId)))
      .catch(() => { });
  }, [status, session, currentCourseId]);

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
    if (!currentCourseId) {
      toast.error("This course is currently undergoing maintenance. Please try again later.");
      return;
    }

    if (status !== "authenticated" || !session?.user?.id) {
      toast.error("Please login or create an account to enroll");
      if (typeof window !== "undefined") sessionStorage.setItem("pendingEnrollCourseId", currentCourseId);
      router.push(`/login?callbackUrl=${encodeURIComponent(`/clarity?course=${activeCourseKey}`)}`);
      return;
    }

    if (isEnrolled) {
      router.push(`/my-learning/${currentCourseId}`);
      return;
    }

    setIsEnrolling(true);

    if (!currentPrice || currentPrice === 0) {
      try {
        await studentService.enrollCourse(session.user.id, currentCourseId);
        toast.success("Successfully enrolled!");
        router.push(`/my-learning/${currentCourseId}`);
      } catch {
        toast.error("Failed to enroll. You might already be enrolled.");
      } finally {
        setIsEnrolling(false);
      }
      return;
    }

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      toast.error("Payment gateway could not be loaded. Please try again.");
      setIsEnrolling(false);
      return;
    }

    try {
      const order = await paymentService.createOrder(currentPrice, currentCourseId);
      const courseName = encodeURIComponent(courseTemplate.title);
      const rzp = new (window as any).Razorpay({
        key: order.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "EduWala",
        description: courseTemplate.title,
        image: "/logo.png",
        order_id: order.orderId,
        handler: async (response: any) => {
          try {
            await paymentService.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              courseId: currentCourseId,
            });
            router.push(`/payment/success?courseId=${currentCourseId}&courseName=${courseName}`);
          } catch {
            router.push(`/payment/failure?courseId=${currentCourseId}&courseName=${courseName}`);
          }
        },
        prefill: { name: session.user.name || "", email: session.user.email || "" },
        theme: { color: "#4635B1" },
        modal: { ondismiss: () => { setIsEnrolling(false); toast.error("Payment was cancelled."); } },
      });
      rzp.on("payment.failed", () => {
        setIsEnrolling(false);
        router.push(`/payment/failure?courseId=${currentCourseId}&courseName=${courseName}`);
      });
      rzp.open();
    } catch (err) {
      toast.error("Could not initiate payment. Please try again.");
      setIsEnrolling(false);
    }
  };

  const filteredModules = moduleFilter === "all" ? courseTemplate.modules : courseTemplate.modules.filter((m: any) => m.tag === moduleFilter);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans antialiased selection:bg-primary selection:text-white pb-32">

      <header className="border-b border-border bg-white/90 backdrop-blur-md sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" aria-label="Go to homepage" className="flex items-center gap-2 transition-transform hover:scale-105 cursor-pointer">
            <Image src="/logo.png" alt="EduWala Logo" width={130} height={40} className="rounded-md object-contain cursor-pointer" />
          </Link>
          <div className="flex items-center gap-2 text-xs text-foreground font-normal bg-muted px-3 py-1.5 rounded-full border border-border">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>Secure Checkout · ₹{currentPrice}</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-slate-950 text-white overflow-hidden py-16 md:py-24 border-b border-slate-900">
        <div ref={heroRef} className="max-w-6xl mx-auto px-4 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col">
            <div className="flex gap-2 mb-6 flex-wrap">
              <span className="bg-slate-800 text-slate-300 text-[10px] font-normal px-3 py-1.5 rounded-full uppercase tracking-widest border border-slate-700">
                {courseTemplate.badge1}
              </span>
              <span className="bg-slate-800 text-slate-300 text-[10px] font-normal px-3 py-1.5 rounded-full uppercase tracking-widest border border-slate-700">
                {courseTemplate.badge2}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight mb-6 leading-[1.15]">
              {courseTemplate.title}
            </h1>
            <p className="text-base md:text-lg text-slate-400 leading-relaxed max-w-xl mb-8">
              {courseTemplate.desc}
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-normal text-slate-400 mb-8">
              <span className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800"><Users className="h-4 w-4 text-muted-foreground" /> Expert Led</span>
              <span className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800"><Clock className="h-4 w-4 text-muted-foreground" /> 50 Mins</span>
              <span className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800"><Check className="h-4 w-4 text-muted-foreground" /> Verified</span>
            </div>
            <Button onClick={handleEnroll} disabled={isEnrolling} className="w-full md:w-auto bg-card text-foreground hover:bg-muted font-normal py-7 px-10 rounded-xl transition-all flex items-center justify-center gap-3 text-lg">
              {isEnrolling ? <><Loader2 className="h-5 w-5 animate-spin" /> Secure Checkout...</> : isEnrolled ? <><BookOpen className="h-5 w-5" /> Continue Learning</> : courseTemplate.enroll}
            </Button>
          </div>
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-black group">
            {matchedCourse?.videoUrl ? (
              <CourseVideoPlayer url={matchedCourse.videoUrl} thumbnail={matchedCourse.thumbnail} title={courseTemplate.title} />
            ) : matchedCourse?.thumbnail ? (
              <div className="w-full h-full relative flex items-center justify-center">
                <Image src={matchedCourse.thumbnail} alt={courseTemplate.title} fill className="object-cover opacity-70 group-hover:opacity-90 transition-opacity duration-500" />
                <div className="absolute inset-0 bg-black/40" />
                <div className="relative z-10 h-16 w-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-2xl group-hover:scale-110 transition-transform duration-300">
                  <Play className="h-8 w-8 text-white fill-white ml-1" />
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground bg-slate-900">
                <Video className="h-10 w-10 mb-2 opacity-30" />
                <p className="text-sm font-normal">Preview Loading...</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Path Selector */}
      <section ref={selectorRef} className="max-w-4xl mx-auto px-4 -mt-8 relative z-20">
        <div className="bg-card rounded-xl shadow-xl shadow-slate-200/50 border border-border flex flex-col md:flex-row p-1.5 gap-1.5">
          <button onClick={() => { setActiveCourseKey("ai"); setOpenModuleIndex(null); }} className={`flex-1 py-3.5 px-4 text-sm font-normal rounded-lg transition-all flex items-center justify-center gap-2 ${activeCourseKey === "ai" ? "bg-slate-900 text-white shadow-sm" : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            MS in AI / ML
          </button>
          <button onClick={() => { setActiveCourseKey("mba"); setOpenModuleIndex(null); }} className={`flex-1 py-3.5 px-4 text-sm font-normal rounded-lg transition-all flex items-center justify-center gap-2 ${activeCourseKey === "mba" ? "bg-slate-900 text-white shadow-sm" : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            MBA Clarity
          </button>
          <button onClick={() => { setActiveCourseKey("fs"); setOpenModuleIndex(null); }} className={`flex-1 py-3.5 px-4 text-sm font-normal rounded-lg transition-all flex items-center justify-center gap-2 ${activeCourseKey === "fs" ? "bg-slate-900 text-white shadow-sm" : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            Full Stack
          </button>
        </div>
      </section>

      {/* Content */}
      <main ref={contentRef} className="max-w-5xl mx-auto px-4 py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* What You'll Learn */}
          <section className="lg:col-span-7 bg-card rounded-2xl p-8 border border-border shadow-sm">
            <h2 className="text-2xl font-normal text-foreground mb-6 flex items-center gap-2"><ListTodo className="h-6 w-6 text-slate-400" /> What you will learn</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {courseTemplate.learn.map((item: string, i: number) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-1 h-5 w-5 rounded-full bg-muted flex items-center justify-center shrink-0 border border-border">
                    <Check className="h-3 w-3 text-foreground" />
                  </div>
                  <span className="text-sm text-muted-foreground leading-relaxed font-medium">{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Who It's For */}
          <section className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-muted rounded-2xl p-8 border border-border shadow-sm flex-1">
              <h3 className="text-lg font-normal text-foreground mb-4 flex items-center gap-2"><Check className="h-5 w-5 text-muted-foreground" /> Perfect for you if...</h3>
              <ul className="space-y-3">
                {courseTemplate.forYes.map((item: string, i: number) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="h-1.5 w-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                    <span className="text-sm text-foreground font-medium leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-card rounded-2xl p-8 border border-border shadow-sm">
              <h3 className="text-lg font-normal text-foreground mb-3 flex items-center gap-2"><X className="h-5 w-5 text-muted-foreground" /> Not for you if...</h3>
              <p className="text-sm text-muted-foreground font-medium leading-relaxed pl-7">{courseTemplate.forNo}</p>
            </div>
          </section>
        </div>

        {/* Curriculum Section */}
        <section className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-normal text-foreground mb-2">Program Curriculum</h2>
            <p className="text-muted-foreground font-medium">10 modules designed for instant clarity.</p>
          </div>
          <div className="flex p-1 bg-muted rounded-xl mb-8 max-w-lg mx-auto border border-border">
            <button onClick={() => setModuleFilter("all")} className={`flex-1 py-2 text-xs font-normal uppercase tracking-wider rounded-lg transition-all ${moduleFilter === "all" ? "bg-card text-foreground shadow-sm border border-border/50" : "text-muted-foreground hover:text-foreground"}`}>All</button>
            <button onClick={() => setModuleFilter("core")} className={`flex-1 py-2 text-xs font-normal uppercase tracking-wider rounded-lg transition-all ${moduleFilter === "core" ? "bg-card text-foreground shadow-sm border border-border/50" : "text-muted-foreground hover:text-foreground"}`}>Core</button>
            <button onClick={() => setModuleFilter("career")} className={`flex-1 py-2 text-xs font-normal uppercase tracking-wider rounded-lg transition-all ${moduleFilter === "career" ? "bg-card text-foreground shadow-sm border border-border/50" : "text-muted-foreground hover:text-foreground"}`}>Career</button>
          </div>
          <div className="space-y-3">
            {filteredModules.map((mod: any, idx: number) => {
              const isOpen = openModuleIndex === idx;
              return (
                <div key={idx} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm transition-all hover:border-slate-300">
                  <button onClick={() => setOpenModuleIndex(isOpen ? null : idx)} className="w-full flex items-center justify-between p-5 text-left bg-muted/50 hover:bg-muted transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-normal text-xs shrink-0 border ${isOpen ? 'bg-primary text-white border-primary' : 'bg-card text-muted-foreground border-border'}`}>
                        {mod.num}
                      </div>
                      <span className="text-sm md:text-base font-normal text-foreground pr-4">{mod.title}</span>
                    </div>
                    <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180 text-foreground" : ""}`} />
                  </button>
                  <div className={`grid transition-all duration-200 ease-in-out ${isOpen ? "grid-rows-[1fr] border-t border-border bg-card" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className="p-5 pl-17 text-sm text-muted-foreground leading-relaxed font-medium">{mod.hook}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Why Trust Section */}
        <section className="max-w-4xl mx-auto bg-muted border border-border rounded-2xl p-8 md:p-10 shadow-sm">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="h-14 w-14 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-7 w-7 text-muted-foreground" />
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-xl font-normal text-foreground mb-2">Why trust this course?</h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">{courseTemplate.trust}</p>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="max-w-3xl mx-auto mb-20">
          <h2 className="text-2xl font-normal text-foreground flex items-center justify-center gap-2 mb-8"><HelpCircle className="h-5 w-5 text-slate-400" /> FAQ</h2>
          <div className="space-y-3">
            {courseTemplate.faqs.map((faq: any, i: number) => {
              const isOpen = openFaqIndex === i;
              return (
                <div key={i} className="bg-card border border-border rounded-xl shadow-sm">
                  <button onClick={() => setOpenFaqIndex(isOpen ? null : i)} className="w-full flex items-center justify-between text-left p-4 hover:bg-muted transition-colors rounded-xl">
                    <span className="text-sm font-normal text-foreground pr-4">{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`grid transition-all duration-200 ease-in-out ${isOpen ? "grid-rows-[1fr] border-t border-border/50" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden bg-muted/50 rounded-b-xl">
                      <p className="text-sm text-muted-foreground leading-relaxed p-4">{faq.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-xl border-t border-border p-4 z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-start w-full sm:w-auto">
            <label htmlFor="course-switcher" className="text-[10px] font-normal text-muted-foreground uppercase tracking-widest mb-1">Courses (Tap to change)</label>
            <select 
              id="course-switcher"
              value={activeCourseKey} 
              onChange={(e) => { setActiveCourseKey(e.target.value); setOpenModuleIndex(null); }}
              className="w-full sm:w-auto bg-muted border border-border text-foreground text-sm font-normal rounded-lg py-2 px-3 outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="ai">MS in AI / ML</option>
              <option value="mba">MBA Clarity</option>
              <option value="fs">Full Stack</option>
            </select>
          </div>
          <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
            <div className="text-right hidden sm:block">
              <p className="text-2xl font-normal text-foreground">₹{currentPrice}</p>
              <p className="text-[10px] font-normal text-slate-400 uppercase tracking-wider">One-time payment</p>
            </div>
            <Button onClick={handleEnroll} disabled={isEnrolling} className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white font-normal py-6 px-10 rounded-xl shadow-md text-sm transition-transform hover:scale-105">
              {isEnrolling ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Processing...</> : <>{courseTemplate.ctabtn.split("—")[0]} <ArrowRight className="h-4 w-4 ml-2"/></>}
            </Button>
          </div>
        </div>
      </div>

    </div>
  );
}

export default function ClarityLandingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    }>
      <ClarityLandingContent />
    </Suspense>
  );
}
