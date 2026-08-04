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

    if (!formData.email) {
      toast.error("Please enter your email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      await contactService.submitMessage({
        name: "Blog Subscriber",
        email: formData.email,
        subject: sourceLabel,
        message: "I would like to connect about the latest blog updates.",
      });

      setIsSuccess(true);
      toast.success("Thanks for subscribing!");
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
                  className="h-12 rounded-xl border-slate-200 bg-slate-50/80 pl-11"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-12 w-full rounded-xl bg-primary text-sm font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Subscribe Now"
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
