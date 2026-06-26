"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight, BookOpen } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { trackEvent } from "@/lib/clarity";

function PaymentSuccessContent() {
    const searchParams = useSearchParams();
    const courseName = searchParams?.get("courseName") || "your course";
    const courseId = searchParams?.get("courseId");

    useEffect(() => {
        trackEvent("payment_success");
    }, []);

    return (
        <div className="min-h-screen bg-muted flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--color-ed-green-light)]/50 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[rgba(70,53,177,0.05)] rounded-full blur-[120px] -z-10" />

            <div className="max-w-md w-full relative">
                <Card className="border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] bg-white rounded-[40px] overflow-hidden text-center">
                    <CardContent className="p-10 md:p-12 pt-16">
                        <div className="h-24 w-24 bg-[var(--color-ed-green-light)] rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-sm">
                            <CheckCircle2 className="h-12 w-12 text-[var(--color-ed-green-growth)]" />
                        </div>

                        <div className="space-y-4 mb-10">
                            <div className="inline-block px-4 py-1.5 rounded-full bg-[var(--color-ed-green-light)] text-[var(--color-ed-green-growth)] text-[10px] font-black uppercase tracking-widest border border-[var(--color-ed-green-growth)]/20">
                                Enrollment Confirmed
                            </div>
                            <h1 className="text-4xl font-black text-primary tracking-tight">
                                Payment <span className="text-[var(--color-ed-green-growth)]">Successful!</span>
                            </h1>
                            <p className="text-lg text-gray-500 font-medium leading-relaxed">
                                You&apos;re now enrolled in{" "}
                                <span className="font-bold text-primary">{courseName}</span>.
                                Start your learning journey right away!
                            </p>
                        </div>

                        <div className="space-y-4">
                            <Link href="/my-learning" className="block w-full">
                                <Button className="w-full h-16 rounded-2xl bg-[var(--color-ed-green-growth)] hover:bg-[var(--color-ed-green-hover)] text-white font-black text-xl shadow-xl shadow-[var(--color-ed-green-growth)]/20 transition-all hover:scale-[1.02] active:scale-[0.98] gap-3">
                                    <BookOpen className="h-5 w-5" /> Go to My Learning
                                </Button>
                            </Link>
                            {courseId && (
                                <Link href={`/my-learning/${courseId}`} className="block w-full">
                                    <Button className="w-full h-14 rounded-2xl bg-primary/10 text-primary font-bold hover:bg-primary/15 transition-all gap-2">
                                        Start Course Now <ArrowRight className="h-4 w-4" />
                                    </Button>
                                </Link>
                            )}
                            <Link href="/courses" className="block w-full">
                                <Button variant="ghost" className="w-full h-12 rounded-2xl text-gray-400 font-bold hover:bg-gray-50 hover:text-primary transition-all">
                                    Explore More Courses
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                    <div className="bg-gray-50/50 p-6 border-t border-gray-100">
                        <p className="text-xs text-gray-400 font-medium text-center">
                            Payment recorded successfully. Contact support if you face any issues.
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
}

export default function PaymentSuccessPage() {
    return (
        <Suspense>
            <PaymentSuccessContent />
        </Suspense>
    );
}
