"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, Globe2, GraduationCap, Plane, Building2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const features = [
    {
        icon: Globe2,
        title: "Global Destinations",
        description: "Access top universities across USA, UK, Canada, Australia, and more."
    },
    {
        icon: GraduationCap,
        title: "World-Class Education",
        description: "Learn from renowned faculty and gain internationally recognized degrees."
    },
    {
        icon: Plane,
        title: "Visa Assistance",
        description: "End-to-end support for visa applications and travel arrangements."
    },
    {
        icon: Building2,
        title: "Scholarship Support",
        description: "Guidance on finding and applying for scholarships to fund your studies."
    }
];

export function StudyAbroadSection() {
    return (
        <section className="py-16 md:py-24 bg-slate-50 overflow-hidden">
            <div className="container px-4 md:px-6">
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                    className="grid lg:grid-cols-2 gap-12 items-center"
                >
                    {/* Content Side */}
                    <div className="space-y-8">
                        <motion.div variants={fadeInUp} className="space-y-4">
                            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary/10 text-primary">
                                <Globe2 className="w-3 h-3 mr-1" />
                                Go Global
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">
                                Your Gateway to <br />
                                <span className="text-primary">International Education</span>
                            </h2>
                            <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
                                Dream of studying abroad? We transform your global education aspirations into reality with expert guidance at every step.
                            </p>
                        </motion.div>

                        <motion.div variants={fadeInUp} className="grid sm:grid-cols-2 gap-6">
                            {features.map((feature, index) => (
                                <div key={index} className="flex gap-4">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-primary">
                                        <feature.icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-normal text-slate-900 mb-1">{feature.title}</h3>
                                        <p className="text-sm text-slate-600 leading-snug">{feature.description}</p>
                                    </div>
                                </div>
                            ))}
                        </motion.div>

                        <motion.div variants={fadeInUp} className="flex flex-wrap gap-4 pt-2">
                            <Link href="/global-education">
                                <Button size="lg" className="rounded-full px-8 font-normal h-12 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-1">
                                    Explore Destinations <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>
                            <Link href="/contact">
                                <Button variant="outline" size="lg" className="rounded-full px-8 font-normal h-12 border-2 hover:bg-white">
                                    Talk to Expert
                                </Button>
                            </Link>
                        </motion.div>
                    </div>

                    {/* Image Side */}
                    <motion.div variants={fadeInUp} className="relative lg:h-[600px] w-full hidden lg:block">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/5 rounded-full blur-3xl -z-10" />

                        {/* Main Image */}
                        <div className="relative z-10 w-full h-full rounded-xl overflow-hidden shadow-2xl border-4 border-white">
                            <Image
                                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1740&auto=format&fit=crop"
                                alt="Students discussing on campus"
                                fill
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                            <div className="absolute bottom-8 left-8 right-8 text-white">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="flex -space-x-2">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                                                <Image
                                                    src={`/assets/avatars/user-${i}.jpg`}
                                                    alt="Student"
                                                    width={32}
                                                    height={32}
                                                    className="object-cover"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <span className="text-sm font-medium ml-2">500+ Students Placed</span>
                                </div>
                            </div>
                        </div>

                        {/* Floating Card */}
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl border border-slate-100 max-w-[200px] z-20"
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-green-100 rounded-lg text-green-600">
                                    <Building2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 font-semibold uppercase">Partner</p>
                                    <p className="text-lg font-normal text-slate-900 leading-none">50+</p>
                                </div>
                            </div>
                            <p className="text-xs text-slate-600 font-medium">Universities Worldwide</p>
                        </motion.div>

                        {/* Decorative Elements */}
                        <div className="absolute -top-4 -right-4 w-24 h-24 bg-accent/10 rounded-full blur-xl" />
                        <div className="absolute top-10 -right-10">
                            <Plane className="w-12 h-12 text-primary/20 rotate-45" />
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}
