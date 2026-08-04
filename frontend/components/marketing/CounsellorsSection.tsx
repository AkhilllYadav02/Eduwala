"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Users, Star, GraduationCap, Linkedin, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import api from "@/lib/api";

export const counsellors = [
  {
    name: "Sparsh Keshari",
    title: "Senior Career Counsellor • 6+ Years of Experience",
    rating: 4.9,
    studentsGuided: "500+",
    expertise: ["MBA", "MS AI/ML", "Career Guidance"],
    quote:
      "Helping students make informed career decisions and unlock their true potential.",
    available: true,
    imageUrl:
      "https://eduwala18.b-cdn.net/images/WhatsApp%20Image%202026-08-03%20at%209.14.07%20PM.jpeg",
    linkedInUrl: "https://linkedin.com",
  },
  {
    name: "Yashi Jaiswal",
    title: "Senior Education Advisor • 7+ Years of Experience",
    rating: 4.8,
    studentsGuided: "450+",
    expertise: ["MBA", "MS AI/ML"],
    quote:
      "Empowering students to secure admissions to leading universities and build successful careers.",
    available: true,
    imageUrl:
      "https://eduwala18.b-cdn.net/images/WhatsApp%20Image%202026-08-03%20at%2010.28.50%20PM.jpeg",
    linkedInUrl: "https://linkedin.com",
  },
  {
    name: "Shrey Tandon",
    title: "Technical Programs Counsellor • 4.5+ Years of Experience",
    rating: 5.0,
    studentsGuided: "300+",
    expertise: ["Data Science", "Cybersecurity", "Cloud Computing"],
    quote:
      "Helping aspiring tech professionals choose the right academic path for future-ready careers.",
    available: true,
    imageUrl:
      "https://eduwala18.b-cdn.net/images/Untitled%20design%20(25).png",
    linkedInUrl: "https://linkedin.com",
  },
];

export function CounsellorsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });

  const handleOpenChange = useCallback((open: boolean) => {
    setIsModalOpen(open);
    if (!open) {
      setTimeout(() => {
        setIsSubmitted(false);
        setFormData({ name: "", email: "", phone: "" });
      }, 300);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/contact', {
        name: formData.name,
        email: 'no-reply@eduwala.in',
        subject: "Counselling Booking Request",
        message: `Phone: ${formData.phone}\nRequested Counsellor: ${counsellors[activeIndex].name}`
      });
      setIsSubmitted(true);
    } catch (error) {
      console.error("Failed to submit booking", error);
      alert("Failed to submit your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextSlide = useCallback(() => {
    setActiveIndex((current) => (current + 1) % counsellors.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex((current) => (current - 1 + counsellors.length) % counsellors.length);
  }, []);

  useEffect(() => {
    if (isModalOpen) return; // Pause auto-slide when modal is open

    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [nextSlide, isModalOpen]);

  const activeCounsellor = counsellors[activeIndex];

  return (
    <section className="py-24 bg-muted/30 relative overflow-hidden">
      <div className="container px-4 md:px-6 relative z-10">

        {/* Header */}
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-normal uppercase tracking-widest border border-primary/20">
            <Users className="h-4 w-4" />
            Expert Guidance
          </div>
          <h2 className="text-3xl md:text-5xl font-normal tracking-tight text-gray-900">
            Meet Our <span className="text-primary">Counsellors</span>
          </h2>
          <p className="text-lg text-gray-500 font-medium max-w-2xl mx-auto">
            Get personalized advice from industry experts to help you choose the right educational path.
          </p>
        </div>

        {/* Feature Slider */}
        <div className="max-w-5xl mx-auto bg-white rounded-[24px] md:rounded-[32px] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col-reverse md:flex-row min-h-[500px]">

          {/* Left Side: Details */}
          <div className="w-full md:w-[55%] p-6 sm:p-10 md:p-14 flex flex-col justify-center relative bg-white">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />

            {/* We use a key based on activeIndex so React remounts/animates the content if we add fade in animations, 
                or we can just let it swap normally */}
            <div key={activeIndex} className="relative z-10 animate-in fade-in slide-in-from-left-4 duration-500">
              <h3 className="text-3xl md:text-4xl font-normal tracking-tight text-gray-900 mb-2">
                {activeCounsellor.name}
              </h3>
              <p className="text-lg font-normal text-primary mb-6">
                {activeCounsellor.title}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <div className="flex items-center gap-3 text-sm font-normal text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span>{activeCounsellor.rating} Rating</span>
                </div>
                <div className="flex items-center gap-3 text-sm font-normal text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <GraduationCap className="h-5 w-5 text-blue-500" />
                  <span>{activeCounsellor.studentsGuided} Students</span>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="text-xs font-normal uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
                  Expertise
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeCounsellor.expertise.map((item, idx) => (
                    <span key={idx} className="text-xs font-normal text-gray-700 bg-white shadow-sm px-3 py-1.5 rounded-md border border-gray-100">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mb-8">
                <p className="text-sm font-normal italic text-gray-600 border-l-4 border-primary/20 pl-4 py-1 bg-gradient-to-r from-primary/5 to-transparent rounded-r-lg">
                  &quot;{activeCounsellor.quote}&quot;
                </p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-4 mt-auto">
                <Dialog open={isModalOpen} onOpenChange={handleOpenChange}>
                  <DialogTrigger asChild>
                    <Button className="w-full sm:w-auto h-12 rounded-xl bg-primary text-white font-normal px-8 hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 transition-all group">
                      Book Free Counselling
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    {!isSubmitted ? (
                      <>
                        <DialogHeader>
                          <DialogTitle>Book a Session with {activeCounsellor.name}</DialogTitle>
                          <DialogDescription>
                            Fill out your details below and we will get in touch to confirm your appointment.
                          </DialogDescription>
                        </DialogHeader>
                        <form className="grid gap-4 py-4" onSubmit={handleSubmit}>
                          <div className="grid gap-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="John Doe" required />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+91 98765 43210" required />
                          </div>
                          <div className="grid gap-2">
                            <Label>Selected Counsellor</Label>
                            <Input value={activeCounsellor.name} readOnly className="bg-muted text-muted-foreground cursor-not-allowed" />
                          </div>
                          <Button type="submit" disabled={isSubmitting} className="w-full mt-2 h-11 font-normal">
                            {isSubmitting ? "Submitting..." : "Request Session"}
                          </Button>
                        </form>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center animate-in zoom-in-95 duration-300">
                        <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                          <CheckCircle2 className="h-8 w-8 text-green-600" />
                        </div>
                        <DialogTitle className="text-2xl font-normal mb-2">Booking Confirmed!</DialogTitle>
                        <DialogDescription className="text-base text-gray-500 max-w-[280px] mb-8">
                          Your request to speak with <strong>{activeCounsellor.name}</strong> has been received. Our team will contact you shortly to confirm the time.
                        </DialogDescription>
                        <Button onClick={() => handleOpenChange(false)} className="w-full h-11 font-normal rounded-xl bg-gray-900 text-white hover:bg-gray-800">
                          Done
                        </Button>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>

                {activeCounsellor.linkedInUrl && (
                  <Link href={activeCounsellor.linkedInUrl} target="_blank" className="flex items-center justify-center sm:justify-start gap-2 text-sm font-normal text-blue-600 hover:text-blue-700 transition-colors bg-blue-50 hover:bg-blue-100 px-4 py-2.5 rounded-xl">
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right Side: Picture & Controls */}
          <div className="w-full md:w-[45%] h-[350px] sm:h-[450px] md:h-auto md:min-h-full relative group overflow-hidden bg-gray-100">
            {/* The Image */}
            <Image
              key={activeCounsellor.imageUrl}
              src={activeCounsellor.imageUrl}
              alt={activeCounsellor.name}
              fill
              className="object-cover object-top transition-all duration-700 group-hover:scale-105 animate-in fade-in zoom-in-95"
            />

            {/* Overlay Gradient for contrast at bottom */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />

            {/* Availability Indicator */}
            <div className="absolute top-6 right-6 z-10">
              {activeCounsellor.available ? (
                <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-full shadow-xl">
                  <div className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-full shadow-xl">
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-gray-400"></span>
                </div>
              )}
            </div>

            {/* Slider Controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-5 bg-black/30 backdrop-blur-md p-2 rounded-full border border-white/20 z-10">
              <button
                onClick={prevSlide}
                className="h-10 w-10 flex items-center justify-center rounded-full bg-white/90 text-gray-900 hover:bg-primary hover:text-white transition-all shadow-lg backdrop-blur-sm"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="flex gap-2 px-1">
                {counsellors.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-500 ${idx === activeIndex ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'}`}
                  />
                ))}
              </div>

              <button
                onClick={nextSlide}
                className="h-10 w-10 flex items-center justify-center rounded-full bg-white/90 text-gray-900 hover:bg-primary hover:text-white transition-all shadow-lg backdrop-blur-sm"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
