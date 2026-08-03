import sys
import re

def update_page():
    with open('d:/eduwala-full/Eduwala/frontend/app/clarity/page.tsx', 'r', encoding='utf-8') as f:
        content = f.read()

    parts = content.split('function ClarityLandingContent() {')
    if len(parts) < 2:
        return

    new_imports = 'import { useGsapFadeUp, useGsapStagger } from "@/hooks/useGsapAnimation";\n'
    new_content = parts[0]
    
    if "useGsapFadeUp" not in new_content:
        new_content = new_content.replace(
            'import { CoFounderVideoBubble } from "@/components/marketing/CoFounderVideoBubble";',
            'import { CoFounderVideoBubble } from "@/components/marketing/CoFounderVideoBubble";\n' + new_imports
        )

    component_code = """function ClarityLandingContent() {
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
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased selection:bg-[#4635B1] selection:text-white pb-32">

      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 transition-transform hover:scale-105">
            <Image src="/logo.png" alt="EduWala Logo" width={130} height={130} className="rounded-md object-contain" />
          </Link>
          <div className="flex items-center gap-2 text-xs text-slate-700 font-bold bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
            <ShieldCheck className="h-4 w-4 text-[#4635B1]" />
            <span>Secure Checkout · ₹{currentPrice}</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-slate-950 text-white overflow-hidden py-16 md:py-24 border-b border-slate-900">
        <div ref={heroRef} className="max-w-6xl mx-auto px-4 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col">
            <div className="flex gap-2 mb-6 flex-wrap">
              <span className="bg-slate-800 text-slate-300 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest border border-slate-700">
                {courseTemplate.badge1}
              </span>
              <span className="bg-slate-800 text-slate-300 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest border border-slate-700">
                {courseTemplate.badge2}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 leading-[1.15]">
              {courseTemplate.title}
            </h1>
            <p className="text-base md:text-lg text-slate-400 leading-relaxed max-w-xl mb-8">
              {courseTemplate.desc}
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-400 mb-8">
              <span className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800"><Users className="h-4 w-4 text-slate-500" /> Expert Led</span>
              <span className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800"><Clock className="h-4 w-4 text-slate-500" /> 50 Mins</span>
              <span className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800"><Check className="h-4 w-4 text-slate-500" /> Verified</span>
            </div>
            <Button onClick={handleEnroll} disabled={isEnrolling} className="w-full md:w-auto bg-white text-slate-900 hover:bg-slate-100 font-bold py-7 px-10 rounded-xl transition-all flex items-center justify-center gap-3 text-lg">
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
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 bg-slate-900">
                <Video className="h-10 w-10 mb-2 opacity-30" />
                <p className="text-sm font-semibold">Preview Loading...</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Path Selector */}
      <section ref={selectorRef} className="max-w-4xl mx-auto px-4 -mt-8 relative z-20">
        <div className="bg-white rounded-xl shadow-xl shadow-slate-200/50 border border-slate-200 flex flex-col md:flex-row p-1.5 gap-1.5">
          <button onClick={() => { setActiveCourseKey("ai"); setOpenModuleIndex(null); }} className={`flex-1 py-3.5 px-4 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeCourseKey === "ai" ? "bg-slate-900 text-white shadow-sm" : "bg-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
            MS in AI / ML
          </button>
          <button onClick={() => { setActiveCourseKey("mba"); setOpenModuleIndex(null); }} className={`flex-1 py-3.5 px-4 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeCourseKey === "mba" ? "bg-slate-900 text-white shadow-sm" : "bg-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
            MBA Clarity
          </button>
          <button onClick={() => { setActiveCourseKey("fs"); setOpenModuleIndex(null); }} className={`flex-1 py-3.5 px-4 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeCourseKey === "fs" ? "bg-slate-900 text-white shadow-sm" : "bg-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
            Full Stack
          </button>
        </div>
      </section>

      {/* Content */}
      <main ref={contentRef} className="max-w-5xl mx-auto px-4 py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* What You'll Learn */}
          <section className="lg:col-span-7 bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6 flex items-center gap-2"><ListTodo className="h-6 w-6 text-slate-400" /> What you will learn</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {courseTemplate.learn.map((item: string, i: number) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-1 h-5 w-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200">
                    <Check className="h-3 w-3 text-slate-700" />
                  </div>
                  <span className="text-sm text-slate-600 leading-relaxed font-medium">{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Who It's For */}
          <section className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-200 shadow-sm flex-1">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2"><Check className="h-5 w-5 text-slate-500" /> Perfect for you if...</h3>
              <ul className="space-y-3">
                {courseTemplate.forYes.map((item: string, i: number) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="h-1.5 w-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                    <span className="text-sm text-slate-700 font-medium leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2"><X className="h-5 w-5 text-slate-500" /> Not for you if...</h3>
              <p className="text-sm text-slate-600 font-medium leading-relaxed pl-7">{courseTemplate.forNo}</p>
            </div>
          </section>
        </div>

        {/* Curriculum Section */}
        <section className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Program Curriculum</h2>
            <p className="text-slate-500 font-medium">10 modules designed for instant clarity.</p>
          </div>
          <div className="flex p-1 bg-slate-100 rounded-xl mb-8 max-w-lg mx-auto border border-slate-200">
            <button onClick={() => setModuleFilter("all")} className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${moduleFilter === "all" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-700"}`}>All</button>
            <button onClick={() => setModuleFilter("core")} className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${moduleFilter === "core" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-700"}`}>Core</button>
            <button onClick={() => setModuleFilter("career")} className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${moduleFilter === "career" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-700"}`}>Career</button>
          </div>
          <div className="space-y-3">
            {filteredModules.map((mod: any, idx: number) => {
              const isOpen = openModuleIndex === idx;
              return (
                <div key={idx} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm transition-all hover:border-slate-300">
                  <button onClick={() => setOpenModuleIndex(isOpen ? null : idx)} className="w-full flex items-center justify-between p-5 text-left bg-slate-50/50 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 border ${isOpen ? 'bg-[#4635B1] text-white border-[#4635B1]' : 'bg-white text-slate-600 border-slate-200'}`}>
                        {mod.num}
                      </div>
                      <span className="text-sm md:text-base font-bold text-slate-800 pr-4">{mod.title}</span>
                    </div>
                    <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180 text-slate-800" : ""}`} />
                  </button>
                  <div className={`grid transition-all duration-200 ease-in-out ${isOpen ? "grid-rows-[1fr] border-t border-slate-200 bg-white" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className="p-5 pl-17 text-sm text-slate-600 leading-relaxed font-medium">{mod.hook}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Why Trust Section */}
        <section className="max-w-4xl mx-auto bg-slate-50 border border-slate-200 rounded-2xl p-8 md:p-10 shadow-sm">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="h-14 w-14 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-7 w-7 text-slate-600" />
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-xl font-bold text-slate-900 mb-2">Why trust this course?</h2>
              <p className="text-slate-600 leading-relaxed text-sm md:text-base">{courseTemplate.trust}</p>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="max-w-3xl mx-auto mb-20">
          <h2 className="text-2xl font-extrabold text-slate-900 flex items-center justify-center gap-2 mb-8"><HelpCircle className="h-5 w-5 text-slate-400" /> FAQ</h2>
          <div className="space-y-3">
            {courseTemplate.faqs.map((faq: any, i: number) => {
              const isOpen = openFaqIndex === i;
              return (
                <div key={i} className="bg-white border border-slate-200 rounded-xl shadow-sm">
                  <button onClick={() => setOpenFaqIndex(isOpen ? null : i)} className="w-full flex items-center justify-between text-left p-4 hover:bg-slate-50 transition-colors rounded-xl">
                    <span className="text-sm font-bold text-slate-800 pr-4">{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`grid transition-all duration-200 ease-in-out ${isOpen ? "grid-rows-[1fr] border-t border-slate-100" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden bg-slate-50/50 rounded-b-xl">
                      <p className="text-sm text-slate-600 leading-relaxed p-4">{faq.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-xl border-t border-slate-200 p-4 z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="hidden sm:block">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{courseTemplate.badge1}</p>
            <p className="text-sm font-extrabold text-slate-900 truncate max-w-xs">{courseTemplate.title}</p>
          </div>
          <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
            <div className="text-right hidden sm:block">
              <p className="text-2xl font-black text-slate-900">₹{currentPrice}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">One-time payment</p>
            </div>
            <Button onClick={handleEnroll} disabled={isEnrolling} className="w-full sm:w-auto bg-[#4635B1] hover:bg-[#3b2d96] text-white font-bold py-6 px-10 rounded-xl shadow-md text-sm transition-transform hover:scale-105">
              {isEnrolling ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Processing...</> : <>{courseTemplate.ctabtn.split("—")[0]} <ArrowRight className="h-4 w-4 ml-2"/></>}
            </Button>
          </div>
        </div>
      </div>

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
"""

    with open('d:/eduwala-full/Eduwala/frontend/app/clarity/page.tsx', 'w', encoding='utf-8') as f:
        f.write(new_content + component_code)

update_page()
