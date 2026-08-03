"use client";

import { useEffect, useState, useCallback } from "react";
import {
    Search, Mail, Phone, Calendar, CheckCircle2, Clock, XCircle,
    User, Building2, BookOpen, Check, MousePointer2, ShoppingCart,
    Download, Filter, MessageSquare, UserCheck, ChevronDown,
    ShieldCheck, ShieldX, HelpCircle, MoreVertical, Tag
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
    DropdownMenuSeparator, DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import adminService from "@/services/admin.service";
import { toast } from "sonner";
import { format } from "date-fns";

type EligibilityStatus = "ELIGIBLE" | "NOT_ELIGIBLE" | "NEED_COUNSELLING";

function getStatusBadge(status: string) {
    switch (status) {
        case 'NEW': return <Badge className="bg-blue-50 border-blue-100 text-blue-600 px-2.5 py-1 rounded-full text-[10px] font-bold">New Inbound</Badge>;
        case 'APPROVED': return <Badge className="bg-emerald-50 border-emerald-100 text-emerald-600 px-2.5 py-1 rounded-full text-[10px] font-bold">Approved</Badge>;
        case 'REJECTED': return <Badge className="bg-red-50 border-red-100 text-red-500 px-2.5 py-1 rounded-full text-[10px] font-bold">Rejected</Badge>;
        default: return <Badge className="bg-slate-50 border-slate-100 text-slate-500 px-2.5 py-1 rounded-full text-[10px] font-bold">{status}</Badge>;
    }
}

function getEligibilityBadge(status: string | null) {
    if (!status) return null;
    switch (status) {
        case 'ELIGIBLE': return <Badge className="bg-green-50 border-green-100 text-green-700 px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1"><ShieldCheck size={9} /> Eligible</Badge>;
        case 'NOT_ELIGIBLE': return <Badge className="bg-red-50 border-red-100 text-red-600 px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1"><ShieldX size={9} /> Not Eligible</Badge>;
        case 'NEED_COUNSELLING': return <Badge className="bg-amber-50 border-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1"><HelpCircle size={9} /> Need Counselling</Badge>;
        default: return null;
    }
}

function getSourceBadge(source: string) {
    switch (source) {
        case 'ENROLLMENT': return <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-emerald-200 text-emerald-600 bg-emerald-50/50 py-0 h-4 px-1.5 rounded-sm flex items-center gap-1"><ShoppingCart size={8}/> Enrolled</Badge>;
        case 'INSTITUTION_APPLY': return <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-purple-200 text-purple-600 bg-purple-50/50 py-0 h-4 px-1.5 rounded-sm flex items-center gap-1"><Building2 size={8}/> Apply</Badge>;
        case 'INSTITUTION_COUNSELLING': return <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-orange-200 text-orange-600 bg-orange-50/50 py-0 h-4 px-1.5 rounded-sm flex items-center gap-1"><MessageSquare size={8}/> Counselling</Badge>;
        case 'INSTITUTION_ELIGIBILITY': return <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-teal-200 text-teal-600 bg-teal-50/50 py-0 h-4 px-1.5 rounded-sm flex items-center gap-1"><ShieldCheck size={8}/> Eligibility</Badge>;
        case 'CAREER_GUIDANCE': return <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-sky-200 text-sky-600 bg-sky-50/50 py-0 h-4 px-1.5 rounded-sm flex items-center gap-1"><HelpCircle size={8}/> Guidance</Badge>;
        default: return <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-blue-100 text-blue-500 bg-blue-50/50 py-0 h-4 px-1.5 rounded-sm flex items-center gap-1"><MousePointer2 size={8}/> Inquiry</Badge>;
    }
}

export default function AdminLeadsPage() {
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [institutionFilter, setInstitutionFilter] = useState("ALL");

    // Remarks dialog
    const [remarksLead, setRemarksLead] = useState<any>(null);
    const [remarksText, setRemarksText] = useState("");
    const [remarksLoading, setRemarksLoading] = useState(false);

    // Assign dialog
    const [assignLead, setAssignLead] = useState<any>(null);
    const [assignName, setAssignName] = useState("");
    const [assignLoading, setAssignLoading] = useState(false);

    const fetchLeads = useCallback(async () => {
        setLoading(true);
        try {
            const [leadsData, contactsData] = await Promise.all([
                adminService.getAllLeads({
                    status: statusFilter !== "ALL" ? statusFilter : undefined,
                    institutionId: institutionFilter !== "ALL" ? institutionFilter : undefined,
                }),
                adminService.getContactMessages()
            ]);

            const formattedContacts = contactsData.map((c: any) => {
                // Extract phone from the message if we passed it in that format
                let extractedPhone = null;
                if (c.message && c.message.includes("Phone:")) {
                    const match = c.message.match(/Phone:\s*([^\n]+)/);
                    if (match) extractedPhone = match[1];
                }

                return {
                    ...c,
                    phone: extractedPhone || c.phone,
                    remarks: c.message, // display the message (including Counsellor name) in the remarks column
                    source: c.subject === "Counselling Booking Request" ? 'INSTITUTION_COUNSELLING' : 'CAREER_GUIDANCE',
                    // Ensure compatibility with existing lead structure
                    course: null,
                    institution: null,
                    eligibilityStatus: null,
                    status: c.status || 'NEW',
                };
            });

            const combinedData = [...leadsData, ...formattedContacts];
            // Sort by creation date, newest first
            combinedData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

            setLeads(combinedData);
        } catch {
            toast.error("Failed to fetch leads");
        } finally {
            setLoading(false);
        }
    }, [statusFilter, institutionFilter]);

    useEffect(() => { fetchLeads(); }, [fetchLeads]);

    const handleStatusUpdate = async (leadId: string, status: string) => {
        try {
            await adminService.updateLeadStatus(leadId, status);
            toast.success(`Lead updated`);
            setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status } : l));
        } catch {
            toast.error("Failed to update lead status");
        }
    };

    const handleEligibilityUpdate = async (leadId: string, eligibilityStatus: string) => {
        try {
            await adminService.updateLeadEligibility(leadId, eligibilityStatus);
            toast.success("Eligibility updated");
            setLeads(prev => prev.map(l => l.id === leadId ? { ...l, eligibilityStatus } : l));
        } catch {
            toast.error("Failed to update eligibility");
        }
    };

    const handleRemarksSubmit = async () => {
        if (!remarksLead) return;
        setRemarksLoading(true);
        try {
            await adminService.updateLeadRemarks(remarksLead.id, remarksText);
            toast.success("Remarks saved");
            setLeads(prev => prev.map(l => l.id === remarksLead.id ? { ...l, remarks: remarksText } : l));
            setRemarksLead(null);
            setRemarksText("");
        } catch {
            toast.error("Failed to save remarks");
        } finally {
            setRemarksLoading(false);
        }
    };

    const handleAssignSubmit = async () => {
        if (!assignLead || !assignName.trim()) return;
        setAssignLoading(true);
        try {
            await adminService.assignLeadCounsellor(assignLead.id, assignName.trim());
            toast.success(`Lead assigned to ${assignName}`);
            setLeads(prev => prev.map(l => l.id === assignLead.id ? { ...l, assignedTo: assignName.trim() } : l));
            setAssignLead(null);
            setAssignName("");
        } catch {
            toast.error("Failed to assign counsellor");
        } finally {
            setAssignLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            const blob = await adminService.exportLeads({
                institutionId: institutionFilter !== "ALL" ? institutionFilter : undefined,
                status: statusFilter !== "ALL" ? statusFilter : undefined,
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `leads_${new Date().toISOString().split("T")[0]}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success("Leads exported successfully");
        } catch {
            toast.error("Failed to export leads");
        }
    };

    // Unique institutions for filter
    const uniqueInstitutions = Array.from(
        new Map(leads.map(l => [l.institutionId, { id: l.institutionId, name: l.institution?.name }])).values()
    ).filter(i => i.id && i.name);

    const filteredLeads = leads.filter(l =>
        (l.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (l.course?.title?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (l.email?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (l.institution?.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
        (l.city?.toLowerCase() || "").includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">Lead Management</h1>
                    <p className="text-muted-foreground text-sm mt-1">Review, assign, and track all institution enquiries.</p>
                </div>
                <Button onClick={handleExport} variant="outline" className="gap-2 h-10 border-slate-200 font-bold">
                    <Download size={15} /> Export CSV
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-blue-50/50 border-blue-100">
                    <CardHeader className="p-4 pb-2"><CardTitle className="text-xs font-bold text-blue-600 uppercase tracking-wider">New Leads</CardTitle></CardHeader>
                    <CardContent className="p-4 pt-0"><div className="text-2xl font-black text-blue-900">{leads.filter(l => l.status === 'NEW').length}</div></CardContent>
                </Card>
                <Card className="bg-emerald-50/50 border-emerald-100">
                    <CardHeader className="p-4 pb-2"><CardTitle className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Approved</CardTitle></CardHeader>
                    <CardContent className="p-4 pt-0"><div className="text-2xl font-black text-emerald-900">{leads.filter(l => l.status === 'APPROVED').length}</div></CardContent>
                </Card>
                <Card className="bg-green-50/50 border-green-100">
                    <CardHeader className="p-4 pb-2"><CardTitle className="text-xs font-bold text-green-600 uppercase tracking-wider">Eligible</CardTitle></CardHeader>
                    <CardContent className="p-4 pt-0"><div className="text-2xl font-black text-green-900">{leads.filter(l => l.eligibilityStatus === 'ELIGIBLE').length}</div></CardContent>
                </Card>
                <Card className="bg-slate-50/50 border-slate-100">
                    <CardHeader className="p-4 pb-2"><CardTitle className="text-xs font-bold text-slate-600 uppercase tracking-wider">Total Leads</CardTitle></CardHeader>
                    <CardContent className="p-4 pt-0"><div className="text-2xl font-black text-slate-900">{leads.length}</div></CardContent>
                </Card>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <Card className="border border-slate-200 shadow-sm overflow-hidden flex-1">
                    <div className="flex items-center px-4 gap-3 h-11 bg-white">
                        <Search className="text-slate-400" size={16} />
                        <Input placeholder="Search by student, course, city, or institution..."
                            value={search} onChange={(e) => setSearch(e.target.value)}
                            className="bg-transparent border-none text-slate-900 focus-visible:ring-0 placeholder:text-slate-300 font-medium text-sm" />
                    </div>
                </Card>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40 h-11 rounded-xl border-slate-200 bg-white font-bold text-sm">
                        <Filter size={14} className="mr-2 text-slate-400" />
                        <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">All Statuses</SelectItem>
                        <SelectItem value="NEW">New</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                </Select>
                {uniqueInstitutions.length > 0 && (
                    <Select value={institutionFilter} onValueChange={setInstitutionFilter}>
                        <SelectTrigger className="w-48 h-11 rounded-xl border-slate-200 bg-white font-bold text-sm">
                            <Building2 size={14} className="mr-2 text-slate-400" />
                            <SelectValue placeholder="Institution" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Institutions</SelectItem>
                            {uniqueInstitutions.map(i => (
                                <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </div>

            {/* Table */}
            <Card className="border border-slate-200 shadow-sm overflow-hidden bg-white rounded-xl">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow className="border-slate-100">
                            <TableHead className="text-slate-500 font-bold text-xs py-4 px-6">Student</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Profile</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Course & Institution</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Contact</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Status</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Eligibility</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4">Assigned</TableHead>
                            <TableHead className="text-slate-500 font-bold text-xs py-4 text-right px-6">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            [1,2,3,4,5].map(i => (
                                <TableRow key={i} className="border-slate-50">
                                    <TableCell colSpan={8} className="py-8 px-8">
                                        <div className="h-4 bg-slate-50 animate-pulse rounded-full w-full" />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : filteredLeads.length === 0 ? (
                            <TableRow className="border-none">
                                <TableCell colSpan={8} className="py-20 text-center">
                                    <div className="flex flex-col items-center">
                                        <div className="h-12 w-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300 mb-3">
                                            <User size={24} />
                                        </div>
                                        <h3 className="text-base font-bold text-slate-900">No leads found</h3>
                                        <p className="text-slate-400 text-xs mt-1">Try adjusting your filters or search query.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : filteredLeads.map((lead) => (
                            <TableRow key={lead.id} className="border-slate-50 hover:bg-slate-50/50 transition-all">
                                <TableCell className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-9 w-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm flex-shrink-0">
                                            {lead.name?.charAt(0)}
                                        </div>
                                        <div className="space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <p className="font-bold text-slate-900 text-sm">{lead.name}</p>
                                                {getSourceBadge(lead.source)}
                                            </div>
                                            <p className="text-[10px] text-slate-400 font-medium">{format(new Date(lead.createdAt), 'MMM dd, yyyy')}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="py-4">
                                    <div className="space-y-0.5 text-[11px] text-slate-500 font-medium">
                                        {lead.city && <div className="flex items-center gap-1"><span className="text-slate-300">📍</span>{lead.city}</div>}
                                        {lead.qualification && <div className="flex items-center gap-1"><span className="text-slate-300">🎓</span>{lead.qualification}</div>}
                                        {lead.budget && <div className="flex items-center gap-1"><span className="text-slate-300">💰</span>{lead.budget}</div>}
                                    </div>
                                </TableCell>
                                <TableCell className="py-4">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-slate-700 font-bold text-xs">
                                            <BookOpen size={12} className="text-blue-500/60" />
                                            <span className="max-w-[160px] truncate">{lead.course?.title}</span>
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
                                            <span className="max-w-[140px] truncate">{lead.email}</span>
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
                                    {getStatusBadge(lead.status)}
                                </TableCell>
                                <TableCell className="py-4">
                                    <div className="space-y-1">
                                        {getEligibilityBadge(lead.eligibilityStatus)}
                                        {lead.remarks && (
                                            <div className="text-[10px] text-slate-400 max-w-[120px] truncate" title={lead.remarks}>
                                                📝 {lead.remarks}
                                            </div>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="py-4">
                                    {lead.assignedTo ? (
                                        <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-bold">
                                            <UserCheck size={12} className="text-primary" />
                                            <span>{lead.assignedTo}</span>
                                        </div>
                                    ) : (
                                        <span className="text-[10px] text-slate-300 font-medium">Unassigned</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-right py-4 px-6">
                                    <div className="flex items-center justify-end gap-1">
                                        {lead.status === 'NEW' && (
                                            <>
                                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-emerald-600 hover:bg-emerald-50 rounded-full"
                                                    onClick={() => handleStatusUpdate(lead.id, 'APPROVED')} title="Approve">
                                                    <Check size={16} />
                                                </Button>
                                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-500 hover:bg-red-50 rounded-full"
                                                    onClick={() => handleStatusUpdate(lead.id, 'REJECTED')} title="Reject">
                                                    <XCircle size={16} />
                                                </Button>
                                            </>
                                        )}
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-slate-900 rounded-full">
                                                    <MoreVertical size={15} />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="bg-white border-slate-100 shadow-xl rounded-xl p-1 w-52">
                                                <DropdownMenuLabel className="text-[10px] text-slate-400 font-black uppercase tracking-widest px-3 py-1">Status</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => handleStatusUpdate(lead.id, 'NEW')} className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-slate-600 focus:bg-slate-50 py-2 px-3">
                                                    <Clock size={13} className="text-slate-400" /> Reset to New
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleStatusUpdate(lead.id, 'APPROVED')} className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-emerald-600 focus:bg-emerald-50 py-2 px-3">
                                                    <CheckCircle2 size={13} /> Approve
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleStatusUpdate(lead.id, 'REJECTED')} className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-red-500 focus:bg-red-50 py-2 px-3">
                                                    <XCircle size={13} /> Reject
                                                </DropdownMenuItem>

                                                <DropdownMenuSeparator />
                                                <DropdownMenuLabel className="text-[10px] text-slate-400 font-black uppercase tracking-widest px-3 py-1">Eligibility</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => handleEligibilityUpdate(lead.id, 'ELIGIBLE')} className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-green-700 focus:bg-green-50 py-2 px-3">
                                                    <ShieldCheck size={13} /> Mark Eligible
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleEligibilityUpdate(lead.id, 'NOT_ELIGIBLE')} className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-red-600 focus:bg-red-50 py-2 px-3">
                                                    <ShieldX size={13} /> Mark Not Eligible
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleEligibilityUpdate(lead.id, 'NEED_COUNSELLING')} className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-amber-700 focus:bg-amber-50 py-2 px-3">
                                                    <HelpCircle size={13} /> Need Counselling
                                                </DropdownMenuItem>

                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem onClick={() => { setRemarksLead(lead); setRemarksText(lead.remarks || ""); }} className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-slate-600 focus:bg-slate-50 py-2 px-3">
                                                    <MessageSquare size={13} className="text-slate-400" /> Add Remarks
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => { setAssignLead(lead); setAssignName(lead.assignedTo || ""); }} className="gap-2 cursor-pointer rounded-lg text-xs font-bold text-slate-600 focus:bg-slate-50 py-2 px-3">
                                                    <UserCheck size={13} className="text-slate-400" /> Assign Counsellor
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>

            {/* Remarks Dialog */}
            <Dialog open={!!remarksLead} onOpenChange={() => { setRemarksLead(null); setRemarksText(""); }}>
                <DialogContent className="sm:max-w-[440px] rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="font-black text-slate-900">Add Remarks</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <p className="text-sm text-slate-500">Lead: <span className="font-bold text-slate-900">{remarksLead?.name}</span></p>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Remarks / Notes</Label>
                            <Textarea value={remarksText} onChange={(e) => setRemarksText(e.target.value)}
                                placeholder="Add follow-up notes, observations, or next steps..."
                                className="min-h-[100px] rounded-xl border-slate-100 bg-slate-50/50 font-medium" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setRemarksLead(null)}>Cancel</Button>
                        <Button onClick={handleRemarksSubmit} disabled={remarksLoading} className="bg-primary text-white font-bold rounded-xl px-6">
                            {remarksLoading ? "Saving..." : "Save Remarks"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Assign Counsellor Dialog */}
            <Dialog open={!!assignLead} onOpenChange={() => { setAssignLead(null); setAssignName(""); }}>
                <DialogContent className="sm:max-w-[440px] rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="font-black text-slate-900">Assign Counsellor</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <p className="text-sm text-slate-500">Lead: <span className="font-bold text-slate-900">{assignLead?.name}</span></p>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Counsellor Name</Label>
                            <Input value={assignName} onChange={(e) => setAssignName(e.target.value)}
                                placeholder="Enter counsellor name..."
                                className="h-11 rounded-xl border-slate-100 bg-slate-50/50 font-medium" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setAssignLead(null)}>Cancel</Button>
                        <Button onClick={handleAssignSubmit} disabled={assignLoading || !assignName.trim()} className="bg-primary text-white font-bold rounded-xl px-6">
                            {assignLoading ? "Assigning..." : "Assign"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}