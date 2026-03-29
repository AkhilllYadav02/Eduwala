"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { 
    Search, 
    Filter, 
    MoreVertical, 
    Mail, 
    Phone, 
    Calendar,
    CheckCircle2,
    Clock,
    XCircle,
    MessageSquare,
    User,
    ArrowUpRight,
    ArrowRight,
    MailCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from "@/components/ui/table";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import institutionService from "@/services/institution.service";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn } from "@/lib/animations";

export default function InstitutionLeads() {
    const { data: session } = useSession();
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchLeads = async () => {
        const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
        if (!accessToken) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const data = await institutionService.getMyLeads(accessToken as string);
            setLeads(data);
        } catch (error) {
            console.error("Failed to fetch leads", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, [session]);

    const handleStatusUpdate = async (leadId: string, status: string) => {
        const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
        try {
            if (accessToken) {
                await institutionService.updateLeadStatus(accessToken as string, leadId, status);
            }
            toast.success(`Status updated to ${status}`);
            setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status } : l));
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const filteredLeads = leads.filter(l => 
        (l.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (l.course?.title?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (l.email?.toLowerCase() || "").includes(search.toLowerCase())
    );

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'NEW': return <Badge className="bg-blue-50 border-blue-100 text-blue-600 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">New Inbound</Badge>;
            case 'CONTACTED': return <Badge className="bg-primary/5 border-primary/10 text-primary px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">In Progress</Badge>;
            case 'ENROLLED': return <Badge className="bg-accent/10 border-accent/20 text-accent px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">Enrolled</Badge>;
            case 'REJECTED': return <Badge className="bg-red-50 border-red-100 text-red-500 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">Rejected</Badge>;
            default: return <Badge className="bg-slate-50 border-slate-100 text-slate-500 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-8 font-sans selection:bg-primary/10">
            {/* Header Section */}
            <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
                <div className="space-y-1">
                    <h1 className="text-xl font-heading font-black text-slate-900 tracking-tight leading-none">Student Enquiries</h1>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1.5">Track and manage student enquiries for your courses.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-xl border-slate-200 text-slate-500 gap-2 h-9 px-3 text-[10px] font-black uppercase tracking-widest bg-white/50">
                        <Calendar size={14} /> Export Results
                    </Button>
                    <Button className="bg-primary hover:bg-primary-hover text-white rounded-xl gap-2 h-9 px-4 shadow-lg shadow-primary/10 text-[10px] font-black uppercase tracking-widest">
                        <MailCheck size={14} /> Notify Students
                    </Button>
                </div>
            </motion.div>

            {/* Search Bar */}
            <Card className="border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white/80 backdrop-blur-xl rounded-xl overflow-hidden">
                <div className="flex items-center px-4 gap-3 h-10">
                    <Search className="text-slate-400" size={16} />
                    <Input 
                        placeholder="Search by student name, email, or course..." 
                        value={search}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                        className="bg-transparent border-none text-slate-900 focus-visible:ring-0 placeholder:text-slate-300 font-bold text-[11px] uppercase tracking-widest h-full"
                    />
                    <div className="h-4 w-px bg-slate-100 mx-2 hidden md:block" />
                    <Button variant="ghost" size="sm" className="hidden md:flex gap-2 text-slate-300 font-black text-[9px] uppercase tracking-widest h-7 rounded-lg hover:text-primary transition-colors">
                        <Filter size={12} /> Search
                    </Button>
                </div>
            </Card>

            {/* Leads Table Card */}
            <Card className="border border-slate-200/60 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)] bg-white/90 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow className="border-slate-100 hover:bg-transparent">
                            <TableHead className="text-slate-400 font-black text-[9px] uppercase tracking-[0.2em] py-4 px-6">Student Name</TableHead>
                            <TableHead className="text-slate-400 font-black text-[9px] uppercase tracking-[0.2em] py-4">Interested Program</TableHead>
                            <TableHead className="text-slate-400 font-black text-[9px] uppercase tracking-[0.2em] py-4">Contact Info</TableHead>
                            <TableHead className="text-slate-400 font-black text-[9px] uppercase tracking-[0.2em] py-4">Date</TableHead>
                            <TableHead className="text-slate-400 font-black text-[9px] uppercase tracking-[0.2em] py-4">Status</TableHead>
                            <TableHead className="text-slate-400 font-black text-[9px] uppercase tracking-[0.2em] py-4 text-right px-6">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            [1, 2, 3, 4, 5].map(i => (
                                <TableRow key={i} className="border-slate-50">
                                    <TableCell colSpan={6} className="py-8 px-8">
                                        <div className="h-4 bg-slate-50 animate-pulse rounded-full w-full"></div>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : filteredLeads.length === 0 ? (
                            <TableRow className="border-none">
                                <TableCell colSpan={6} className="py-32 text-center">
                                    <motion.div variants={scaleIn} initial="initial" animate="animate" className="flex flex-col items-center">
                                        <div className="h-16 w-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mb-4">
                                            <User size={32} />
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900">No Enquiries Found</h3>
                                        <p className="text-slate-400 text-xs font-medium max-w-[200px] mt-2 leading-relaxed">Adjust your search parameters or check back later for new inbound enquiries.</p>
                                    </motion.div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredLeads.map((lead, idx) => (
                                <TableRow key={lead.id} className="border-slate-50 hover:bg-slate-50/20 transition-all duration-300 group">
                                    <TableCell className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black text-xs border border-primary/5">
                                                {lead.name?.charAt(0) || 'S'}
                                            </div>
                                            <div className="space-y-0.5 whitespace-nowrap">
                                                <p className="font-bold text-slate-900 text-[13px] leading-tight group-hover:text-primary transition-colors">{lead.name}</p>
                                                <p className="text-[8px] font-black text-slate-300 tracking-widest uppercase">ID: {lead.id.substring(0, 8)}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex items-center gap-1.5 text-slate-600 font-bold text-xs whitespace-nowrap">
                                            <span className="max-w-[120px] truncate">{lead.course?.title}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                                                <Mail size={10} className="text-primary/40" />
                                                <span>{lead.email}</span>
                                            </div>
                                            {lead.phone && (
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                                                    <Phone size={10} className="text-accent/40" />
                                                    <span>{lead.phone}</span>
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                            <Calendar size={10} />
                                            <span>{format(new Date(lead.createdAt), 'MMM dd')}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        {getStatusBadge(lead.status)}
                                    </TableCell>
                                    <TableCell className="text-right py-4 px-6">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-slate-900 border border-transparent hover:border-slate-100 rounded-full transition-all">
                                                    <MoreVertical size={16} />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="bg-white border-slate-100 shadow-2xl rounded-2xl min-w-[200px] p-2">
                                                <DropdownMenuItem 
                                                    onClick={() => handleStatusUpdate(lead.id, 'CONTACTED')}
                                                    className="gap-3 cursor-pointer rounded-xl text-xs font-bold text-slate-600 focus:bg-primary/5 focus:text-primary py-2.5 px-3"
                                                >
                                                    <Clock size={16} className="text-primary" /> Mark as In Progress
                                                </DropdownMenuItem>
                                                <DropdownMenuItem 
                                                    onClick={() => handleStatusUpdate(lead.id, 'ENROLLED')}
                                                    className="gap-3 cursor-pointer rounded-xl text-xs font-bold text-slate-600 focus:bg-accent/5 focus:text-accent py-2.5 px-3"
                                                >
                                                    <CheckCircle2 size={16} className="text-accent" /> Mark as Enrolled
                                                </DropdownMenuItem>
                                                <div className="h-px bg-slate-50 my-1.5 mx-1" />
                                                <DropdownMenuItem 
                                                    onClick={() => handleStatusUpdate(lead.id, 'REJECTED')}
                                                    className="gap-3 cursor-pointer rounded-xl text-xs font-bold text-slate-600 focus:bg-red-50 focus:text-red-500 py-2.5 px-3"
                                                >
                                                    <XCircle size={16} className="text-red-400" /> Reject Lead
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="gap-3 cursor-pointer rounded-xl text-xs font-bold text-slate-600 focus:bg-slate-50 py-2.5 px-3">
                                                    <MessageSquare size={16} className="text-slate-400" /> Send Email
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>

            {/* Pipeline Efficiency Tip */}
            <motion.div 
                variants={fadeInUp}
                initial="initial"
                animate="animate"
                className="p-6 bg-gradient-to-r from-primary/5 via-accent/5 to-transparent rounded-[2.5rem] border border-primary/5 flex items-center justify-between"
            >
                <div>
                    <h4 className="font-heading font-black text-slate-900 text-base leading-none mb-1">Enquiry Performance</h4>
                    <p className="text-slate-500 text-xs font-medium">Institutions that respond within 2 hours see 40% higher enrollment rates.</p>
                </div>
                <Button variant="ghost" className="text-primary font-black text-[10px] uppercase tracking-widest gap-2 hover:bg-primary/5 rounded-xl">
                    View Analytics <ArrowRight size={14} />
                </Button>
            </motion.div>
        </div>
    );
}
