"use client";

import { useEffect, useState } from "react";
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
    User,
    ArrowUpRight,
    Building2,
    BookOpen,
    Check,
    MousePointer2,
    ShoppingCart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import adminService from "@/services/admin.service";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function AdminLeadsPage() {
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchLeads = async () => {
        setLoading(true);
        try {
            const data = await adminService.getAllLeads();
            setLeads(data);
        } catch (error) {
            console.error("Failed to fetch leads", error);
            toast.error("Failed to fetch leads");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, []);

    const handleStatusUpdate = async (leadId: string, status: string) => {
        try {
            await adminService.updateLeadStatus(leadId, status);
            toast.success(`Lead ${status.toLowerCase()} successfully`);
            setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status } : l));
        } catch (error) {
            toast.error("Failed to update lead status");
        }
    };

    const filteredLeads = leads.filter(l => 
        (l.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (l.course?.title?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (l.email?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (l.institution?.name?.toLowerCase() || "").includes(search.toLowerCase())
    );

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'NEW': return <Badge className="bg-blue-50 border-blue-100 text-blue-600 px-2.5 py-1 rounded-full text-[10px] font-bold">New Inbound</Badge>;
            case 'APPROVED': return <Badge className="bg-emerald-50 border-emerald-100 text-emerald-600 px-2.5 py-1 rounded-full text-[10px] font-bold">Approved</Badge>;
            case 'REJECTED': return <Badge className="bg-red-50 border-red-100 text-red-500 px-2.5 py-1 rounded-full text-[10px] font-bold">Rejected</Badge>;
            default: return <Badge className="bg-slate-50 border-slate-100 text-slate-500 px-2.5 py-1 rounded-full text-[10px] font-bold">{status}</Badge>;
        }
    };

    const getSourceBadge = (source: string) => {
        switch (source) {
            case 'ENROLLMENT': 
                return <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-emerald-200 text-emerald-600 bg-emerald-50/50 py-0 h-4 px-1.5 rounded-sm flex items-center gap-1"><ShoppingCart size={8}/> Enrolled</Badge>;
            default: 
                return <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-blue-100 text-blue-500 bg-blue-50/50 py-0 h-4 px-1.5 rounded-sm flex items-center gap-1"><MousePointer2 size={8}/> Inquiry</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">Lead Management</h1>
                    <p className="text-muted-foreground text-sm mt-1">Review and approve course inquiries for institutions.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="gap-2 h-10 border-slate-200">
                        <Calendar size={16} /> Export Results
                    </Button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-blue-50/50 border-blue-100">
                    <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-xs font-bold text-blue-600 uppercase tracking-wider">New Leads</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-blue-900">{leads.filter(l => l.status === 'NEW').length}</div>
                    </CardContent>
                </Card>
                <Card className="bg-emerald-50/50 border-emerald-100">
                    <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Approved</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-emerald-900">{leads.filter(l => l.status === 'APPROVED').length}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-50/50 border-slate-100">
                    <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-xs font-bold text-slate-600 uppercase tracking-wider">Total Leads</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-slate-900">{leads.length}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Search Bar */}
            <Card className="border border-slate-200 shadow-sm overflow-hidden">
                <div className="flex items-center px-4 gap-3 h-12 bg-white">
                    <Search className="text-slate-400" size={18} />
                    <Input 
                        placeholder="Search by student, course, or institution..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="bg-transparent border-none text-slate-900 focus-visible:ring-0 placeholder:text-slate-300 font-medium"
                    />
                </div>
            </Card>

            {/* Table */}
            <Card className="border border-slate-200 shadow-sm overflow-hidden bg-white rounded-xl">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow className="border-slate-100">
                            <TableHead className="text-slate-500 font-bold text-xs py-4 px-6">Student</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Course & Institution</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Contact Info</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Date</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Status</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4 text-right px-6">Action</TableHead>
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
                                <TableCell colSpan={6} className="py-20 text-center">
                                    <div className="flex flex-col items-center">
                                        <div className="h-12 w-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300 mb-3">
                                            <User size={24} />
                                        </div>
                                        <h3 className="text-base font-bold text-slate-900">No leads found</h3>
                                        <p className="text-slate-400 text-xs mt-1">Try adjusting your filters or search query.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredLeads.map((lead) => (
                                <TableRow key={lead.id} className="border-slate-50 hover:bg-slate-50/50 transition-all">
                                    <TableCell className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-9 w-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm">
                                                {lead.name.charAt(0)}
                                            </div>
                                            <div className="space-y-0.5">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-bold text-slate-900 text-sm">{lead.name}</p>
                                                    {getSourceBadge(lead.source)}
                                                </div>
                                                <p className="text-[10px] text-slate-400 font-medium">UID: {lead.id.substring(0, 8)}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-1.5 text-slate-700 font-bold text-xs">
                                                <BookOpen size={12} className="text-blue-500/60" />
                                                <span>{lead.course?.title}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] uppercase">
                                                <Building2 size={10} />
                                                <span>{lead.institution?.name || "Independent"}</span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                                                <Mail size={12} className="text-slate-300" />
                                                <span>{lead.email}</span>
                                            </div>
                                            {lead.phone && (
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                                                    <Phone size={12} className="text-slate-300" />
                                                    <span>{lead.phone}</span>
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                                            <Calendar size={12} />
                                            <span>{format(new Date(lead.createdAt), 'MMM dd, yyyy')}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-4">
                                        {getStatusBadge(lead.status)}
                                    </TableCell>
                                    <TableCell className="text-right py-4 px-6">
                                        <div className="flex items-center justify-end gap-2">
                                            {lead.status === 'NEW' && (
                                                <>
                                                    <Button 
                                                        size="sm" 
                                                        variant="ghost" 
                                                        className="h-8 w-8 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-full"
                                                        onClick={() => handleStatusUpdate(lead.id, 'APPROVED')}
                                                        title="Approve"
                                                    >
                                                        <Check size={18} />
                                                    </Button>
                                                    <Button 
                                                        size="sm" 
                                                        variant="ghost" 
                                                        className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-full"
                                                        onClick={() => handleStatusUpdate(lead.id, 'REJECTED')}
                                                        title="Reject"
                                                    >
                                                        <XCircle size={18} />
                                                    </Button>
                                                </>
                                            )}
                                            {lead.status !== 'NEW' && (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-slate-900 rounded-full transition-all">
                                                            <MoreVertical size={16} />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="bg-white border-slate-100 shadow-xl rounded-xl p-1">
                                                        <DropdownMenuItem 
                                                            onClick={() => handleStatusUpdate(lead.id, 'NEW')}
                                                            className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-slate-600 focus:bg-slate-50 py-2 px-3"
                                                        >
                                                            <Clock size={14} className="text-slate-400" /> Reset to Pending
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem 
                                                            onClick={() => handleStatusUpdate(lead.id, 'APPROVED')}
                                                            className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-emerald-600 focus:bg-emerald-50 py-2 px-3"
                                                        >
                                                            <CheckCircle2 size={14} className="text-emerald-500" /> Approve Lead
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem 
                                                            onClick={() => handleStatusUpdate(lead.id, 'REJECTED')}
                                                            className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-red-500 focus:bg-red-50 py-2 px-3"
                                                        >
                                                            <XCircle size={14} className="text-red-500" /> Reject Lead
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
}
