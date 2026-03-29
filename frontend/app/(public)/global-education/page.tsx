
"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Globe2, BookOpen, Star, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { studyAbroadService } from '@/services/study-abroad';
import LeadForm from '@/components/study-abroad/LeadForm';
import DestinationCard from '@/components/study-abroad/DestinationCard';
import Image from "next/image";

const features = [
    {
        icon: <Globe2 className="h-6 w-6 text-accent" />,
        title: "Global Exposure",
        description: "Experience diverse cultures and perspectives while studying in top-tier international universities."
    },
    {
        icon: <GraduationCap className="h-6 w-6 text-accent" />,
        title: "World-Class Education",
        description: "Access cutting-edge research facilities and learn from globally renowned faculty members."
    },
    {
        icon: <BookOpen className="h-6 w-6 text-accent" />,
        title: "Career Opportunities",
        description: "Enhance your employability with an international degree recognized by employers worldwide."
    },
    {
        icon: <Star className="h-6 w-6 text-accent" />,
        title: "Personal Growth",
        description: "Develop independence, adaptability, and cross-cultural communication skills."
    },
];

const fallbackDestinations = [
    {
        id: 'usa',
        country: 'USA',
        image: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?q=80&w=2070&auto=format&fit=crop',
        description: 'Home to some of the world\'s most prestigious universities and diverse cultural experiences.',
        universities: 4000,
        fees: '$20,000 - $50,000'
    },
    {
        id: 'uk',
        country: 'United Kingdom',
        image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=2070&auto=format&fit=crop',
        description: 'Renowned for its academic excellence and rich history, offering world-class degree programs.',
        universities: 160,
        fees: '£10,000 - £30,000'
    },
    {
        id: 'canada',
        country: 'Canada',
        image: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?q=80&w=2022&auto=format&fit=crop',
        description: 'Outstanding quality of life and high-quality education in a welcoming, multicultural environment.',
        universities: 96,
        fees: '$15,000 - $35,000'
    },
    {
        id: 'australia',
        country: 'Australia',
        image: 'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=2130&auto=format&fit=crop',
        description: 'Popular for its vibrant lifestyle, amazing landscapes, and top-ranked educational institutions.',
        universities: 43,
        fees: '$20,000 - $45,000'
    },
    {
        id: 'germany',
        country: 'Germany',
        image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?q=80&w=2070&auto=format&fit=crop',
        description: 'World-class engineering and technology programs with many public universities offering free tuition.',
        universities: 380,
        fees: '€0 - €1,500'
    }
];

export default function StudyAbroadPage() {
    const [dbDestinations, setDbDestinations] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadDestinations();
    }, []);

    const loadDestinations = async () => {
        setIsLoading(true);
        try {
            const data = await studyAbroadService.getDestinations();
            if (data && data.length > 0) {
                setDbDestinations(data.slice(0, 5));
            } else {
                setDbDestinations(fallbackDestinations);
            }
        } catch (error) {
            console.error('Failed to load destinations:', error);
            setDbDestinations(fallbackDestinations);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Hero Section */}
            <section className="relative py-20 lg:py-32 overflow-hidden mesh-bg">
                <div className="container px-4 md:px-6 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-[rgba(0,208,132,0.2)] bg-[rgba(0,208,132,0.1)] text-accent mb-6">
                                <Globe2 className="w-4 h-4 mr-1" />
                                Go Global with EduWala
                            </div>
                            <h1 className="text-3xl md:text-4xl font-heading font-black tracking-tight mb-6 text-balance">
                                Your Future, Unlocked. <br />
                                <span className="text-primary">Study Abroad with Confidence.</span>
                            </h1>
                            <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-xl">
                                Don&apos;t just dream about studying abroad—make it a reality. We provide expert guidance on university selection, visa applications, and scholarships to ensure your journey is smooth and successful.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button size="lg" className="rounded-full px-8 font-bold text-base h-12 shadow-lg hover:shadow-[rgba(0,208,132,0.4)] transition-all hover:-translate-y-1 bg-accent text-white hover:opacity-90" asChild>
                                    <Link href="#inquire">
                                        Start Your Journey <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button variant="outline" size="lg" className="rounded-full px-8 font-bold text-base h-12 border-2 hover:bg-[rgba(70,53,177,0.05)] bg-transparent text-foreground border-primary hover:border-[rgba(70,53,177,0.7)]" asChild>
                                    <Link href="/global-education/destinations">
                                        Explore Destinations
                                    </Link>
                                </Button>
                            </div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="relative"
                        >
                            <div className="absolute -inset-4 bg-gradient-to-r from-primary via-accent to-primary rounded-3xl blur-2xl opacity-20 animate-pulse" />
                            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-[rgba(0,208,132,0.2)] bg-card aspect-[4/3] md:aspect-auto">
                                <Image
                                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop"
                                    alt="Students studying abroad"
                                    width={1200}
                                    height={800}
                                    className="w-full h-full object-cover"
                                    priority
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                                <div className="absolute bottom-0 left-0 right-0 p-6 text-white z-20">
                                    <p className="font-heading font-bold text-xl mb-1">Trusted by 1000+ Students</p>
                                    <p className="text-sm opacity-90 font-medium">Join our community of global learners today</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="py-20 bg-[rgba(249,250,251,0.3)] border-y border-[rgba(70,53,177,0.1)]">
                <div className="container px-4 md:px-6">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black tracking-tight mb-6 text-balance">A Life-Changing Investment in Your Future</h2>
                        <p className="text-lg text-muted-foreground">
                            Transform your future with international education. Here&apos;s how studying abroad can be a game-changer for your career and life.
                        </p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="content-card group h-full hover:shadow-lg hover:shadow-[rgba(0,208,132,0.2)]"
                            >
                                <div className="w-12 h-12 bg-[rgba(0,208,132,0.15)] rounded-xl shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-accent">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-heading font-bold mb-2 group-hover:text-primary transition-colors">{feature.title}</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Destinations */}
            <section className="py-20 bg-background" id="destinations">
                <div className="container px-4 md:px-6">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-12">
                        <div className="max-w-2xl">
                            <h2 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black tracking-tight mb-6 text-balance">Popular Destinations</h2>
                            <p className="text-lg text-muted-foreground">
                                Explore the top countries chosen by students for their higher education.
                            </p>
                        </div>
                        <Button variant="link" className="text-accent font-bold text-lg p-0 hover:translate-x-1 transition-transform" asChild>
                            <Link href="/global-education/destinations">
                                View all destinations <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {isLoading ? (
                            // Add loading state skeletons if needed, or just show fallback
                            [1, 2, 3].map((i) => (
                                <div key={i} className="aspect-[4/3] bg-muted animate-pulse rounded-2xl" />
                            ))
                        ) : (
                            dbDestinations.map((dest, index) => (
                                <DestinationCard key={dest.id} destination={dest} index={index} />
                            ))
                        )}

                        {/* CTA Card for Destinations */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.5 }}
                            className="group relative overflow-hidden rounded-2xl shadow-md cursor-pointer aspect-[4/3] bg-gradient-to-br from-accent via-primary to-[rgba(70,53,177,0.8)] flex flex-col items-center justify-center text-center p-8 border border-[rgba(0,208,132,0.2)] hover:border-accent transition-colors"
                        >
                            <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none" />
                            <div className="bg-[rgba(255,255,255,0.2)] p-4 rounded-full mb-4 backdrop-blur-sm group-hover:scale-110 transition-transform">
                                <Globe2 className="h-8 w-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-heading font-bold text-white mb-2">More Countries</h3>
                            <p className="text-[rgba(255,255,255,0.9)] mb-6 text-sm">We cover 20+ countries. Find the perfect match for your goals.</p>
                            <Button className="bg-white text-accent hover:bg-[rgba(255,255,255,0.9)] font-bold rounded-full border-none shadow-lg shadow-[rgba(0,208,132,0.3)] hover:shadow-lg hover:shadow-[rgba(0,208,132,0.5)] transition-all hover:-translate-y-1" asChild>
                                <Link href="/global-education/destinations">
                                    Explore All
                                </Link>
                            </Button>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Lead Form Section */}
            <section className="py-20 bg-[rgba(249,250,251,0.2)]" id="inquire">
                <div className="container px-4 md:px-6">
                    <div className="bg-gradient-to-br from-primary via-primary to-[rgba(70,53,177,0.9)] rounded-3xl overflow-hidden shadow-2xl border border-[rgba(70,53,177,0.3)]">
                        <div className="grid lg:grid-cols-2">
                            <div className="p-8 md:p-12 lg:p-16 text-white flex flex-col justify-center bg-primary">
                                <h2 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black tracking-tight mb-6 text-balance">Get Your Free Study Abroad Consultation</h2>
                                <p className="text-lg opacity-95 mb-8 leading-relaxed">
                                    Your dream of studying abroad is closer than you think. Fill out this form for a no-obligation consultation with our experts. We&apos;ll help you create a personalized roadmap for success.
                                </p>
                                <ul className="space-y-4">
                                    {[
                                        "Free Profile Evaluation",
                                        "University Shortlisting",
                                        "Visa Interview Preparation",
                                        "Scholarship Assistance"
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-center gap-3">
                                            <CheckCircle2 className="h-5 w-5 text-accent flex-shrink-0" />
                                            <span className="font-medium">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="bg-card p-8 md:p-12 lg:p-16">
                                <LeadForm />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
