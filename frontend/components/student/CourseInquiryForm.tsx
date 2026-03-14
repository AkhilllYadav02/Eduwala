"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { studentService } from "@/services/student.service";
import { toast } from "sonner";
import { Loader2, MessageSquare } from "lucide-react";

interface CourseInquiryFormProps {
    courseId: string;
}

export function CourseInquiryForm({ courseId }: CourseInquiryFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) return;

        setIsLoading(true);
        try {
            await studentService.submitInquiry(courseId, { message });
            toast.success("Your inquiry has been submitted! Our team will get back to you.");
            setSubmitted(true);
        } catch (error) {
            console.error("Failed to submit inquiry", error);
            toast.error("Failed to submit inquiry. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    if (submitted) {
        return (
            <Card className="border-none shadow-sm bg-accent/5 rounded-[32px] overflow-hidden p-8 text-center">
                <div className="h-16 w-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageSquare className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-xl font-black text-primary mb-2">Thank You!</h3>
                <p className="text-sm text-gray-400 font-medium">Your inquiry has been sent to our experts. We will contact you soon.</p>
            </Card>
        );
    }

    return (
        <Card className="border-none shadow-sm bg-white rounded-[32px] overflow-hidden">
            <CardHeader className="p-8 pb-4">
                <div className="flex items-center gap-2 mb-2">
                    <div className="h-1 bg-accent w-6 rounded-full" />
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">Support Protocol</span>
                </div>
                <CardTitle className="text-2xl font-black text-primary">Need Specific Help?</CardTitle>
                <CardDescription className="font-medium text-gray-400">
                    Submit your questions or request personalized guidance for this course.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-4">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="message" className="text-xs font-black uppercase tracking-widest text-primary/40">Your Inquiry</Label>
                        <Textarea
                            id="message"
                            placeholder="Describe what you need help with... (e.g., Specific topics, admission guidance, etc.)"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            required
                            className="min-h-[120px] border-gray-100 focus:ring-accent rounded-2xl p-4 text-sm font-medium"
                        />
                    </div>
                    <Button
                        type="submit"
                        disabled={isLoading || !message.trim()}
                        className="w-full h-12 bg-primary hover:bg-accent text-white font-black rounded-xl shadow-lg shadow-blue-900/10 transition-all flex items-center gap-2"
                    >
                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                            <>
                                <MessageSquare className="h-4 w-4" />
                                Submit Inquiry
                            </>
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
