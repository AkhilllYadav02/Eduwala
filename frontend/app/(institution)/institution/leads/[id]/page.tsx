"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { 
    ArrowLeft, 
    Mail, 
    Phone, 
    Calendar, 
    Clock, 
    CheckCircle2, 
    XCircle, 
    MessageSquare, 
    User, 
    BookOpen,
    ShieldCheck,
    GraduationCap,
    Send,
    ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn } from "@/lib/animations";
import institutionService from "@/services/institution.service";

export default function LeadDetailsPage() {
    const params = useParams();
    const id = params?.id as string;
    const router = useRouter();
    const { data: session } = useSession();
    const [lead, setLead] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [note, setNote] = useState("");

    useEffect(() => {
        const fetchLead = async () => {
            const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
            if (!accessToken) {
                setLoading(false);
                return;
            }

            try {
                const leads = await institutionService.getMyLeads(accessToken);
                const foundLead = leads.find((l: any) => l.id === id);
                if (foundLead) {
                    setLead(foundLead);
                } else {
                    toast.error("Lead not found");
                    router.push("/institution/leads");
                }
            } catch (error) {
                console.error("Failed to fetch lead details", error);
            } finally {
                setLoading(false);
            }
        };

        fetchLead();
    }, [id, session, router]);

    const handleStatusUpdate = async (status: string) => {
        const accessToken = (session as any)?.accessToken;
        try {
            if (accessToken) {
                await institutionService.updateLeadStatus(accessToken, id as string, status);
            }
            setLead((prev: any) => ({ ...prev, status }));
            toast.success(`Status updated to ${status}`);
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse p-4 md:p-0">
                <div className="h-8 w-48 bg-slate-200 rounded-lg"></div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 h-[600px] bg-white border border-slate-100 rounded-[2.5rem]"></div>
                    <div className="h-[400px] bg-white border border-slate-100 rounded-[2.5rem]"></div>
                </div>
            </div>
        );
    }

    if (!lead) return null;

    return (
        <div className="space-y-8 font-sans selection:bg-primary/10">
            {/* Header / Back Link */}
            <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between"
            >
                <div className="flex items-center gap-6">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-full bg-white shadow-sm border border-slate-100 h-10 w-10 hover:bg-slate-50 transition-all active:scale-95"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft size={18} className="text-slate-400" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h1 className="text-xl font-heading font-black text-slate-900 tracking-tight leading-none">{lead.studentName}</h1>
                            <Badge className="bg-primary/5 text-primary border-none rounded-full px-2 py-0.5 text-[8px] font-black uppercase tracking-widest leading-none">Inquiry Detail</Badge>
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Received {format(new Date(lead.createdAt), 'MMMM dd, yyyy • HH:mm')}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-xl border-slate-200 text-slate-400 font-black text-[10px] uppercase tracking-widest h-9 px-4 hover:bg-slate-50">
                        <MessageSquare size={14} className="mr-2" /> Send Email
                    </Button>
                    <Button className="bg-primary hover:bg-primary-hover text-white rounded-xl gap-2 h-9 px-5 shadow-lg shadow-primary/10 text-[10px] font-black uppercase tracking-widest">
                        <Send size={14} /> Contact Student
                    </Button>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                    <motion.div variants={scaleIn} initial="initial" animate="animate">
                        <Card className="border border-slate-200/60 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden">
                            <CardHeader className="p-8 border-b border-slate-50">
                                <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Inquiry Context</CardTitle>
                                <CardDescription className="text-xs font-medium text-slate-400">Detailed student message and academic background.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8 space-y-8">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-xl bg-accent/5 flex items-center justify-center text-accent">
                                            <MessageSquare size={20} />
                                        </div>
                                        <h3 className="font-heading font-black text-lg text-slate-900 tracking-tight">Student Message</h3>
                                    </div>
                                    <p className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 text-slate-600 text-[13px] leading-relaxed font-medium italic">
                                        "{lead.message || "No message provided with this inquiry."}"
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2">
                                            <GraduationCap size={16} className="text-primary" />
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Academic Background</h4>
                                        </div>
                                        <p className="text-sm font-bold text-slate-900">{lead.academicBackground || "Not specified"}</p>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2">
                                            <BookOpen size={16} className="text-primary" />
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Program</h4>
                                        </div>
                                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex items-center justify-between group cursor-pointer hover:bg-primary/10 transition-all">
                                            <p className="text-xs font-black text-primary uppercase tracking-tight">{lead.courseTitle}</p>
                                            <ExternalLink size={14} className="text-primary/40 group-hover:text-primary transition-colors" />
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Timeline / Notes */}
                    <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.1 }}>
                        <Card className="border border-slate-200/60 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2rem] overflow-hidden">
                            <CardHeader className="px-8 pt-8 pb-4">
                                <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Admission Notes</CardTitle>
                            </CardHeader>
                            <CardContent className="px-8 pb-8 space-y-6">
                                <div className="space-y-2">
                                    <Textarea 
                                        placeholder="Add an internal note about this prospect..." 
                                        className="min-h-[100px] rounded-2xl border-slate-100 bg-slate-50/30 focus:bg-white focus:border-primary/20 focus:ring-4 focus:ring-primary/5 transition-all text-xs font-medium"
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                    />
                                    <div className="flex justify-end">
                                        <Button 
                                            size="sm" 
                                            className="rounded-xl bg-slate-900 text-white font-black text-[9px] uppercase tracking-widest px-4 h-8 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-slate-900/10"
                                            onClick={() => {
                                                toast.success("Note synchronized");
                                                setNote("");
                                            }}
                                        >
                                            Record Metadata
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.2 }}>
                        <Card className="border border-slate-200/60 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] bg-white/90 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden">
                            <CardHeader className="p-8 border-b border-slate-50">
                                <div className="flex items-center justify-between mb-2">
                                    <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Lead Identity</CardTitle>
                                    <ShieldCheck className="text-accent h-5 w-5" />
                                </div>
                                <div className="h-16 w-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary font-black text-xl border border-primary/5 mb-4 shadow-inner">
                                    {lead.studentName.charAt(0)}
                                </div>
                                <h3 className="font-heading font-black text-lg text-slate-900 leading-none">{lead.studentName}</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">{lead.location || "Location not verified"}</p>
                            </CardHeader>
                            <CardContent className="p-8 space-y-6">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 group">
                                        <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary/5 group-hover:text-primary transition-all">
                                            <Mail size={14} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] leading-none mb-1">Email Channel</p>
                                            <p className="text-xs font-bold text-slate-900 truncate">{lead.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 group">
                                        <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-accent/5 group-hover:text-accent transition-all">
                                            <Phone size={14} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] leading-none mb-1">Direct Dial</p>
                                            <p className="text-xs font-bold text-slate-900 truncate">{lead.phoneNumber}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-slate-50 space-y-3">
                                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest text-center mb-4">Pipeline Status Control</p>
                                    <div className="grid grid-cols-1 gap-2">
                                        <Button 
                                            variant={lead.status === 'CONTACTED' ? 'default' : 'outline'} 
                                            className={`rounded-xl h-10 gap-3 text-[10px] font-black uppercase tracking-widest transition-all ${lead.status === 'CONTACTED' ? 'bg-primary' : 'border-slate-100 text-slate-400 hover:border-primary/20 hover:text-primary'}`}
                                            onClick={() => handleStatusUpdate('CONTACTED')}
                                        >
                                            <Clock size={14} /> Mark In Progress
                                        </Button>
                                        <Button 
                                            variant={lead.status === 'ENROLLED' ? 'default' : 'outline'} 
                                            className={`rounded-xl h-10 gap-3 text-[10px] font-black uppercase tracking-widest transition-all ${lead.status === 'ENROLLED' ? 'bg-accent border-none' : 'border-slate-100 text-slate-400 hover:border-accent/20 hover:text-accent'}`}
                                            onClick={() => handleStatusUpdate('ENROLLED')}
                                        >
                                            <CheckCircle2 size={14} /> Mark Enrolled
                                        </Button>
                                        <Button 
                                            variant="outline"
                                            className="rounded-xl h-10 gap-3 text-[10px] font-black uppercase tracking-widest border-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all"
                                            onClick={() => handleStatusUpdate('REJECTED')}
                                        >
                                            <XCircle size={14} /> Reject Inquiry
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
