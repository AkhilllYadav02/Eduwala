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
  Play
} from "lucide-react";
import { Button } from "@/components/ui/button";
import adminService from "@/services/admin.service";
import paymentService from "@/services/payment.service";
import { studentService } from "@/services/student.service";
import { CoFounderVideoBubble } from "@/components/marketing/CoFounderVideoBubble";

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
      { q: 'What happens after I finish?', a: 'You can book a 30-minute paid counselling session (₹1,000) for a personalized skill-gap and career roadmap.'}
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

  // 1. Fetch courses to match IDs and prices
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

  // 2. Switch course key based on query parameter ?course=
  useEffect(() => {
    const qCourse = searchParams?.get("course");
    if (qCourse && COURSE_TEMPLATES[qCourse.toLowerCase()]) {
      setActiveCourseKey(qCourse.toLowerCase());
    }
  }, [searchParams]);

  // 3. Find matching database course and check enrollment status
  useEffect(() => {
    if (!courseList.length) return;

    // Find a course that matches the key
    const match = courseList.find(c => {
      const title = c.title.toLowerCase();
      if (activeCourseKey === "ai") {
        return title.includes("ai") || title.includes("ml") || title.includes("data science");
      }
      if (activeCourseKey === "mba") {
        return title.includes("mba") || title.includes("business") || title.includes("management");
      }
      if (activeCourseKey === "fs") {
        return title.includes("full stack") || title.includes("fullstack") || title.includes("developer") || title.includes("engineering");
      }
      return false;
    });

    if (match) {
      setCurrentCourseId(match.id);
      setCurrentPrice(match.price || 149);
      setMatchedCourse(match);
    } else {
      // Fallback fallback id
      setCurrentCourseId("");
      setCurrentPrice(149);
      setMatchedCourse(null);
    }
  }, [activeCourseKey, courseList]);

  // 4. Check if user is already enrolled
  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.id || !currentCourseId) {
      setIsEnrolled(false);
      return;
    }
    studentService.getEnrolledCourses(session.user.id)
      .then((enrollments) => {
        setIsEnrolled(enrollments.some((e) => e.courseId === currentCourseId));
      })
      .catch(() => {});
  }, [status, session, currentCourseId]);

  // Razorpay helper script loader
  const loadRazorpayScript = (): Promise<boolean> =>
    new Promise((resolve) => {
      if ((window as any).Razorpay) { resolve(true); return; }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  // Handle enrollment / payment flow
  const handleEnroll = async () => {
    if (!currentCourseId) {
      toast.error("This course is currently undergoing maintenance. Please select another course or try again later.");
      return;
    }

    if (status !== "authenticated" || !session?.user?.id) {
      toast.error("Please login or create an account to enroll");
      if (typeof window !== "undefined") {
        sessionStorage.setItem("pendingEnrollCourseId", currentCourseId);
      }
      router.push(`/login?callbackUrl=${encodeURIComponent(`/clarity?course=${activeCourseKey}`)}`);
      return;
    }

    if (isEnrolled) {
      router.push(`/my-learning/${currentCourseId}`);
      return;
    }

    setIsEnrolling(true);

    // Free course enrollment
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

    // Razorpay Integration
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
        router.push(`/payment/failure?courseId=${currentCourseId}&courseName=${courseName}`);
      });

      rzp.open();
    } catch (err) {
      console.error(err);
      toast.error("Could not initiate payment. Please try again.");
      setIsEnrolling(false);
    }
  };

  const filteredModules = moduleFilter === "all" 
    ? courseTemplate.modules 
    : courseTemplate.modules.filter((m: any) => m.tag === moduleFilter);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans antialiased selection:bg-[#4635B1] selection:text-white pb-20">
      
      {/* Universal Standalone Ad Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-screen-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src="/logo.png" alt="EduWala Logo" width={28} height={28} className="rounded-md object-contain" />
            <span className="font-bold text-xl tracking-tight text-[#4635B1] font-heading">EduWala</span>
            <span className="text-[10px] bg-slate-100 text-slate-500 font-medium px-2 py-0.5 rounded-full border border-slate-200">Clarity Hub</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Secure checkout · ₹{currentPrice} one-time</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-[680px] mx-auto px-4 py-6">

        {/* Ad Selector Section */}
        <div className="bg-white rounded-2xl border border-slate-100 p-4 mb-6 shadow-sm">
          <p className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Choose your program path:</p>
          <div className="grid grid-cols-3 gap-2">
            <button 
              onClick={() => { setActiveCourseKey("ai"); setOpenModuleIndex(null); }}
              className={`py-2.5 px-2 text-xs font-semibold rounded-xl transition-all border ${
                activeCourseKey === "ai" 
                  ? "bg-[#4635B1] text-white border-[#4635B1] shadow-md shadow-indigo-100" 
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              MS in AI / ML
            </button>
            <button 
              onClick={() => { setActiveCourseKey("mba"); setOpenModuleIndex(null); }}
              className={`py-2.5 px-2 text-xs font-semibold rounded-xl transition-all border ${
                activeCourseKey === "mba" 
                  ? "bg-[#4635B1] text-white border-[#4635B1] shadow-md shadow-indigo-100" 
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              MBA Clarity
            </button>
            <button 
              onClick={() => { setActiveCourseKey("fs"); setOpenModuleIndex(null); }}
              className={`py-2.5 px-2 text-xs font-semibold rounded-xl transition-all border ${
                activeCourseKey === "fs" 
                  ? "bg-[#4635B1] text-white border-[#4635B1] shadow-md shadow-indigo-100" 
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              Full Stack
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <section className="mb-6">
          <div className="flex gap-2 mb-3 flex-wrap">
            <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-emerald-100">
              {courseTemplate.badge1}
            </span>
            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-indigo-100">
              {courseTemplate.badge2}
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1E293B] mb-3 leading-snug font-heading">
            {courseTemplate.title}
          </h1>

          <p className="text-sm md:text-base text-slate-500 leading-relaxed max-w-[580px] mb-4">
            {courseTemplate.desc}
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400 font-medium">
            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5 text-indigo-500" /> Led by industry experts</span>
            <span className="flex items-center gap-1">🌐 English language</span>
            <span className="flex items-center gap-1">📅 Updated June 2026</span>
          </div>
        </section>

        {/* Preview Video of the Course */}
        {matchedCourse?.videoUrl ? (
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-black aspect-video mb-6 shadow-sm">
            <CourseVideoPlayer url={matchedCourse.videoUrl} thumbnail={matchedCourse.thumbnail} title={courseTemplate.title} />
          </div>
        ) : matchedCourse?.thumbnail ? (
          <div className="rounded-2xl overflow-hidden border border-slate-200 relative aspect-video mb-6 bg-slate-900 flex items-center justify-center">
            <Image src={matchedCourse.thumbnail} alt={courseTemplate.title} fill className="object-cover opacity-80" />
            <div className="absolute inset-0 bg-black/30" />
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="h-16 w-16 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center border border-white/35 shadow-2xl">
                <Play className="h-8 w-8 text-white fill-white ml-0.5" />
              </div>
            </div>
          </div>
        ) : null}

        {/* Price & CTA Conversion Hook */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 mb-8 shadow-sm">
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">₹{currentPrice}</span>
            <span className="text-xs text-slate-400 font-semibold border-l border-slate-200 pl-2">one-time payment · lifetime access</span>
          </div>

          <Button 
            onClick={handleEnroll}
            disabled={isEnrolling}
            className="w-full py-6 text-sm md:text-base font-bold bg-[#4635B1] hover:bg-[#372a8e] text-white rounded-xl shadow-lg shadow-indigo-100 transition-all hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
          >
            {isEnrolling ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Initiating Secure Checkout...
              </>
            ) : isEnrolled ? (
              <>
                <BookOpen className="h-5 w-5" />
                Continue Learning (Already Enrolled)
              </>
            ) : (
              courseTemplate.enroll
            )}
          </Button>

          <p className="text-[11px] text-slate-400 text-center font-medium mt-3.5">
            {courseTemplate.micro}
          </p>

          <hr className="border-slate-100 my-4" />

          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5 text-xs text-slate-500">
              <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>10 practical modules matching current industry reality</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-500">
              <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>Industry verified decision-making tool checklist</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-500">
              <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>Exclusive verified student clarity network access</span>
            </div>
          </div>
        </section>

        {/* What You'll Learn Section */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4 font-heading">
            <ListTodo className="h-5 w-5 text-[#4635B1]" /> What you will learn
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {courseTemplate.learn.map((item: string, i: number) => (
              <div key={i} className="bg-white border border-slate-100 rounded-xl p-3 flex items-start gap-2.5 shadow-sm">
                <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-600 leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Who This Is For Section */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4 font-heading">
            <Users className="h-5 w-5 text-[#4635B1]" /> Who this is for
          </h2>
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5">
              {courseTemplate.forYes.map((item: string, i: number) => (
                <div key={i} className="bg-emerald-50/50 border border-emerald-100/50 rounded-xl p-3 flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-xs text-emerald-800 leading-relaxed font-medium">{item}</span>
                </div>
              ))}
            </div>
            <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3.5 flex items-start gap-2.5">
              <X className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
              <span className="text-xs text-slate-500 leading-relaxed">{courseTemplate.forNo}</span>
            </div>
          </div>
        </section>

        {/* Program Structure (Curriculum) */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 font-heading">
              <BookOpen className="h-5 w-5 text-[#4635B1]" /> Program structure
            </h2>
            <span className="text-xs text-slate-400 font-semibold bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
              10 practical lessons
            </span>
          </div>

          {/* Sub Tabs */}
          <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200/50 mb-4">
            <button
              onClick={() => setModuleFilter("all")}
              className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                moduleFilter === "all" 
                  ? "bg-white text-slate-800 shadow-sm border border-slate-200/40" 
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              All modules
            </button>
            <button
              onClick={() => setModuleFilter("core")}
              className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                moduleFilter === "core" 
                  ? "bg-white text-slate-800 shadow-sm border border-slate-200/40" 
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Core concepts
            </button>
            <button
              onClick={() => setModuleFilter("career")}
              className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                moduleFilter === "career" 
                  ? "bg-white text-slate-800 shadow-sm border border-slate-200/40" 
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Career & money
            </button>
          </div>

          {/* Modules List */}
          <div className="space-y-2">
            {filteredModules.map((mod: any, idx: number) => {
              const isOpen = openModuleIndex === idx;
              return (
                <div key={idx} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm transition-all">
                  <button
                    onClick={() => setOpenModuleIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-3.5 text-left hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-6 w-6 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {mod.num}
                      </div>
                      <span className="text-xs md:text-sm font-semibold text-slate-800 leading-tight pr-4">
                        {mod.title}
                      </span>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                  </button>

                  <div className={`grid transition-all duration-200 ease-in-out ${isOpen ? "grid-rows-[1fr] border-t border-slate-100" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden bg-slate-50/30">
                      <p className="p-3.5 text-xs md:text-sm text-slate-500 leading-relaxed">
                        {mod.hook}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Why Trust Section */}
        <section className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-5 mb-8">
          <h2 className="text-base font-bold text-[#4635B1] flex items-center gap-2 mb-2 font-heading">
            <ShieldCheck className="h-5 w-5" /> Why trust this course?
          </h2>
          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
            {courseTemplate.trust}
          </p>
        </section>

        {/* FAQs Section */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4 font-heading">
            <HelpCircle className="h-5 w-5 text-[#4635B1]" /> Frequently asked questions
          </h2>
          <div className="space-y-1">
            {courseTemplate.faqs.map((faq: any, i: number) => {
              const isOpen = openFaqIndex === i;
              return (
                <div key={i} className="border-b border-slate-100 pb-3 pt-2">
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                    className="w-full flex items-center justify-between text-left py-2 hover:text-[#4635B1] transition-colors"
                  >
                    <span className="text-xs md:text-sm font-semibold text-slate-800 pr-4">{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`grid transition-all duration-200 ease-in-out ${isOpen ? "grid-rows-[1fr] mt-1.5" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className="text-xs md:text-sm text-slate-500 leading-relaxed pb-1">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="bg-[#4635B1] text-white rounded-2xl p-6 text-center shadow-lg shadow-indigo-100">
          <h3 className="text-lg md:text-xl font-bold mb-2 font-heading">Stop guessing about your career.</h3>
          <p className="text-xs text-indigo-100/90 leading-relaxed mb-5 max-w-[480px] mx-auto">
            {courseTemplate.cta}
          </p>
          <Button
            onClick={handleEnroll}
            disabled={isEnrolling}
            className="bg-white text-[#4635B1] hover:bg-slate-50 font-bold px-6 py-5 rounded-xl text-xs md:text-sm shadow-md transition-all hover:scale-[1.02] cursor-pointer"
          >
            {isEnrolling ? (
              <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Processing...</span>
            ) : (
              courseTemplate.ctabtn
            )}
          </Button>
        </section>

      </main>
      <CoFounderVideoBubble />
    </div>
  );
}

export default function ClarityLandingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 text-[#4635B1] animate-spin" />
      </div>
    }>
      <ClarityLandingContent />
    </Suspense>
  );
}
