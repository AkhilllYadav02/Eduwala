"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, MapPin, Phone, CheckCircle2, AlertCircle } from "lucide-react";
import { useGsapSlideLeft, useGsapSlideRight } from "@/hooks/useGsapAnimation";
import contactService from "@/services/contact.service";
import { toast } from "sonner";

export default function ContactPage() {
    const leftRef = useGsapSlideLeft();
    const rightRef = useGsapSlideRight();

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        subject: "",
        message: "",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            await contactService.submitMessage({
                name: `${formData.firstName} ${formData.lastName}`.trim(),
                email: formData.email,
                subject: formData.subject || "General Inquiry",
                message: formData.message,
            });
            setIsSuccess(true);
            toast.success("Message sent successfully!");
            setFormData({ firstName: "", lastName: "", email: "", subject: "", message: "" });
        } catch (error) {
            console.error("Failed to send message:", error);
            toast.error("Failed to send message. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-muted relative overflow-hidden">
            {/* Ambient Background Glows — on-brand purple + green */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[rgba(70,53,177,0.08)] rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[rgba(0,208,132,0.08)] rounded-full blur-[120px] -z-10" />

            <div className="container py-20 px-4 md:px-6 relative">
                <div className="grid gap-16 lg:grid-cols-2 items-center">

                    {/* ── Left: Contact Info ── */}
                    <div ref={leftRef} className="space-y-10">
                        <div className="space-y-4">
                            <div className="inline-block px-3 py-1 rounded-full bg-[rgba(0,208,132,0.1)] text-accent text-[10px] font-semibold uppercase tracking-widest border border-[rgba(0,208,132,0.2)]">
                                Connect With Us
                            </div>
                            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-primary leading-tight">
                                Ready to Start Your Journey?{" "}
                                <span className="text-accent">Let&apos;s Talk.</span>
                            </h1>
                            <p className="text-lg text-muted-foreground max-w-sm leading-relaxed">
                                Whether you have questions about our courses, need guidance on your study plan, or just want to learn more, our team is here to help.
                            </p>
                        </div>

                        <div className="grid gap-6">
                            {[
                                {
                                    icon: MapPin,
                                    label: "Address",
                                    value: "Education Lane, Tech City, Bangalore",
                                    color: "text-primary",
                                    bg: "bg-[rgba(70,53,177,0.1)]"
                                },
                                {
                                    icon: Mail,
                                    label: "Email Support",
                                    value: "concierge@eduwala.com",
                                    color: "text-accent",
                                    bg: "bg-[rgba(0,208,132,0.1)]"
                                },
                                {
                                    icon: Phone,
                                    label: "Hotline",
                                    value: "+91 98765 43210",
                                    color: "text-primary",
                                    bg: "bg-[rgba(70,53,177,0.1)]"
                                },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-5 group">
                                    <div className={`h-12 w-12 ${item.bg} rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                                        <item.icon className={`h-5 w-5 ${item.color}`} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-0.5">{item.label}</p>
                                        <p className="text-sm font-semibold text-primary">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ── Right: Contact Form ── */}
                    <div ref={rightRef} className="relative">
                        <div className="absolute -inset-4 bg-gradient-to-br from-[rgba(70,53,177,0.08)] to-[rgba(0,208,132,0.08)] rounded-[40px] blur-3xl -z-10" />
                        <div className="bg-white rounded-[32px] shadow-xl border border-gray-100 p-8 md:p-10 space-y-6">
                            {isSuccess ? (
                                <div className="py-12 text-center space-y-6">
                                    <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
                                        <CheckCircle2 className="h-10 w-10" />
                                    </div>
                                    <div className="space-y-2">
                                        <h2 className="text-2xl font-bold text-primary">Message Sent!</h2>
                                        <p className="text-muted-foreground">Thank you for reaching out. We&apos;ll get back to you shortly.</p>
                                    </div>
                                    <Button
                                        onClick={() => setIsSuccess(false)}
                                        variant="outline"
                                        className="rounded-xl"
                                    >
                                        Send another message
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <h2 className="text-2xl font-bold text-primary">Send a Message</h2>
                                        <p className="text-sm text-muted-foreground mt-1">We typically respond within 12 business hours.</p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-5">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="first-name" className="text-xs font-medium text-foreground">First Name</Label>
                                                <Input
                                                    id="first-name"
                                                    required
                                                    value={formData.firstName}
                                                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                                    placeholder="John"
                                                    className="h-11 rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors text-sm"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="last-name" className="text-xs font-medium text-foreground">Last Name</Label>
                                                <Input
                                                    id="last-name"
                                                    required
                                                    value={formData.lastName}
                                                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                                    placeholder="Doe"
                                                    className="h-11 rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors text-sm"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="email" className="text-xs font-medium text-foreground">Email Address</Label>
                                            <Input
                                                id="email"
                                                required
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                placeholder="john@example.com"
                                                className="h-11 rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors text-sm"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="subject" className="text-xs font-medium text-foreground">Subject (Optional)</Label>
                                            <Input
                                                id="subject"
                                                value={formData.subject}
                                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                                placeholder="How can we help?"
                                                className="h-11 rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors text-sm"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="message" className="text-xs font-medium text-foreground">Message</Label>
                                            <Textarea
                                                id="message"
                                                required
                                                value={formData.message}
                                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                                placeholder="Tell us a bit about your learning goals..."
                                                className="min-h-[130px] rounded-xl border-gray-200 bg-gray-50 focus:bg-white transition-colors text-sm p-4 resize-none"
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="w-full h-11 rounded-xl bg-primary hover:opacity-90 text-white font-semibold text-sm shadow-md shadow-[rgba(70,53,177,0.2)] transition-all hover:scale-[1.01] active:scale-[0.99]"
                                        >
                                            {isSubmitting ? "Sending..." : "Submit Inquiry"}
                                        </Button>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
