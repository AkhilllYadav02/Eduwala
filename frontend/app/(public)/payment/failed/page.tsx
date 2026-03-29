import { Button } from "@/components/ui/button";
import { XCircle, RefreshCw, MessageSquare } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentFailedPage() {
    return (
        <div className="min-h-screen bg-muted flex items-center justify-center p-4 relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-50/50 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[rgba(70,53,177,0.05)] rounded-full blur-[120px] -z-10" />

            <div className="max-w-md w-full relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-red-500/5 blur-3xl rounded-full -z-10" />

                <Card className="border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] bg-white rounded-[40px] overflow-hidden text-center">
                    <CardContent className="p-10 md:p-12 pt-16">
                        <div className="h-24 w-24 bg-red-50 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-sm group">
                            <XCircle className="h-12 w-12 text-red-500 group-hover:scale-110 transition-transform duration-500" />
                        </div>

                        <div className="space-y-4 mb-10">
                            <div className="inline-block px-4 py-1.5 rounded-full bg-red-50 text-red-600 text-[10px] font-black uppercase tracking-widest border border-red-100">
                                Transaction Failed
                            </div>
                            <h1 className="text-4xl font-black text-primary tracking-tight">Payment <span className="text-red-500">Declined</span></h1>
                            <p className="text-lg text-gray-500 font-medium leading-relaxed">
                                We encountered a neural disconnect with your banking gateway. No funds have been deducted.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <Link href="/courses" className="block w-full">
                                <Button className="w-full h-16 rounded-2xl bg-primary hover:bg-red-500 text-white font-black text-xl shadow-xl shadow-blue-900/10 transition-all hover:scale-[1.02] active:scale-[0.98] gap-3">
                                    <RefreshCw className="h-5 w-5" /> Retry Transaction
                                </Button>
                            </Link>
                            <Link href="/help" className="block w-full">
                                <Button variant="ghost" className="w-full h-14 rounded-2xl text-gray-400 font-bold hover:bg-gray-50 hover:text-primary transition-all gap-2">
                                    <MessageSquare className="h-4 w-4" /> Contact Support Team
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
