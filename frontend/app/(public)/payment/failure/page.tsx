"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { XCircle, RefreshCw, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

function PaymentFailureContent() {
    const searchParams = useSearchParams();
    const courseName = searchParams?.get("courseName") || "the course";
    const courseId = searchParams?.get("courseId");

    return (
        <div className="min-h-screen bg-muted flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-50/50 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[rgba(70,53,177,0.03)] rounded-full blur-[120px] -z-10" />

            <div className="max-w-md w-full relative">
                <Card className="border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] bg-white rounded-[40px] overflow-hidden text-center">
                    <CardContent className="p-10 md:p-12 pt-16">
                        <div className="h-24 w-24 bg-red-50 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-sm">
                            <XCircle className="h-12 w-12 text-red-500" />
                        </div>

                        <div className="space-y-4 mb-10">
                            <div className="inline-block px-4 py-1.5 rounded-full bg-red-50 text-red-500 text-[10px] font-black uppercase tracking-widest border border-red-100">
                                Payment Failed
                            </div>
                            <h1 className="text-4xl font-black text-primary tracking-tight">
                                Something went <span className="text-red-500">wrong</span>
                            </h1>
                            <p className="text-lg text-gray-500 font-medium leading-relaxed">
                                We couldn&apos;t process your payment for{" "}
                                <span className="font-bold text-primary">{courseName}</span>.
                                No amount has been charged from your account.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {courseId && (
                                <Link href={`/courses/${courseId}`} className="block w-full">
                                    <Button className="w-full h-16 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] gap-3">
                                        <RefreshCw className="h-5 w-5" /> Try Again
                                    </Button>
                                </Link>
                            )}
                            <Link href="/courses" className="block w-full">
                                <Button variant="outline" className="w-full h-14 rounded-2xl font-bold border-gray-200 text-primary gap-2">
                                    <ArrowLeft className="h-4 w-4" /> Back to Courses
                                </Button>
                            </Link>
                            <Link href="/dashboard" className="block w-full">
                                <Button variant="ghost" className="w-full h-12 rounded-2xl text-gray-400 font-bold hover:bg-gray-50 hover:text-primary transition-all">
                                    Go to Dashboard
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                    <div className="bg-gray-50/50 p-6 border-t border-gray-100">
                        <p className="text-xs text-gray-400 font-medium text-center">
                            If money was deducted, it will be refunded within 5–7 business days.{" "}
                            <Link href="/contact" className="text-primary underline underline-offset-2">Contact support</Link>
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
}

export default function PaymentFailurePage() {
    return (
        <Suspense>
            <PaymentFailureContent />
        </Suspense>
    );
}
