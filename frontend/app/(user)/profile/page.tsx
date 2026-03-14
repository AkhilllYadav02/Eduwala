"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { MapPin, Briefcase, GraduationCap, Save, Shield, Loader2, Camera } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState, useRef } from "react";
import { userService, UserProfileUpdate } from "@/services/user.service";
import { toast } from "sonner";
import { testimonialService, type TestimonialRecord } from "@/services/testimonial.service";

export default function ProfilePage() {
    const { data: session, status, update } = useSession();
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [testimonial, setTestimonial] = useState({ quote: "", rating: 5 });
    const [testimonialLoading, setTestimonialLoading] = useState(false);
    const [testimonialSubmitting, setTestimonialSubmitting] = useState(false);
    const [myTestimonials, setMyTestimonials] = useState<TestimonialRecord[]>([]);
    const [formData, setFormData] = useState<UserProfileUpdate>({
        currentClass: "",
        careerGoal: "",
        budgetRange: "",
        targetLocation: "",
        medium: "",
        preferredLanguage: "",
        targetExam: ""
    });

    useEffect(() => {
        if (status === "authenticated" && session?.user?.id) {
            const userId = session.user.id;
            const fetchProfile = async () => {
                try {
                    const data = await userService.getProfile(userId);
                    setFormData({
                        currentClass: data.currentClass || "",
                        careerGoal: data.careerGoal || "",
                        budgetRange: data.budgetRange || "",
                        targetLocation: data.targetLocation || "",
                        medium: data.medium || "",
                        preferredLanguage: data.preferredLanguage || "",
                        targetExam: data.targetExam || ""
                    });
                } catch (error) {
                    console.error("Failed to load profile", error);
                    toast.error("Failed to load profile data");
                } finally {
                    setIsLoading(false);
                }
            };
            fetchProfile();
        } else if (status === "unauthenticated") {
            setIsLoading(false);
        }
    }, [status, session]);

    useEffect(() => {
        if (status !== "authenticated") {
            return;
        }

        const loadTestimonials = async () => {
            try {
                setTestimonialLoading(true);
                const records = await testimonialService.getMine();
                setMyTestimonials(records);
            } catch (error) {
                console.error("Failed to load testimonials", error);
                toast.error("Failed to load testimonial requests");
            } finally {
                setTestimonialLoading(false);
            }
        };

        void loadTestimonials();
    }, [status]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSave = async () => {
        if (!session?.user?.id) return;
        setIsSaving(true);
        try {
            await userService.updateProfile(session.user.id, formData);
            toast.success("Profile updated successfully");
        } catch (error) {
            console.error("Failed to update profile", error);
            toast.error("Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSubmitTestimonial = async () => {
        const quote = testimonial.quote.trim();
        if (quote.length < 10) {
            toast.error("Please write at least 10 characters");
            return;
        }

        try {
            setTestimonialSubmitting(true);
            await testimonialService.submit({
                quote,
                rating: testimonial.rating
            });
            toast.success("Testimonial submitted for admin review");
            setTestimonial({ quote: "", rating: 5 });
            const records = await testimonialService.getMine();
            setMyTestimonials(records);
        } catch (error) {
            console.error("Failed to submit testimonial", error);
            toast.error("Could not submit testimonial");
        } finally {
            setTestimonialSubmitting(false);
        }
    };

    const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("image", file); // The backend expects 'image'

        try {
            setIsUploading(true);
            const data = await userService.uploadAvatar(formData);

            // Backend returns a relative /uploads/... URL, prepend the backend API domain
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
            const fullUrl = `${API_URL}${data.url}`;

            // Update local DB via backend so it persists
            if (session?.user?.id) {
                await userService.updateProfile(session.user.id, { image: fullUrl });
            }

            // Sync with NextAuth JWT
            await update({ image: fullUrl });

            toast.success("Avatar updated successfully");
        } catch (error) {
            console.error("Failed to upload avatar", error);
            toast.error("Failed to upload avatar");
        } finally {
            setIsUploading(false);
        }
    };

    const statusBadge = (status: string) => {
        if (status === "APPROVED") return <Badge className="bg-green-600 hover:bg-green-600">Approved</Badge>;
        if (status === "REJECTED") return <Badge variant="destructive">Rejected</Badge>;
        return <Badge variant="secondary">Pending Review</Badge>;
    };

    if (status === "loading" || isLoading) {
        return (
            <div className="space-y-6 animate-pulse p-4">
                <Skeleton className="h-10 w-1/3" />
                <div className="grid gap-6 lg:grid-cols-12">
                    <Skeleton className="lg:col-span-4 h-[250px]" />
                    <Skeleton className="lg:col-span-8 h-[350px]" />
                </div>
            </div>
        );
    }

    return (

        <div className="space-y-5 md:space-y-6 min-h-screen bg-[#FDFDFF] relative overflow-hidden p-4 md:p-6">
            {/* Ambient background glows */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/5 blur-[100px] -z-10" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[100px] -z-10" />

            <div className="flex flex-col gap-1 relative">
                <div className="flex items-center gap-2 mb-0.5">
                    <div className="h-1 bg-accent w-6 rounded-full" />
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Your Profile</span>
                </div>
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-primary leading-tight">
                    Student <span className="text-accent">Profile.</span>
                </h1>
                <p className="text-xs text-gray-400 font-medium max-w-xl leading-relaxed">
                    Keep your details updated to get better course, exam, and study recommendations.
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-12 relative">
                <div className="lg:col-span-4 flex flex-col gap-4">
                    <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden relative group">
                        <div className="absolute top-0 left-0 w-full h-16 bg-gradient-to-r from-primary to-accent opacity-10 group-hover:opacity-20 transition-opacity" />
                        <CardContent className="p-5 pt-10 flex flex-col items-center text-center relative z-10">
                            <div className="relative mb-3">
                                <div className="absolute inset-0 bg-accent/20 rounded-full blur-xl group-hover:scale-110 transition-transform duration-700" />
                                <Avatar className="h-20 w-20 border-4 border-white shadow-xl relative z-10">
                                    <AvatarImage src={session?.user?.image || ""} alt={session?.user?.name || ""} />
                                    <AvatarFallback className="bg-[#2D2B5A] text-white text-2xl font-black uppercase">
                                        {session?.user?.name?.[0] || "U"}
                                    </AvatarFallback>
                                </Avatar>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleAvatarUpload}
                                    className="hidden"
                                    accept="image/*"
                                />
                                <div
                                    className="absolute bottom-1 right-1 h-6 w-6 bg-accent rounded-full border-2 border-white flex items-center justify-center z-20 shadow-md cursor-pointer hover:bg-accent/90 transition-colors"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    {isUploading ? (
                                        <Loader2 className="h-3 w-3 text-white animate-spin" />
                                    ) : (
                                        <Camera className="h-3 w-3 text-white" />
                                    )}
                                </div>
                                <div className="absolute bottom-8 right-1 h-5 w-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center z-20 shadow-md">
                                    <Shield className="h-2.5 w-2.5 text-white" />
                                </div>
                            </div>
                            <h2 className="text-xl font-black text-primary tracking-tight">{session?.user?.name || "Student"}</h2>
                            <p className="text-xs text-gray-400 font-medium mt-0.5">{session?.user?.email}</p>

                            <div className="w-full h-px bg-gray-50 my-4" />

                            <div className="w-full space-y-2">
                                <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 justify-center px-3 py-2 bg-gray-50 rounded-lg">
                                    <MapPin className="h-3.5 w-3.5 text-accent" />
                                    <span>{formData.targetLocation || "Add your location"}</span>
                                </div>
                                <div className="flex items-center gap-2 text-[11px] font-black text-emerald-600 justify-center px-3 py-2 bg-emerald-50 rounded-lg border border-emerald-100/50">
                                    <Shield className="h-3.5 w-3.5" />
                                    <span className="uppercase tracking-widest text-[7px]">Verified Account</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="w-full h-10 rounded-xl bg-primary hover:bg-accent text-white font-bold text-sm shadow-xl shadow-blue-900/20 transition-all gap-2 group/save"
                    >
                        {isSaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Save className="h-4 w-4 group-hover/save:scale-105 transition-transform" />
                        )}
                        {isSaving ? "Saving..." : "Save Changes"}
                    </Button>
                </div>

                <div className="lg:col-span-8">
                    <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden">
                        <CardHeader className="p-5 md:p-6 pb-0">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="h-6 w-6 bg-primary/5 rounded-md flex items-center justify-center">
                                    <GraduationCap className="h-3.5 w-3.5 text-primary" />
                                </div>
                                <CardTitle className="text-lg font-black text-primary tracking-tight">Academic <span className="text-accent">Details</span></CardTitle>
                            </div>
                            <CardDescription className="text-xs text-gray-400 font-medium leading-relaxed">We use these details to personalize recommendations for your goals.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-5 md:p-6 space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="currentClass" className="text-[9px] font-bold text-primary uppercase tracking-wider ml-1">Current Class or Degree</Label>
                                <div className="relative">
                                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-300" />
                                    <Input
                                        id="currentClass"
                                        value={formData.currentClass}
                                        onChange={handleChange}
                                        className="pl-9 h-10 rounded-lg bg-gray-50/50 border-none text-sm font-semibold text-primary focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                                        placeholder="e.g. Class 12 / B.Tech 2nd Year"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="careerGoal" className="text-[9px] font-bold text-primary uppercase tracking-wider ml-1">Career Goal</Label>
                                <Input
                                    id="careerGoal"
                                    value={formData.careerGoal}
                                    onChange={handleChange}
                                    className="h-10 rounded-lg px-4 bg-gray-50/50 border-none text-sm font-semibold text-primary focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                                    placeholder="e.g. Software Engineer / Doctor / IAS"
                                />
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="budgetRange" className="text-[9px] font-bold text-primary uppercase tracking-wider ml-1">Monthly Budget</Label>
                                    <Input
                                        id="budgetRange"
                                        value={formData.budgetRange}
                                        onChange={handleChange}
                                        className="h-10 rounded-lg px-4 bg-gray-50/50 border-none text-sm font-semibold text-primary focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                                        placeholder="₹5,000"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="targetLocation" className="text-[9px] font-bold text-primary uppercase tracking-wider ml-1">Target Location</Label>
                                    <Input
                                        id="targetLocation"
                                        value={formData.targetLocation}
                                        onChange={handleChange}
                                        className="h-10 rounded-lg px-4 bg-gray-50/50 border-none text-sm font-semibold text-primary focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                                        placeholder="Mumbai, India"
                                    />
                                </div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="medium" className="text-[9px] font-bold text-primary uppercase tracking-wider ml-1">Learning Medium</Label>
                                    <Input
                                        id="medium"
                                        value={formData.medium}
                                        onChange={handleChange}
                                        className="h-10 rounded-lg px-4 bg-gray-50/50 border-none text-sm font-semibold text-primary focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                                        placeholder="English / Hindi"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="targetExam" className="text-[9px] font-bold text-primary uppercase tracking-wider ml-1">Target Exam</Label>
                                    <Input
                                        id="targetExam"
                                        value={formData.targetExam}
                                        onChange={handleChange}
                                        className="h-10 rounded-lg px-4 bg-gray-50/50 border-none text-sm font-semibold text-primary focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                                        placeholder="JEE / NEET / UPSC"
                                    />
                                </div>
                            </div>
                            <div className="p-4 bg-primary rounded-xl border-l-4 border-accent relative overflow-hidden group/alert">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover/alert:scale-150 transition-transform duration-1000" />
                                <div className="flex items-start gap-3 relative z-10">
                                    <div className="h-6 w-6 bg-white/10 rounded-md flex items-center justify-center shrink-0">
                                        <Shield className="h-3.5 w-3.5 text-accent" />
                                    </div>
                                    <p className="text-[10px] text-white/80 leading-relaxed font-medium">
                                        Complete your profile to get more accurate recommendations for courses, exams, and study plans.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-sm bg-white rounded-2xl overflow-hidden mt-6">
                        <CardHeader className="p-5 md:p-6 pb-0">
                            <CardTitle className="text-lg font-black text-primary tracking-tight">
                                Share Your <span className="text-accent">Testimonial</span>
                            </CardTitle>
                            <CardDescription className="text-xs text-gray-400 font-medium">
                                We review each submission before it appears on the landing page.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-5 md:p-6 space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="testimonialQuote" className="text-[10px] font-bold uppercase tracking-wider">Your feedback</Label>
                                <Textarea
                                    id="testimonialQuote"
                                    value={testimonial.quote}
                                    onChange={(event) => setTestimonial((prev) => ({ ...prev, quote: event.target.value }))}
                                    placeholder="Tell us how EduWala helped your learning journey."
                                    className="min-h-24 text-sm"
                                    maxLength={600}
                                />
                                <p className="text-[10px] text-muted-foreground">{testimonial.quote.length}/600</p>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="testimonialRating" className="text-[10px] font-bold uppercase tracking-wider">Rating (1-5)</Label>
                                <Input
                                    id="testimonialRating"
                                    type="number"
                                    min={1}
                                    max={5}
                                    value={testimonial.rating}
                                    onChange={(event) =>
                                        setTestimonial((prev) => ({
                                            ...prev,
                                            rating: Math.max(1, Math.min(5, Number(event.target.value) || 1))
                                        }))
                                    }
                                    className="h-10"
                                />
                            </div>

                            <Button
                                onClick={handleSubmitTestimonial}
                                disabled={testimonialSubmitting}
                                className="h-10 rounded-xl bg-primary hover:bg-accent text-white font-bold text-sm"
                            >
                                {testimonialSubmitting ? "Submitting..." : "Submit for Approval"}
                            </Button>

                            <div className="space-y-2 border-t pt-4">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">My Submissions</p>
                                {testimonialLoading ? (
                                    <p className="text-sm text-muted-foreground">Loading...</p>
                                ) : myTestimonials.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">No testimonials submitted yet.</p>
                                ) : (
                                    <div className="space-y-2">
                                        {myTestimonials.slice(0, 5).map((item) => (
                                            <div key={item.id} className="rounded-lg border p-3 space-y-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    {statusBadge(item.status)}
                                                    <span className="text-[11px] text-muted-foreground">
                                                        {new Date(item.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-700">{item.quote}</p>
                                                {item.adminNote ? (
                                                    <p className="text-xs text-muted-foreground">Admin note: {item.adminNote}</p>
                                                ) : null}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <p className="text-center mt-12 text-[9px] font-black text-gray-300 uppercase tracking-[0.3em]">
                EduWala Student Profile
            </p>
        </div>
    );
}