"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Users, BarChart3, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const features = [
    {
        title: "Verified Leads",
        description: "Access high-intent students actively looking for courses like yours.",
        icon: Users,
        iconColor: "var(--color-ed-green-growth)",
        bgColor: "var(--color-ed-green-light)",
    },
    {
        title: "Brand Visibility",
        description: "Showcase your faculty, infrastructure, and success stories to millions.",
        icon: Building2,
        iconColor: "var(--color-ed-blue-primary)",
        bgColor: "var(--color-ed-blue-light)",
    },
    {
        title: "Smart Analytics",
        description: "Track your performance and conversion rates with detailed reports.",
        icon: BarChart3,
        iconColor: "var(--color-ed-accent-vibrant)",
        bgColor: "var(--color-ed-accent-light)",
    },
];

export function PartnerSection() {
    return (
        <section className="py-20 overflow-hidden relative bg-[#030712] text-white">
            {/* Background elements */}
            <div
                className="absolute top-0 right-0 w-[520px] h-[520px] blur-[140px] rounded-full -translate-y-1/2 translate-x-1/2"
                style={{ backgroundColor: "rgba(47, 221, 146, 0.18)" }}
            />
            <div
                className="absolute bottom-0 left-0 w-[520px] h-[520px] blur-[140px] rounded-full translate-y-1/2 -translate-x-1/2"
                style={{ backgroundColor: "rgba(70, 53, 177, 0.2)" }}
            />

            <div className="container relative z-10">
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    className="max-w-4xl mx-auto text-center mb-16 px-4 sm:px-0"
                >
                    <motion.div
                        variants={fadeInUp}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-6"
                        style={{
                            backgroundColor: "rgba(0, 208, 132, 0.12)",
                            borderColor: "rgba(0, 208, 132, 0.35)"
                        }}
                    >
                        <Building2 size={16} className="text-[var(--color-ed-green-growth)]" />
                        <span className="text-[var(--color-ed-green-growth)]">FOR EDUCATIONAL INSTITUTIONS</span>
                    </motion.div>

                    <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-black tracking-tight mb-6 leading-tight">
                        Empower Students, <br />
                        <span className="text-gradient-brand">Scale Your Institution.</span>
                    </motion.h2>

                    <motion.p variants={fadeInUp} className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        Join India's most advanced educational marketplace. List your courses,
                        receive verified leads, and manage your institutional profile with ease.
                    </motion.p>
                </motion.div>

                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    className="grid md:grid-cols-3 gap-8 mb-16"
                >
                    {features.map((feature, idx) => {
                        const Icon = feature.icon;
                        return (
                            <motion.div key={idx} variants={fadeInUp}>
                                <Card className="bg-[#050B1F] border border-[rgba(255,255,255,0.08)] transition-all duration-300 group hover:-translate-y-1 hover:shadow-xl h-full">
                                    <CardContent className="p-8">
                                        <div
                                            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"
                                            style={{ backgroundColor: feature.bgColor }}
                                        >
                                            <Icon className="h-7 w-7" style={{ color: feature.iconColor }} />
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                                        <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* CTA Card */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="relative rounded-[2.5rem] p-1 overflow-hidden group"
                    style={{ background: "linear-gradient(135deg, var(--color-ed-blue-primary), var(--color-ed-green-growth))" }}
                >
                    <div className="absolute inset-0 bg-grid-white/[0.1] bg-[size:20px_20px]" />
                    <div className="relative bg-[#030816] rounded-[2.4rem] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="space-y-4 text-center md:text-left">
                            <h3 className="text-3xl font-black text-white">Ready to partner with us?</h3>
                            <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                {["Zero listing fees", "Dedicated manager", "Direct CRM integration"].map((text, i) => (
                                    <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                                        <CheckCircle2 size={16} className="text-[var(--color-ed-accent-vibrant)]" />
                                        {text}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                            <Link href="/institution/register" className="w-full sm:w-auto">
                                <Button className="w-full sm:w-auto h-14 px-8 rounded-2xl bg-accent hover:bg-accent-hover text-white font-bold text-lg gap-2 shadow-[0_25px_60px_rgba(0,208,132,0.35)] transition-all hover:scale-[1.02]">
                                    Become a Partner <ArrowRight size={20} className="text-white" />
                                </Button>
                            </Link>
                            <Link href="/institution/login" className="w-full sm:w-auto">
                                <Button
                                    variant="outline"
                                    className="w-full sm:w-auto h-14 px-8 rounded-2xl border-white/30 
                                    bg-black text-white 
                                    hover:bg-white hover:text-black 
                                    hover:border-white/60 
                                    font-bold text-lg transition-all"
                                >
                                    Portal Login
                                </Button>
                            </Link>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
