import { Button } from "@/components/ui/button";
import { Users, Target, Rocket } from "lucide-react";
import Image from "next/image";

export default function AboutPage() {
    return (

        <div className="min-h-screen bg-muted relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[rgba(0,208,132,0.05)] rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[rgba(70,53,177,0.05)] rounded-full blur-[120px] -z-10" />

            <div className="container py-24 px-4 md:px-6 relative">

                <div className="max-w-5xl mx-auto space-y-24">
                    {/* Intro */}
                    <section className="text-center space-y-6 relative">
                        <div className="inline-block px-4 py-1.5 rounded-full bg-[rgba(0,208,132,0.1)] text-accent text-xs font-bold uppercase tracking-widest mb-2 border border-[rgba(0,208,132,0.2)]">
                            Our Story
                        </div>
                        <h1 className="text-3xl font-black tracking-tight md:text-4xl text-primary leading-tight">
                            Your Personal AI Tutor for <span className="text-accent">Exam Success</span>
                        </h1>
                        <p className="max-w-[500px] mx-auto text-muted-foreground text-lg leading-relaxed">
                            We believe every student deserves a personal tutor. That&apos;s why we built an AI-powered platform that adapts to your unique learning style, helping you conquer competitive exams with confidence.
                        </p>
                    </section>

                    {/* Mission & Vision Grid */}
                    <section className="grid gap-8 md:grid-cols-3">
                        {[
                            {
                                icon: Rocket,
                                title: "Our Mission",
                                desc: "To make high-quality, adaptive learning accessible to every student, everywhere.",
                                color: "text-blue-500",
                                bg: "bg-blue-50"
                            },
                            {
                                icon: Target,
                                title: "Our Vision",
                                desc: "A world where every learner is empowered by a personal AI tutor to achieve their full potential.",
                                color: "text-accent",
                                bg: "bg-[rgba(0,208,132,0.1)]"
                            },
                            {
                                icon: Users,
                                title: "Community",
                                desc: "Fostering a supportive community where learners and educators grow together.",
                                color: "text-success",
                                bg: "bg-success/10"
                            }
                        ].map((item, i) => (
                            <div key={i} className="flex flex-col items-center text-center p-10 rounded-[40px] bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2 group">
                                <div className={`h-20 w-20 rounded-3xl ${item.bg} flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 shadow-sm`}>
                                    <item.icon className={`h-10 w-10 ${item.color}`} />
                                </div>
                                <h3 className="text-2xl font-bold mb-4 text-primary">{item.title}</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    {item.desc}
                                </p>
                            </div>
                        ))}
                    </section>

                    {/* Story Section */}
                    <section className="bg-muted rounded-[60px] p-8 md:p-16 border border-purple-50 flex flex-col lg:flex-row gap-16 items-center">
                        <div className="lg:w-1/2 space-y-6">
                            <h2 className="text-3xl md:text-5xl font-bold text-primary">The EduWala Story</h2>
                            <div className="space-y-4 text-lg text-muted-foreground leading-relaxed">
                                <p>
                                    The journey of EduWala began with a simple, powerful idea: one-size-fits-all education is a myth. Every student has a unique learning style, a different pace, and untapped potential.
                                </p>
                                <p>
                                    Having faced the intense pressure of competitive exams themselves, our founders saw firsthand how traditional coaching can leave students behind. They dreamed of a world where every learner could get the personalized attention they deserve.
                                </p>
                                <p>
                                    That dream is now a reality. By harnessing the power of <span className="text-accent font-bold underline decoration-accent/30 underline-offset-4">Generative AI</span>, we&apos;ve built a platform that adapts to you. EduWala is more than just a tool—it&apos;s your personal study partner, dedicated to your success.
                                </p>
                            </div>
                        </div>
                        <div className="lg:w-1/2 relative">
                            <div className="relative rounded-[40px] overflow-hidden shadow-2xl border-8 border-white">
                                <Image
                                    src="/assets/faq-students.png"
                                    alt="Our Community"
                                    width={500}
                                    height={500}
                                    className="w-full h-auto"
                                />
                            </div>
                            <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-3xl shadow-xl z-20 hidden md:block border border-gray-50">
                                <p className="text-2xl font-black text-primary">15K+</p>
                                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Success Stories</p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
