"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { 
    Wallet, 
    Zap, 
    Check, 
    ShieldCheck, 
    Sparkles, 
    Trophy,
    ArrowRight,
    Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { studentService } from "@/services/student.service";
import paymentService from "@/services/payment.service";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import Script from "next/script";

const commonFeatures = [
    "Instant Credit Activation",
    "Advanced AI Analysis Access",
    "Premium Support",
    "Detailed Performance Reports"
];

const rechargePlans = [
    {
        id: "starter",
        name: "Starter Pack",
        price: 399,
        credits: 400,
        description: "Standard recharge for essential AI mock tests.",
        features: commonFeatures,
        color: "from-primary to-blue-600",
        lightColor: "bg-primary/5",
        icon: Zap
    },
    {
        id: "value",
        name: "Value Pack",
        price: 599,
        credits: 750,
        description: "Standard recharge for essential AI mock tests.",
        features: commonFeatures,
        color: "from-primary to-blue-600",
        lightColor: "bg-primary/5",
        icon: Zap,
        popular: true
    },
    {
        id: "pro",
        name: "Pro Pack",
        price: 799,
        credits: 1200,
        description: "Standard recharge for essential AI mock tests.",
        features: commonFeatures,
        color: "from-primary to-blue-600",
        lightColor: "bg-primary/5",
        icon: Zap
    }
];

export default function CreditsPage() {
    const { data: session } = useSession();
    const [currentCredits, setCurrentCredits] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState<string | null>(null);

    const fetchCredits = async () => {
        if (!session?.user?.id) return;
        try {
            const stats = await studentService.getStats(session.user.id);
            setCurrentCredits(stats.certificationCredits);
        } catch (error) {
            console.error("Failed to fetch credits", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCredits();
    }, [session?.user?.id]);

    const handleRecharge = async (plan: typeof rechargePlans[0]) => {
        if (!session?.user?.id) {
            toast.error("Please login to recharge");
            return;
        }

        setIsProcessing(plan.id);
        try {
            const orderData = await paymentService.createOrder(plan.price);
            
            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: "EduWala",
                description: `Recharge ${plan.credits} Credits`,
                order_id: orderData.orderId,
                handler: async function (response: any) {
                    try {
                        await paymentService.verifyPayment({
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature,
                        });
                        toast.success(`Successfully recharged ${plan.credits} credits!`);
                        fetchCredits();
                        // Notify other components (like Header) to update balance
                        window.dispatchEvent(new Event("creditsUpdated"));
                    } catch (error) {
                        console.error("Payment verification failed", error);
                        toast.error("Payment verification failed. Please contact support.");
                    }
                },
                prefill: {
                    name: session.user.name,
                    email: session.user.email,
                },
                theme: {
                    color: "#4635B1",
                },
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.open();
        } catch (error: any) {
            console.error("Failed to initiate recharge", error);
            toast.error(error.response?.data?.message || "Failed to start payment process");
        } finally {
            setIsProcessing(null);
        }
    };

    return (
        <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="space-y-8"
        >
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />

            {/* Header Section */}
            <motion.div variants={fadeInUp} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">Credit Wallet</h1>
                    <p className="text-gray-500 font-medium text-sm mt-1">Recharge your wallet to unlock premium AI analysis and mock tests.</p>
                </div>
                
                <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100 relative z-10">
                    <div className="h-12 w-12 rounded-xl bg-amber-100 flex items-center justify-center">
                        <Wallet className="h-6 w-6 text-amber-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Available Credits</p>
                        <h2 className="text-2xl font-black text-gray-900 leading-none">
                            {isLoading ? "..." : currentCredits}
                        </h2>
                    </div>
                </div>

                {/* Abstract background shape */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
            </motion.div>

            {/* Pricing Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
                {rechargePlans.map((plan) => (
                    <motion.div key={plan.id} variants={fadeInUp}>
                        <Card className={`relative overflow-hidden border transition-all duration-300 group rounded-2xl ${
                            plan.popular ? "border-primary shadow-lg ring-1 ring-primary/20" : "border-gray-100 shadow-sm hover:border-primary/30"
                        }`}>
                            <CardHeader className="p-4 pb-2">
                                <div className="flex items-center justify-between mb-2">
                                    <div className={`w-8 h-8 rounded-lg ${plan.lightColor} flex items-center justify-center`}>
                                        <plan.icon className="h-4 w-4 text-primary" />
                                    </div>
                                    {plan.popular && (
                                        <span className="bg-primary/10 text-primary text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                                            Popular
                                        </span>
                                    )}
                                </div>
                                <CardTitle className="text-base font-black text-gray-900">{plan.name}</CardTitle>
                            </CardHeader>

                            <CardContent className="p-4 pt-0">
                                <div className="mt-2 mb-4">
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-3xl font-black text-primary tracking-tighter">₹{plan.price}</span>
                                        <span className="text-gray-400 font-bold text-[10px] uppercase">one-time</span>
                                    </div>
                                    <div className="mt-1.5 flex items-center gap-1.5 text-gray-600 font-bold text-xs">
                                        <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                                        {plan.credits} Credits
                                    </div>
                                </div>

                                <div className="space-y-1.5 mb-4">
                                    {plan.features.slice(0, 3).map((feature, i) => (
                                        <div key={i} className="flex items-center gap-2 text-[10px] font-semibold text-gray-500">
                                            <Check className="h-2.5 w-2.5 text-emerald-500 shrink-0" />
                                            <span className="truncate">{feature}</span>
                                        </div>
                                    ))}
                                </div>

                                <Button 
                                    onClick={() => handleRecharge(plan)}
                                    disabled={isProcessing !== null}
                                    size="sm"
                                    className={`w-full h-9 rounded-lg font-black text-[10px] transition-all duration-300 ${
                                        plan.popular 
                                        ? "bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/10" 
                                        : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                                    }`}
                                >
                                    {isProcessing === plan.id ? (
                                        <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                        "Recharge Now"
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Trust Badges */}
            <motion.div variants={fadeInUp} className="flex flex-wrap items-center justify-center gap-8 py-8 px-6 bg-gray-50 rounded-3xl border border-gray-100 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-400">
                    <ShieldCheck className="h-5 w-5" /> Secure SSL Encryption
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-gray-400">
                    <CreditCard className="h-5 w-5" /> Multiple Payment Options
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-gray-400">
                    <Sparkles className="h-5 w-5" /> Instant Credit Activation
                </div>
            </motion.div>
        </motion.div>
    );
}

// Simple CreditCard icon for the badge since I missed it in imports
function CreditCard({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <rect width="20" height="14" x="2" y="5" rx="2" />
            <line x1="2" x2="22" y1="10" y2="10" />
        </svg>
    )
}
