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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageUpload } from "@/components/admin/ImageUpload";

interface InstitutionProfile {
    id: string;
    instituteName: string;
    logo?: string;
    contactNumber?: string;
    email?: string;
    address?: string;
    banner?: string;
    description?: string;
    website?: string;
    admissionDeadline?: string;
    placementDetails?: string;
    certifications?: string;
    accreditation?: string;
    careerOpportunities?: string;
    whatYouLearn?: string;
    mode?: string;
    brochureUrl?: string;
    isPublished?: boolean;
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
    const [isAddOpen, setIsAddOpen] = useState(false);

    const handleCreateInstitution = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const instituteName = formData.get("newInstituteName") as string;
        let email = formData.get("newEmail") as string;
        if (!email || !email.trim()) {
            email = `inst_${Math.random().toString(36).slice(2, 11)}_${Date.now()}@eduwala.placeholder`;
        }
        const contactNumber = formData.get("newContactNumber") as string;
        const address = formData.get("newAddress") as string;
        const website = formData.get("newWebsite") as string;

        // Auto-generate a secure random password for the shadow user
        const generatedPassword = Math.random().toString(36).slice(-10) + 'A1!';

        try {
            // 1. Create the shadow user with Role INSTITUTION
            const userResult = await adminService.createUser({
                name: instituteName,
                email: email,
                password: generatedPassword,
                role: "INSTITUTION"
            });

            // 2. Initialize the profile with details
            await adminService.updateInstitutionProfile(userResult.id, {
                instituteName,
                email,
                contactNumber,
                address,
                website,
                isPublished: true
            });

            toast.success("Institution added successfully!");
            setIsAddOpen(false);
            fetchInstitutions(currentPage);
        } catch (error: any) {
            console.error("Failed to add institution", error);
            toast.error(error.response?.data?.message || "Failed to create institution.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const [rankings, setRankings] = useState<any[]>([]);
    const [benefits, setBenefits] = useState<any[]>([]);
    const [hiringPartners, setHiringPartners] = useState<any[]>([]);
    const [faq, setFaq] = useState<any[]>([]);
    const [admissionProcess, setAdmissionProcess] = useState<any[]>([]);
    const [fees, setFees] = useState<any[]>([]);
    const [degreeCertificate, setDegreeCertificate] = useState<any>({ imageUrl: "", description: "" });
    const [logoUrl, setLogoUrl] = useState("");
    const [banners, setBanners] = useState<string[]>([]);

    useEffect(() => {
        if (editingInstitution && editingInstitution.profile) {
            const parseField = (val: any) => {
                if (!val) return [];
                if (typeof val === 'string') {
                    try {
                        return JSON.parse(val);
                    } catch (e) {
                        return [];
                    }
                }
                return val;
            };
            setRankings(parseField(editingInstitution.profile.rankings));
            setBenefits(parseField(editingInstitution.profile.benefits));
            setHiringPartners(parseField(editingInstitution.profile.hiringPartners));
            setFaq(parseField(editingInstitution.profile.faq));
            setAdmissionProcess(parseField(editingInstitution.profile.admissionProcess));
            setFees(parseField(editingInstitution.profile.fees));
            
            const dc = editingInstitution.profile.degreeCertificate;
            if (dc) {
                if (typeof dc === 'string') {
                    try {
                        setDegreeCertificate(JSON.parse(dc));
                    } catch (e) {
                        setDegreeCertificate({ imageUrl: "", description: "" });
                    }
                } else {
                    setDegreeCertificate({
                        imageUrl: dc.imageUrl || "",
                        description: dc.description || ""
                    });
                }
            } else {
                setDegreeCertificate({ imageUrl: "", description: "" });
            }
            setLogoUrl(editingInstitution.profile.logo || "");
            
            const rawBanner = editingInstitution.profile.banner || "";
            if (rawBanner) {
                if (rawBanner.startsWith('[') && rawBanner.endsWith(']')) {
                    try {
                        setBanners(JSON.parse(rawBanner));
                    } catch (e) {
                        setBanners(rawBanner.split(',').map(b => b.trim()).filter(Boolean));
                    }
                } else {
                    setBanners(rawBanner.split(',').map(b => b.trim()).filter(Boolean));
                }
            } else {
                setBanners([]);
            }
        } else {
            setRankings([]);
            setBenefits([]);
            setHiringPartners([]);
            setFaq([]);
            setAdmissionProcess([]);
            setFees([]);
            setDegreeCertificate({ imageUrl: "", description: "" });
            setLogoUrl("");
            setBanners([]);
        }
    }, [editingInstitution]);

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
            logo: logoUrl || null,
            banner: banners.length > 0 ? JSON.stringify(banners) : null,
            description: formData.get("description") as string || null,
            website: formData.get("website") as string || null,
            admissionDeadline: formData.get("admissionDeadline") as string || null,
            placementDetails: formData.get("placementDetails") as string || null,
            certifications: formData.get("certifications") as string || null,
            accreditation: formData.get("accreditation") as string || null,
            careerOpportunities: formData.get("careerOpportunities") as string || null,
            whatYouLearn: formData.get("whatYouLearn") as string || null,
            mode: formData.get("mode") as string || "Online",
            brochureUrl: formData.get("brochureUrl") as string || null,
            isPublished: formData.get("isPublished") === "true",
            rankings: rankings,
            benefits: benefits,
            hiringPartners: hiringPartners,
            faq: faq,
            admissionProcess: admissionProcess,
            fees: fees,
            degreeCertificate: degreeCertificate,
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
                    <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                        <DialogTrigger asChild>
                            <Button className="gap-2 bg-pink-600 hover:bg-pink-700">
                                <Plus className="h-4 w-4" /> Add Institution
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                            <DialogHeader>
                                <DialogTitle>Add New Institution</DialogTitle>
                                <DialogDescription>
                                    Create a new institutional partner. This will create their information profile directly.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleCreateInstitution} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="newInstituteName">Institute Name</Label>
                                    <Input id="newInstituteName" name="newInstituteName" placeholder="E.g. Harvard University" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="newEmail">Contact Email (Optional)</Label>
                                    <Input id="newEmail" name="newEmail" type="email" placeholder="Leave blank to auto-generate" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="newContactNumber">Contact Phone</Label>
                                    <Input id="newContactNumber" name="newContactNumber" placeholder="E.g. +1 123 456 7890" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="newAddress">Address</Label>
                                    <Input id="newAddress" name="newAddress" placeholder="E.g. Cambridge, MA, USA" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="newWebsite">Website Link</Label>
                                    <Input id="newWebsite" name="newWebsite" placeholder="E.g. https://harvard.edu" />
                                </div>
                                <DialogFooter className="pt-4">
                                    <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={isSubmitting} className="bg-pink-600 hover:bg-pink-700">
                                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Institution"}
                                    </Button>
                                </DialogFooter>
                            </form>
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
                                                        <a href={`/institutions/${inst.id}`} target="_blank" rel="noopener noreferrer">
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
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Edit Profile: {editingInstitution.profile?.instituteName || editingInstitution.name}</DialogTitle>
                            <DialogDescription>Update the institution's public profile information.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleUpdateProfile} className="grid grid-cols-2 gap-6 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="instituteName">Institute Name</Label>
                                <Input id="instituteName" name="instituteName" defaultValue={editingInstitution.profile?.instituteName || ""} required />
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

                            <div className="space-y-2">
                                <ImageUpload
                                    label="Logo"
                                    value={logoUrl}
                                    onChange={setLogoUrl}
                                    placeholder="Upload logo image..."
                                />
                            </div>
                            <div className="space-y-3 col-span-2 border p-4 rounded-xl bg-slate-50/50">
                                <div className="flex items-center justify-between border-b pb-2">
                                    <Label className="font-bold text-slate-800">Banner Images (Slideshow)</Label>
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={() => setBanners([...banners, ""])}
                                        className="h-8 border-pink-200 text-pink-600 hover:bg-pink-50 rounded-xl"
                                    >
                                        <Plus className="h-3 w-3 mr-1" /> Add Banner
                                    </Button>
                                </div>
                                {banners.length === 0 ? (
                                    <p className="text-xs text-muted-foreground text-center py-4">No banners uploaded. A default gradient banner will be shown.</p>
                                ) : (
                                    <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                                        {banners.map((b, i) => (
                                            <div key={i} className="flex gap-3 items-end p-2 rounded-lg bg-white border">
                                                <ImageUpload
                                                    label={`Banner #${i + 1}`}
                                                    value={b}
                                                    onChange={(val) => {
                                                        const updated = [...banners];
                                                        updated[i] = val;
                                                        setBanners(updated);
                                                    }}
                                                    placeholder="Upload banner image..."
                                                    className="flex-1"
                                                />
                                                <Button 
                                                    type="button" 
                                                    variant="ghost" 
                                                    size="icon" 
                                                    onClick={() => setBanners(banners.filter((_, idx) => idx !== i))}
                                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 h-10 w-10 rounded-lg"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="website">Website Link</Label>
                                <Input id="website" name="website" defaultValue={editingInstitution.profile?.website || ""} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="brochureUrl">Brochure Link</Label>
                                <Input id="brochureUrl" name="brochureUrl" defaultValue={editingInstitution.profile?.brochureUrl || ""} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="mode">Mode of Education</Label>
                                <Input id="mode" name="mode" defaultValue={editingInstitution.profile?.mode || "Online"} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="admissionDeadline">Admission Deadline</Label>
                                <Input id="admissionDeadline" name="admissionDeadline" defaultValue={editingInstitution.profile?.admissionDeadline || ""} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="accreditation">Accreditation</Label>
                                <Input id="accreditation" name="accreditation" defaultValue={editingInstitution.profile?.accreditation || ""} placeholder="E.g., NAAC A+ / UGC Approved" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="isPublished">Publish Status</Label>
                                <select 
                                    id="isPublished" 
                                    name="isPublished" 
                                    defaultValue={editingInstitution.profile?.isPublished ? "true" : "false"}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <option value="false">Hidden / Draft</option>
                                    <option value="true">Published</option>
                                </select>
                            </div>

                            <div className="col-span-2 space-y-2">
                                <Label htmlFor="description">Short Description</Label>
                                <Textarea id="description" name="description" defaultValue={editingInstitution.profile?.description || ""} className="h-20" />
                            </div>

                            <div className="col-span-2 space-y-6">
                                <div className="border-t pt-6">
                                    <h3 className="text-lg font-bold text-slate-900 mb-4">Interactive Detail Sections</h3>
                                    <Tabs defaultValue="rankings" className="w-full">
                                        <TabsList className="grid grid-cols-4 lg:grid-cols-7 h-auto p-1 bg-slate-100 rounded-xl mb-4 gap-1">
                                            <TabsTrigger value="rankings" className="text-xs py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 font-bold uppercase tracking-wider">Rankings</TabsTrigger>
                                            <TabsTrigger value="benefits" className="text-xs py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 font-bold uppercase tracking-wider">Benefits</TabsTrigger>
                                            <TabsTrigger value="partners" className="text-xs py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 font-bold uppercase tracking-wider">Partners</TabsTrigger>
                                            <TabsTrigger value="faq" className="text-xs py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 font-bold uppercase tracking-wider">FAQ</TabsTrigger>
                                            <TabsTrigger value="admission" className="text-xs py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 font-bold uppercase tracking-wider">Admission</TabsTrigger>
                                            <TabsTrigger value="fees" className="text-xs py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 font-bold uppercase tracking-wider">Courses & Fees</TabsTrigger>
                                            <TabsTrigger value="degree" className="text-xs py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 font-bold uppercase tracking-wider">Degree</TabsTrigger>
                                        </TabsList>
                                        
                                        <TabsContent value="rankings" className="space-y-4">
                                            <div className="flex items-center justify-between border-b pb-2">
                                                <h4 className="font-bold text-slate-800 text-sm">Rankings & Accreditations</h4>
                                                <Button 
                                                    type="button" 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => setRankings([...rankings, { source: "", rank: "", year: "" }])}
                                                    className="h-8 border-pink-200 text-pink-600 hover:bg-pink-50 rounded-xl"
                                                >
                                                    <Plus className="h-3 w-3 mr-1" /> Add Ranking
                                                </Button>
                                            </div>
                                            {rankings.length === 0 ? (
                                                <p className="text-xs text-muted-foreground text-center py-4">No rankings added yet.</p>
                                            ) : (
                                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                                                    {rankings.map((r, i) => (
                                                        <div key={i} className="flex gap-3 items-end p-3 rounded-xl border bg-slate-50/50">
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 flex-1">
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Source</Label>
                                                                    <Input 
                                                                        value={r.source || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...rankings];
                                                                            updated[i].source = e.target.value;
                                                                            setRankings(updated);
                                                                        }}
                                                                        placeholder="E.g., NIRF / Times Higher"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Rank</Label>
                                                                    <Input 
                                                                        value={r.rank || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...rankings];
                                                                            updated[i].rank = e.target.value;
                                                                            setRankings(updated);
                                                                        }}
                                                                        placeholder="E.g., Rank 45 / A++"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Year</Label>
                                                                    <Input 
                                                                        value={r.year || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...rankings];
                                                                            updated[i].year = e.target.value;
                                                                            setRankings(updated);
                                                                        }}
                                                                        placeholder="E.g., 2025"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <ImageUpload
                                                                        label="Accreditation Image / Badge"
                                                                        value={r.imageUrl || ""}
                                                                        onChange={(val) => {
                                                                            const updated = [...rankings];
                                                                            updated[i].imageUrl = val;
                                                                            setRankings(updated);
                                                                        }}
                                                                        placeholder="Upload badge..."
                                                                    />
                                                                </div>
                                                            </div>
                                                            <Button 
                                                                type="button" 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                onClick={() => setRankings(rankings.filter((_, idx) => idx !== i))}
                                                                className="text-red-500 hover:text-red-700 hover:bg-red-50 h-9 w-9 rounded-xl"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </TabsContent>
                                        
                                        <TabsContent value="benefits" className="space-y-4">
                                            <div className="flex items-center justify-between border-b pb-2">
                                                <h4 className="font-bold text-slate-800 text-sm">Why Choose Us (Benefits)</h4>
                                                <Button 
                                                    type="button" 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => setBenefits([...benefits, { title: "", description: "" }])}
                                                    className="h-8 border-pink-200 text-pink-600 hover:bg-pink-50 rounded-xl"
                                                >
                                                    <Plus className="h-3 w-3 mr-1" /> Add Benefit
                                                </Button>
                                            </div>
                                            {benefits.length === 0 ? (
                                                <p className="text-xs text-muted-foreground text-center py-4">No benefits added yet.</p>
                                            ) : (
                                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                                                    {benefits.map((b, i) => (
                                                        <div key={i} className="flex gap-3 items-start p-3 rounded-xl border bg-slate-50/50">
                                                            <div className="grid grid-cols-1 gap-2 flex-1">
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Benefit Title</Label>
                                                                    <Input 
                                                                        value={b.title || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...benefits];
                                                                            updated[i].title = e.target.value;
                                                                            setBenefits(updated);
                                                                        }}
                                                                        placeholder="E.g., World Class Faculty"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Description</Label>
                                                                    <Textarea 
                                                                        value={b.description || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...benefits];
                                                                            updated[i].description = e.target.value;
                                                                            setBenefits(updated);
                                                                        }}
                                                                        placeholder="E.g., Learn from industry leaders and academic pioneers."
                                                                        className="h-16 bg-white resize-none"
                                                                    />
                                                                </div>
                                                            </div>
                                                            <Button 
                                                                type="button" 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                onClick={() => setBenefits(benefits.filter((_, idx) => idx !== i))}
                                                                className="text-red-500 hover:text-red-700 hover:bg-red-50 h-9 w-9 rounded-xl mt-6"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </TabsContent>
                                        
                                        <TabsContent value="partners" className="space-y-4">
                                            <div className="flex items-center justify-between border-b pb-2">
                                                <h4 className="font-bold text-slate-800 text-sm">Hiring Partners</h4>
                                                <Button 
                                                    type="button" 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => setHiringPartners([...hiringPartners, { name: "", logo: "" }])}
                                                    className="h-8 border-pink-200 text-pink-600 hover:bg-pink-50 rounded-xl"
                                                >
                                                    <Plus className="h-3 w-3 mr-1" /> Add Partner
                                                </Button>
                                            </div>
                                            {hiringPartners.length === 0 ? (
                                                <p className="text-xs text-muted-foreground text-center py-4">No hiring partners added yet.</p>
                                            ) : (
                                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                                                    {hiringPartners.map((hp, i) => (
                                                        <div key={i} className="flex gap-3 items-end p-3 rounded-xl border bg-slate-50/50">
                                                            <div className="grid grid-cols-2 gap-3 flex-1">
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Partner Name</Label>
                                                                    <Input 
                                                                        value={hp.name || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...hiringPartners];
                                                                            updated[i].name = e.target.value;
                                                                            setHiringPartners(updated);
                                                                        }}
                                                                        placeholder="E.g., Google"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <ImageUpload
                                                                        label="Partner Logo"
                                                                        value={hp.logo || ""}
                                                                        onChange={(val) => {
                                                                            const updated = [...hiringPartners];
                                                                            updated[i].logo = val;
                                                                            setHiringPartners(updated);
                                                                        }}
                                                                        placeholder="Upload partner logo..."
                                                                    />
                                                                </div>
                                                            </div>
                                                            <Button 
                                                                type="button" 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                onClick={() => setHiringPartners(hiringPartners.filter((_, idx) => idx !== i))}
                                                                className="text-red-500 hover:text-red-700 hover:bg-red-50 h-9 w-9 rounded-xl"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </TabsContent>
                                        
                                        <TabsContent value="faq" className="space-y-4">
                                            <div className="flex items-center justify-between border-b pb-2">
                                                <h4 className="font-bold text-slate-800 text-sm">Frequently Asked Questions (FAQ)</h4>
                                                <Button 
                                                    type="button" 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => setFaq([...faq, { question: "", answer: "" }])}
                                                    className="h-8 border-pink-200 text-pink-600 hover:bg-pink-50 rounded-xl"
                                                >
                                                    <Plus className="h-3 w-3 mr-1" /> Add FAQ
                                                </Button>
                                            </div>
                                            {faq.length === 0 ? (
                                                <p className="text-xs text-muted-foreground text-center py-4">No FAQs added yet.</p>
                                            ) : (
                                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                                                    {faq.map((item, i) => (
                                                        <div key={i} className="flex gap-3 items-start p-3 rounded-xl border bg-slate-50/50">
                                                            <div className="grid grid-cols-1 gap-2 flex-1">
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Question</Label>
                                                                    <Input 
                                                                        value={item.question || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...faq];
                                                                            updated[i].question = e.target.value;
                                                                            setFaq(updated);
                                                                        }}
                                                                        placeholder="E.g., What is the course duration?"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Answer</Label>
                                                                    <Textarea 
                                                                        value={item.answer || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...faq];
                                                                            updated[i].answer = e.target.value;
                                                                            setFaq(updated);
                                                                        }}
                                                                        placeholder="E.g., It takes approximately 12 months to complete."
                                                                        className="h-16 bg-white resize-none"
                                                                    />
                                                                </div>
                                                            </div>
                                                            <Button 
                                                                type="button" 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                onClick={() => setFaq(faq.filter((_, idx) => idx !== i))}
                                                                className="text-red-500 hover:text-red-700 hover:bg-red-50 h-9 w-9 rounded-xl mt-6"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </TabsContent>
                                        
                                        <TabsContent value="admission" className="space-y-4">
                                            <div className="flex items-center justify-between border-b pb-2">
                                                <h4 className="font-bold text-slate-800 text-sm">Admission Steps</h4>
                                                <Button 
                                                    type="button" 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => setAdmissionProcess([...admissionProcess, { title: "", description: "" }])}
                                                    className="h-8 border-pink-200 text-pink-600 hover:bg-pink-50 rounded-xl"
                                                >
                                                    <Plus className="h-3 w-3 mr-1" /> Add Step
                                                </Button>
                                            </div>
                                            {admissionProcess.length === 0 ? (
                                                <p className="text-xs text-muted-foreground text-center py-4">No admission steps added yet.</p>
                                            ) : (
                                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                                                    {admissionProcess.map((step, i) => (
                                                        <div key={i} className="flex gap-3 items-start p-3 rounded-xl border bg-slate-50/50">
                                                            <div className="grid grid-cols-1 gap-2 flex-1">
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Step Title</Label>
                                                                    <Input 
                                                                        value={step.title || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...admissionProcess];
                                                                            updated[i].title = e.target.value;
                                                                            setAdmissionProcess(updated);
                                                                        }}
                                                                        placeholder="E.g., Fill online application"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Description</Label>
                                                                    <Textarea 
                                                                        value={step.description || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...admissionProcess];
                                                                            updated[i].description = e.target.value;
                                                                            setAdmissionProcess(updated);
                                                                        }}
                                                                        placeholder="E.g., Complete the registration form on our website."
                                                                        className="h-16 bg-white resize-none"
                                                                    />
                                                                </div>
                                                            </div>
                                                            <Button 
                                                                type="button" 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                onClick={() => setAdmissionProcess(admissionProcess.filter((_, idx) => idx !== i))}
                                                                className="text-red-500 hover:text-red-700 hover:bg-red-50 h-9 w-9 rounded-xl mt-6"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </TabsContent>
                                        
                                        <TabsContent value="fees" className="space-y-4">
                                            <div className="flex items-center justify-between border-b pb-2">
                                                <h4 className="font-bold text-slate-800 text-sm">Courses & Fees</h4>
                                                <Button 
                                                    type="button" 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => setFees([...fees, { program: "", amount: 0, details: "" }])}
                                                    className="h-8 border-pink-200 text-pink-600 hover:bg-pink-50 rounded-xl"
                                                >
                                                    <Plus className="h-3 w-3 mr-1" /> Add Fee Option
                                                </Button>
                                            </div>
                                            {fees.length === 0 ? (
                                                <p className="text-xs text-muted-foreground text-center py-4">No fee info added yet.</p>
                                            ) : (
                                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                                                    {fees.map((fee, i) => (
                                                        <div key={i} className="flex gap-3 items-end p-3 rounded-xl border bg-slate-50/50">
                                                            <div className="grid grid-cols-3 gap-3 flex-1">
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Program</Label>
                                                                    <Input 
                                                                        value={fee.program || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...fees];
                                                                            updated[i].program = e.target.value;
                                                                            setFees(updated);
                                                                        }}
                                                                        placeholder="E.g., MBA Online"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Amount (INR)</Label>
                                                                    <Input 
                                                                        type="number"
                                                                        value={fee.amount || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...fees];
                                                                            updated[i].amount = Number(e.target.value);
                                                                            setFees(updated);
                                                                        }}
                                                                        placeholder="E.g., 150000"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Details</Label>
                                                                    <Input 
                                                                        value={fee.details || ""} 
                                                                        onChange={(e) => {
                                                                            const updated = [...fees];
                                                                            updated[i].details = e.target.value;
                                                                            setFees(updated);
                                                                        }}
                                                                        placeholder="E.g., Paid in 4 installments"
                                                                        className="h-9 bg-white"
                                                                    />
                                                                </div>
                                                            </div>
                                                            <Button 
                                                                type="button" 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                onClick={() => setFees(fees.filter((_, idx) => idx !== i))}
                                                                className="text-red-500 hover:text-red-700 hover:bg-red-50 h-9 w-9 rounded-xl"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </TabsContent>
                                        
                                        <TabsContent value="degree" className="space-y-4">
                                            <div className="flex items-center justify-between border-b pb-2">
                                                <h4 className="font-bold text-slate-800 text-sm">Degree & Placements</h4>
                                            </div>
                                            <div className="grid grid-cols-1 gap-3 p-3 rounded-xl border bg-slate-50/50">
                                                <div className="space-y-1">
                                                    <ImageUpload
                                                        label="Certificate Image"
                                                        value={degreeCertificate.imageUrl || ""}
                                                        onChange={(val) => setDegreeCertificate({ ...degreeCertificate, imageUrl: val })}
                                                        placeholder="Upload certificate image..."
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Certificate Description</Label>
                                                    <Textarea 
                                                        value={degreeCertificate.description || ""} 
                                                        onChange={(e) => {
                                                            setDegreeCertificate({ ...degreeCertificate, description: e.target.value });
                                                        }}
                                                        placeholder="Description of the degree & accreditation."
                                                        className="h-16 bg-white resize-none"
                                                    />
                                                </div>
                                            </div>
                                        </TabsContent>
                                    </Tabs>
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