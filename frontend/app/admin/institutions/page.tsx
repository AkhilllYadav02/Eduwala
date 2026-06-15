"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    Search, Trash2, MoreHorizontal, Plus, Loader2,
    ArrowUpDown, ArrowUp, ArrowDown, GraduationCap,
    Mail, Phone, MapPin, ExternalLink, Edit, Globe,
    BookOpen, MessageSquare, LayoutGrid
} from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import adminService from "@/services/admin.service";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";

interface InstitutionProfile {
    id: string;
    instituteName: string;
    logo?: string;
    contactNumber?: string;
    email?: string;
    address?: string;
    banner?: string;
    rankings?: any;
    benefits?: any;
    hiringPartners?: any;
    faq?: any;
    admissionProcess?: any;
    fees?: any;
    degreeCertificate?: any;
}

interface Institution {
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
    courseCount: number;
    leadCount: number;
    profile?: InstitutionProfile;
}

function TableRowSkeleton() {
    return (
        <TableRow>
            <TableCell className="w-12"><Skeleton className="h-10 w-10 rounded-full" /></TableCell>
            <TableCell><Skeleton className="h-4 w-40" /></TableCell>
            <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-48" /></TableCell>
            <TableCell className="text-center"><Skeleton className="h-6 w-12 mx-auto" /></TableCell>
            <TableCell className="text-center"><Skeleton className="h-6 w-12 mx-auto" /></TableCell>
            <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-32" /></TableCell>
            <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
        </TableRow>
    );
}

export default function InstitutionsPage() {
    const [institutions, setInstitutions] = useState<Institution[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'createdAt', direction: 'desc' });

    const [editingInstitution, setEditingInstitution] = useState<Institution | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchInstitutions = useCallback(async (page: number) => {
        setIsLoading(true);
        try {
            const response = await adminService.getInstitutions(page, pageSize);
            setInstitutions(response.data);
            setTotalPages(response.pagination.totalPages);
            setTotalItems(response.pagination.totalItems);
        } catch (error) {
            console.error("Failed to fetch institutions", error);
            toast.error("Failed to load institutions.");
        } finally {
            setIsLoading(false);
        }
    }, [pageSize]);

    useEffect(() => {
        fetchInstitutions(currentPage);
    }, [currentPage, fetchInstitutions]);

    const handleSort = (key: string) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const sortedInstitutions = [...institutions].sort((a, b) => {
        let aValue: any = a[sortConfig.key as keyof Institution];
        let bValue: any = b[sortConfig.key as keyof Institution];

        if (sortConfig.key === 'instituteName') {
            aValue = a.profile?.instituteName || a.name || "";
            bValue = b.profile?.instituteName || b.name || "";
        }

        if (typeof aValue === 'string') {
            const comparison = aValue.localeCompare(bValue);
            return sortConfig.direction === 'asc' ? comparison : -comparison;
        }
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
    }).filter(inst => 
        inst.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        inst.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inst.profile?.instituteName?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!editingInstitution) return;
        setIsSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const data = {
            instituteName: formData.get("instituteName") as string,
            email: formData.get("email") as string,
            contactNumber: formData.get("contactNumber") as string,
            address: formData.get("address") as string,
            rankings: JSON.parse(formData.get("rankings") as string),
            benefits: JSON.parse(formData.get("benefits") as string),
            hiringPartners: JSON.parse(formData.get("hiringPartners") as string),
            faq: JSON.parse(formData.get("faq") as string),
            admissionProcess: JSON.parse(formData.get("admissionProcess") as string),
            fees: JSON.parse(formData.get("fees") as string),
            degreeCertificate: JSON.parse(formData.get("degreeCertificate") as string),
        };

        try {
            await adminService.updateInstitutionProfile(editingInstitution.id, data);
            toast.success("Profile updated successfully");
            setIsEditOpen(false);
            fetchInstitutions(currentPage);
        } catch (error) {
            toast.error("Failed to update profile");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure? This will delete the institution user and their profile.")) return;
        try {
            await adminService.deleteUser(id);
            toast.success("Institution deleted");
            fetchInstitutions(currentPage);
        } catch (error) {
            toast.error("Failed to delete institution");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">Institution Management</h1>
                    <p className="text-muted-foreground mt-1">
                        Oversee all educational partners and manage their public profiles.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="gap-2">
                        <LayoutGrid className="h-4 w-4" /> Grid View
                    </Button>
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button className="gap-2 bg-pink-600 hover:bg-pink-700">
                                <Plus className="h-4 w-4" /> Add Institution
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Institution</DialogTitle>
                                <DialogDescription>
                                    Create a new institutional partner account. They will be able to log in and manage their own courses and leads.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm">
                                To add an institution, please use the <strong>Add Staff</strong> button in the <a href="/admin/users" className="underline font-semibold">User Management</a> page and select the <strong>Institution</strong> role.
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-blue-600 flex items-center gap-2">
                            <GraduationCap className="h-4 w-4" /> Total Institutions
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalItems}</div>
                        <p className="text-xs text-muted-foreground mt-1">Active partners on the platform</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-purple-600 flex items-center gap-2">
                            <BookOpen className="h-4 w-4" /> Total Courses
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {institutions.reduce((acc, curr) => acc + (curr.courseCount || 0), 0)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Published by institutions</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-emerald-600 flex items-center gap-2">
                            <MessageSquare className="h-4 w-4" /> Total Leads
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {institutions.reduce((acc, curr) => acc + (curr.leadCount || 0), 0)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Generated for partners</p>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-white border-b">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name or email..."
                                className="pl-9 bg-gray-50 border-gray-200"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-gray-50/50">
                            <TableRow>
                                <TableHead className="w-16"></TableHead>
                                <TableHead className="cursor-pointer group" onClick={() => handleSort('instituteName')}>
                                    <div className="flex items-center gap-2">
                                        Institution Name
                                        <ArrowUpDown className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </TableHead>
                                <TableHead className="hidden md:table-cell">Account Email</TableHead>
                                <TableHead className="text-center cursor-pointer group" onClick={() => handleSort('courseCount')}>
                                    <div className="flex items-center justify-center gap-2">
                                        Courses
                                        <ArrowUpDown className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </TableHead>
                                <TableHead className="text-center cursor-pointer group" onClick={() => handleSort('leadCount')}>
                                    <div className="flex items-center justify-center gap-2">
                                        Leads
                                        <ArrowUpDown className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </TableHead>
                                <TableHead className="hidden lg:table-cell cursor-pointer group" onClick={() => handleSort('createdAt')}>
                                    <div className="flex items-center gap-2">
                                        Joined Date
                                        <ArrowUpDown className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: pageSize }).map((_, i) => <TableRowSkeleton key={i} />)
                            ) : sortedInstitutions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                                        No institutions found matching your criteria.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                sortedInstitutions.map((inst) => (
                                    <TableRow key={inst.id} className="hover:bg-gray-50/50 transition-colors">
                                        <TableCell>
                                            <Avatar className="h-10 w-10 border">
                                                <AvatarImage src={inst.profile?.logo} alt={inst.profile?.instituteName || inst.name} />
                                                <AvatarFallback className="bg-pink-50 text-pink-600 text-xs font-bold">
                                                    {(inst.profile?.instituteName || inst.name).substring(0, 2).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                        </TableCell>
                                        <TableCell className="font-semibold text-gray-900">
                                            {inst.profile?.instituteName || inst.name}
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                                <Mail className="h-3 w-3" /> {inst.email}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">
                                                {inst.courseCount || 0}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100">
                                                {inst.leadCount || 0}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                                            {new Date(inst.createdAt).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-48">
                                                    <DropdownMenuLabel>Management</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => {
                                                        setEditingInstitution(inst);
                                                        setIsEditOpen(true);
                                                    }}>
                                                        <Edit className="h-4 w-4 mr-2" /> Edit Profile
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <BookOpen className="h-4 w-4 mr-2" /> View Courses
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <MessageSquare className="h-4 w-4 mr-2" /> View Leads
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem asChild>
                                                        <a href={`/institution/${inst.id}`} target="_blank" rel="noopener noreferrer">
                                                            <ExternalLink className="h-4 w-4 mr-2" /> View Public Page
                                                        </a>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(inst.id)}>
                                                        <Trash2 className="h-4 w-4 mr-2" /> Delete Institution
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
                <div className="px-6 py-4 bg-white border-t flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        Showing <span className="font-medium text-gray-900">{sortedInstitutions.length}</span> of <span className="font-medium text-gray-900">{totalItems}</span> institutions
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </Card>

            {editingInstitution && (
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="max-w-4xl">
                        <DialogHeader>
                            <DialogTitle>Edit Profile: {editingInstitution.profile?.instituteName || editingInstitution.name}</DialogTitle>
                            <DialogDescription>Update the institution's public profile information.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleUpdateProfile} className="grid grid-cols-2 gap-6 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="instituteName">Institute Name</Label>
                                <Input id="instituteName" name="instituteName" defaultValue={editingInstitution.profile?.instituteName || ""} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Contact Email</Label>
                                <Input id="email" name="email" type="email" defaultValue={editingInstitution.profile?.email || ""} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contactNumber">Contact Phone</Label>
                                <Input id="contactNumber" name="contactNumber" defaultValue={editingInstitution.profile?.contactNumber || ""} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="address">Address</Label>
                                <Input id="address" name="address" defaultValue={editingInstitution.profile?.address || ""} />
                            </div>

                            <div className="col-span-2 grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="rankings">Rankings (JSON)</Label>
                                    <Textarea id="rankings" name="rankings" defaultValue={JSON.stringify(editingInstitution?.profile?.rankings || [], null, 2)} className="h-24" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="benefits">Benefits (JSON)</Label>
                                    <Textarea id="benefits" name="benefits" defaultValue={JSON.stringify(editingInstitution?.profile?.benefits || [], null, 2)} className="h-24" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="hiringPartners">Hiring Partners (JSON)</Label>
                                    <Textarea id="hiringPartners" name="hiringPartners" defaultValue={JSON.stringify(editingInstitution?.profile?.hiringPartners || [], null, 2)} className="h-24" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="faq">FAQ (JSON)</Label>
                                    <Textarea id="faq" name="faq" defaultValue={JSON.stringify(editingInstitution?.profile?.faq || [], null, 2)} className="h-24" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="admissionProcess">Admission Process (JSON)</Label>
                                    <Textarea id="admissionProcess" name="admissionProcess" defaultValue={JSON.stringify(editingInstitution?.profile?.admissionProcess || [], null, 2)} className="h-24" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="fees">Fees (JSON)</Label>
                                    <Textarea id="fees" name="fees" defaultValue={JSON.stringify(editingInstitution?.profile?.fees || [], null, 2)} className="h-24" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="degreeCertificate">Degree Certificate (JSON)</Label>
                                    <Textarea id="degreeCertificate" name="degreeCertificate" defaultValue={JSON.stringify(editingInstitution?.profile?.degreeCertificate || [], null, 2)} className="h-24" />
                                </div>
                            </div>

                            <DialogFooter className="col-span-2 mt-4">
                                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                                <Button type="submit" disabled={isSubmitting} className="bg-pink-600 hover:bg-pink-700">
                                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Changes
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}