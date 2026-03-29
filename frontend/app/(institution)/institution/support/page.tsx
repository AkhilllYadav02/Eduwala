"use client";

import { 
    HelpCircle, 
    BookOpen, 
    MessageSquare, 
    Video, 
    ShieldCheck, 
    ExternalLink, 
    Search,
    Mail,
    Phone,
    ArrowRight,
    Sparkles,
    GraduationCap,
    Globe
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn, staggerContainer } from "@/lib/animations";

export default function InstitutionSupport() {
    return (
        <div className="max-w-5xl mx-auto space-y-12 font-sans selection:bg-primary/10">
            {/* Hero / Search */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-6 py-12 px-6 bg-gradient-to-b from-primary/5 via-primary/5 to-transparent rounded-[3rem] border border-primary/5 relative overflow-hidden"
            >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-grid-slate-100/[0.2] [mask-image:radial-gradient(ellipse_at_center,white,transparent)] -z-10" />
                <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white shadow-sm border border-slate-100 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                    <Sparkles size={14} className="text-accent" /> Partner Success Network
                </motion.div>
                <h1 className="text-4xl font-heading font-black text-slate-900 tracking-tight leading-tight max-w-2xl mx-auto">
                    How can we empower your <span className="text-primary italic">institutional growth</span> today?
                </h1>
                
                <div className="max-w-2xl mx-auto relative group pt-4">
                    <div className="absolute inset-0 bg-primary/10 blur-3xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
                    <div className="relative">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                        <Input 
                            placeholder="Search documentation, guides, and support articles..." 
                            className="h-16 pl-14 pr-8 rounded-[2rem] border-slate-200 bg-white/80 backdrop-blur-xl shadow-xl shadow-slate-200/20 focus:border-primary/40 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium placeholder:text-slate-300"
                        />
                    </div>
                </div>
            </motion.div>

            {/* Quick Actions Grid */}
            <motion.div 
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
                {[
                    { title: "Documentation", desc: "Enterprise integration and API guides.", icon: BookOpen, color: "text-primary", bg: "bg-primary/5" },
                    { title: "Video Tutorials", desc: "Step-by-step institutional training.", icon: Video, color: "text-accent", bg: "bg-accent/5" },
                    { title: "Partner Community", desc: "Connect with other global institutions.", icon: Globe, color: "text-blue-500", bg: "bg-blue-500/5" }
                ].map((item, i) => (
                    <motion.div key={i} variants={fadeInUp}>
                        <Card className="border border-slate-200/60 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden hover:border-primary/20 transition-all duration-500 group cursor-pointer h-full">
                            <CardContent className="p-8 space-y-5">
                                <div className={`h-12 w-12 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-500`}>
                                    <item.icon size={24} />
                                </div>
                                <div className="space-y-1.5">
                                    <h3 className="text-lg font-heading font-black text-slate-900 tracking-tight">{item.title}</h3>
                                    <p className="text-xs font-medium text-slate-400 leading-relaxed uppercase tracking-widest">{item.desc}</p>
                                </div>
                                <div className="flex items-center gap-2 text-primary text-[10px] font-black uppercase tracking-[0.2em] pt-2">
                                    Start Learning <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </motion.div>

            {/* Contact Support Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="border border-slate-200/60 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-10 space-y-8">
                    <div className="space-y-2">
                        <Badge className="bg-primary shadow-lg shadow-primary/20 text-white border-none text-[8px] font-black uppercase tracking-widest">Live Assistance</Badge>
                        <h2 className="text-3xl font-heading font-black text-slate-900 tracking-tight">Direct Channel</h2>
                        <p className="text-slate-500 text-sm font-medium leading-relaxed">Our institutional support team is available 24/7 for premium partners.</p>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="flex items-center gap-6 p-6 bg-slate-50/50 rounded-3xl border border-slate-100 group hover:border-primary/20 transition-all cursor-pointer">
                            <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm hover:scale-110 transition-transform">
                                <Mail size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Corporate Support</p>
                                <p className="text-base font-black text-slate-900">partners@eduwala.com</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-6 p-6 bg-slate-50/50 rounded-3xl border border-slate-100 group hover:border-accent/20 transition-all cursor-pointer">
                            <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center text-accent shadow-sm hover:scale-110 transition-transform">
                                <Phone size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Emergency Hotline</p>
                                <p className="text-base font-black text-slate-900">+91 1800-PARTNER</p>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="border border-slate-200/60 shadow-[0_20px_40px_-12px_rgba(70,53,177,0.15)] bg-primary text-white rounded-[2.5rem] overflow-hidden relative group p-10">
                    <div className="absolute top-0 right-0 p-12 opacity-10 transform translate-x-4 -translate-y-4 group-hover:rotate-12 transition-transform duration-1000">
                        <MessageSquare size={160} />
                    </div>
                    <div className="relative z-10 h-full flex flex-col justify-between space-y-8">
                        <div className="space-y-4">
                            <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/10 shadow-inner">
                                <ShieldCheck size={24} className="text-accent" />
                            </div>
                            <h3 className="text-3xl font-heading font-black tracking-tight leading-snug">Priority Resolution</h3>
                            <p className="text-white/70 text-base font-medium leading-relaxed max-w-xs uppercase tracking-widest">
                                Instant chat support for platform assistance.
                            </p>
                        </div>
                        <Button className="w-full bg-white text-primary hover:bg-slate-50 rounded-2xl font-black text-xs uppercase tracking-[0.2em] h-14 transition-all shadow-2xl shadow-black/10 flex items-center justify-center gap-3 active:scale-95">
                            Connect with Agent <ArrowRight size={18} />
                        </Button>
                    </div>
                </Card>
            </div>

            {/* Bottom FAQ / Tip */}
            <div className="text-center p-12 bg-slate-50/30 rounded-[3rem] border border-slate-100/50 space-y-4">
                <div className="h-12 w-12 bg-white shadow-sm border border-slate-100 rounded-2xl mx-auto flex items-center justify-center text-slate-300">
                    <HelpCircle size={24} />
                </div>
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-[0.3em]">Knowledge Synchronization</h4>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed">
                    Access over 200+ partner specialized articles and training modules in our enterprise cloud.
                </p>
            </div>
        </div>
    );
}
