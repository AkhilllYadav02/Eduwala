"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BrainCircuit, ChevronRight, UserCircle } from "lucide-react";
import { userService } from "@/services/user.service";
import { toast } from "sonner";

export default function MockTestSetupPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [isLoading, setIsLoading] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        currentClass: "",
        targetExam: "",
        preferredLanguage: "English",
        medium: "English",
    });

    // Redirect unauthenticated users to login
    if (status === "unauthenticated") {
        router.push("/login");
        return null;
    }

    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.currentClass || !formData.targetExam) {
            toast.error("Please fill in all required fields");
            return;
        }

        setIsLoading(true);
        try {
            const userId = (session?.user as any)?.id;
            if (!userId) throw new Error("Not authenticated");
            await userService.updateProfile(userId, formData);
            toast.success("Profile updated! Starting diagnostic test...");
            router.push("/mock-test/start");
        } catch (error) {
            console.error("Setup error:", error);
            // Proceed anyway for demo
            router.push("/mock-test/start");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-muted relative flex items-center justify-center py-20 px-4 md:px-6 overflow-hidden">
            {/* Background Accents */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[rgba(0,208,132,0.05)] rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-50/30 rounded-full blur-[120px] -z-10" />

            <Card className="max-w-xl w-full border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] rounded-[40px] overflow-hidden bg-white animate-fade-in-up">
                <div className="bg-primary p-10 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10 rotate-12">
                        <BrainCircuit className="h-32 w-32" />
                    </div>
                    <div className="relative z-10 space-y-4">
                        <div className="inline-block px-3 py-1 rounded-full bg-[rgba(0,208,132,0.2)] border border-[rgba(0,208,132,0.2)] text-accent text-[10px] font-black uppercase tracking-widest">
                            Step 1: Configuration
                        </div>
                        <CardTitle className="text-3xl font-black tracking-tight">Personalize Your <span className="text-accent">Test</span></CardTitle>
                        <CardDescription className="text-gray-300 text-base font-medium leading-relaxed">
                            Tell us about your academic goals. Our AI will tailor the diagnostic specifically for your trajectory.
                        </CardDescription>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <CardHeader className="pt-10 px-10">
                        <div className="flex items-center gap-4 text-primary">
                            <div className="h-10 w-10 rounded-xl bg-[rgba(0,208,132,0.1)] flex items-center justify-center">
                                <UserCircle className="h-6 w-6 text-accent" />
                            </div>
                            <h3 className="font-black text-xl text-primary tracking-tight">Academic Profile</h3>
                        </div>
                    </CardHeader>

                    <CardContent className="px-10 space-y-8 pb-10">
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label htmlFor="currentClass" className="text-xs font-black text-primary uppercase tracking-widest ml-1">Current Class/Level</Label>
                                <Select onValueChange={(v) => handleSelectChange("currentClass", v)} required>
                                    <SelectTrigger className="rounded-[20px] h-14 border-gray-100 bg-gray-50/50 hover:bg-white transition-all text-sm font-medium px-6 focus:ring-accent/20">
                                        <SelectValue placeholder="Select Class" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-gray-100 shadow-xl">
                                        <SelectItem value="Class 9">Class 9</SelectItem>
                                        <SelectItem value="Class 10">Class 10</SelectItem>
                                        <SelectItem value="Class 11">Class 11</SelectItem>
                                        <SelectItem value="Class 12">Class 12</SelectItem>
                                        <SelectItem value="Graduate">Graduate</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-3">
                                <Label htmlFor="targetExam" className="text-xs font-black text-primary uppercase tracking-widest ml-1">Target Exam</Label>
                                <Select onValueChange={(v) => handleSelectChange("targetExam", v)} required>
                                    <SelectTrigger className="rounded-[20px] h-14 border-gray-100 bg-gray-50/50 hover:bg-white transition-all text-sm font-medium px-6 focus:ring-accent/20">
                                        <SelectValue placeholder="Select Exam" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-gray-100 shadow-xl">
                                        <SelectItem value="JEE (Engineering)">JEE (Engineering)</SelectItem>
                                        <SelectItem value="NEET (Medical)">NEET (Medical)</SelectItem>
                                        <SelectItem value="UPSC (Civil Services)">UPSC (Civil Services)</SelectItem>
                                        <SelectItem value="SSC/Banking">SSC/Banking</SelectItem>
                                        <SelectItem value="CLAT (Law)">CLAT (Law)</SelectItem>
                                        <SelectItem value="Other Competitions">Other Competitions</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label htmlFor="preferredLanguage" className="text-xs font-black text-primary uppercase tracking-widest ml-1">Preferred Language</Label>
                                <Select defaultValue="English" onValueChange={(v) => handleSelectChange("preferredLanguage", v)}>
                                    <SelectTrigger className="rounded-[20px] h-14 border-gray-100 bg-gray-50/50 hover:bg-white transition-all text-sm font-medium px-6 focus:ring-accent/20">
                                        <SelectValue placeholder="Language" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-gray-100 shadow-xl">
                                        <SelectItem value="English">English</SelectItem>
                                        <SelectItem value="Hindi">Hindi</SelectItem>
                                        <SelectItem value="English + Hindi">Hinglish</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-3">
                                <Label htmlFor="medium" className="text-xs font-black text-primary uppercase tracking-widest ml-1">School Medium</Label>
                                <Select defaultValue="English" onValueChange={(v) => handleSelectChange("medium", v)}>
                                    <SelectTrigger className="rounded-[20px] h-14 border-gray-100 bg-gray-50/50 hover:bg-white transition-all text-sm font-medium px-6 focus:ring-accent/20">
                                        <SelectValue placeholder="Medium" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-gray-100 shadow-xl">
                                        <SelectItem value="English">English</SelectItem>
                                        <SelectItem value="Hindi">Hindi</SelectItem>
                                        <SelectItem value="Regional Language">Regional Language</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="p-6 bg-[rgba(0,208,132,0.05)] rounded-3xl border border-[rgba(0,208,132,0.1)] flex gap-4">
                            <div className="h-6 w-6 rounded-full bg-accent flex items-center justify-center shrink-0 mt-0.5">
                                <span className="text-white text-[10px] font-black">!</span>
                            </div>
                            <p className="text-sm font-bold text-gray-600 leading-relaxed">
                                AI Tip: Accuracy here helps generate questions that truly match your level, leading to a more precise career recommendation.
                            </p>
                        </div>
                    </CardContent>

                    <CardFooter className="p-10 bg-gray-50/30 border-t border-gray-50 flex flex-col gap-4">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-primary hover:bg-accent text-white h-16 rounded-[24px] font-black text-base shadow-xl shadow-blue-900/10 transition-all hover:scale-[1.02] active:scale-[0.98] group"
                        >
                            {isLoading ? "Saving Profile..." : "Let's Begin"}
                            <ChevronRight className="ml-2 h-6 w-6 group-hover:translate-x-2 transition-transform duration-300" />
                        </Button>
                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest text-center">
                            Secure Data Transmission Active
                        </p>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
