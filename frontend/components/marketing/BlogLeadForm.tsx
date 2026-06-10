"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import contactService from "@/services/contact.service";
import { Loader2, Mail, MessageSquare, Phone, Send, User } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface BlogLeadFormProps {
  className?: string;
  title?: string;
  description?: string;
  sourceLabel?: string;
}

export function BlogLeadForm({
  className,
  title = "Stay in the loop",
  description = "Share your details and we will send relevant updates, insights, and helpful resources.",
  sourceLabel = "Blog Enquiry",
}: BlogLeadFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.phone) {
      toast.error("Please complete your name, email, and phone number.");
      return;
    }

    setIsSubmitting(true);
    try {
      await contactService.submitMessage({
        name: formData.name,
        email: formData.email,
        subject: sourceLabel,
        message: `${formData.message || "I would like to connect about the latest blog updates."}\n\nPhone: ${formData.phone}`,
      });

      setIsSuccess(true);
      toast.success("Thanks for sharing your details. We will be in touch.");
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch (error) {
      console.error("Failed to submit blog lead form:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className={cn("border-none shadow-[0_24px_70px_-35px_rgba(15,23,42,0.35)] rounded-[2rem] overflow-hidden bg-white", className)}>
      <CardHeader className="p-6 pb-4 bg-gradient-to-br from-slate-950 to-slate-800 text-white">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em] text-white/90 w-fit">
          <Send className="h-3.5 w-3.5" />
          Quick Form
        </div>
        <CardTitle className="mt-4 text-2xl font-black leading-tight">{title}</CardTitle>
        <CardDescription className="text-sm leading-relaxed text-slate-300">
          {description}
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        {isSuccess ? (
          <div className="rounded-[1.5rem] border border-emerald-100 bg-emerald-50 p-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Mail className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-black text-slate-900">You are on our radar</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Thanks for connecting with us. We will reach out with the right updates soon.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                Full Name
              </Label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50/80 pl-11"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50/80 pl-11"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                Phone Number
              </Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50/80 pl-11"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                Message
              </Label>
              <div className="relative">
                <MessageSquare className="absolute left-4 top-4 h-4 w-4 text-slate-400" />
                <Textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us what you want to learn next."
                  className="min-h-[110px] rounded-2xl border-slate-200 bg-slate-50/80 pl-11 pt-3"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-12 w-full rounded-2xl bg-primary text-sm font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Send Details"
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
