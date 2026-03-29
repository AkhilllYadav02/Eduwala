"use client";

import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Wallet, AlertCircle, ArrowRight, Zap } from "lucide-react";
import { useRouter } from "next/navigation";

interface RechargeBalanceModalProps {
    isOpen: boolean;
    onClose: () => void;
    requiredCredits?: number;
    currentCredits?: number;
}

export function RechargeBalanceModal({ 
    isOpen, 
    onClose, 
    requiredCredits = 7, 
    currentCredits = 0 
}: RechargeBalanceModalProps) {
    const router = useRouter();

    const handleRecharge = () => {
        onClose();
        router.push("/credits");
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] rounded-[32px] border-none shadow-2xl p-0 overflow-hidden">
                <div className="bg-gradient-to-br from-primary to-purple-800 p-8 text-white relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
                    <div className="h-16 w-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 shadow-xl border border-white/30">
                        <Wallet className="h-8 w-8 text-white" />
                    </div>
                    <DialogTitle className="text-2xl font-black tracking-tight mb-2">Balance Too Low</DialogTitle>
                    <DialogDescription className="text-white/80 font-medium">
                        You need more credits to start this AI assessment.
                    </DialogDescription>
                </div>
                
                <div className="p-8 space-y-6 bg-white">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-amber-100">
                                <Zap className="h-4 w-4 text-amber-600 fill-amber-600" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Cost Per Test</p>
                                <p className="text-sm font-black text-gray-900">{requiredCredits} Credits</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Your Balance</p>
                            <p className="text-sm font-black text-red-500">{currentCredits} Credits</p>
                        </div>
                    </div>

                    <div className="flex gap-3 items-start text-xs text-gray-500 font-medium leading-relaxed">
                        <AlertCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <p>Our AI analyzes your responses in real-time to provide high-accuracy career diagnostics. This requires a small credit fee.</p>
                    </div>

                    <DialogFooter className="sm:justify-start gap-3 pt-2">
                        <Button 
                            onClick={handleRecharge}
                            className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-black text-sm shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] flex items-center gap-2"
                        >
                            Recharge Now <ArrowRight className="h-4 w-4" />
                        </Button>
                        <Button 
                            variant="ghost" 
                            onClick={onClose}
                            className="w-full h-12 rounded-xl text-gray-400 font-bold text-xs hover:bg-gray-50"
                        >
                            Maybe Later
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
