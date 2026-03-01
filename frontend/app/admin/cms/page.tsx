"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Plus, FileText, Edit, Trash, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import adminService from "@/services/admin.service";
import Link from "next/link";

interface CmsPage {
    id: string;
    title: string;
    slug: string;
    content: string;
    status?: string;
    updatedAt: string;
}

export default function CmsPage() {
    const [pages, setPages] = useState<CmsPage[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [newPage, setNewPage] = useState({ title: "", slug: "", content: "" });

    useEffect(() => {
        fetchPages();
    }, []);

    const fetchPages = async () => {
        try {
            const data = await adminService.getCmsPages();
            setPages(data);
        } catch (error) {
            console.error("Failed to fetch CMS pages", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreatePage = async () => {
        if (!newPage.title || !newPage.slug) {
            toast.error("Title and Slug are required");
            return;
        }
        try {
            setIsSaving(true);
            await adminService.createCmsPage(newPage);
            toast.success("Page created successfully");
            setIsDialogOpen(false);
            setNewPage({ title: "", slug: "", content: "" });
            fetchPages();
        } catch (error) {
            console.error("Failed to create page", error);
            toast.error("Failed to create page");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure? This page will be permanently deleted.")) return;
        try {
            await adminService.deleteCmsPage(id);
            toast.success("Page deleted");
            fetchPages();
        } catch (error) {
            console.error("Failed to delete page", error);
            toast.error("Failed to delete page");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F172A]">CMS & Pages</h1>
                    <p className="text-muted-foreground mt-2">Manage static content, SEO, and legal pages.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/admin/cms/landing-page">
                        <Button variant="outline" className="gap-2 border-primary/20 text-primary hover:bg-primary/5">
                            <ExternalLink className="h-4 w-4" />
                            Landing Page CMS
                        </Button>
                    </Link>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="gap-2 bg-[#2D2B5A] hover:bg-[#1E1B4B]">
                                <Plus className="h-4 w-4" />
                                Create Page
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Create New Page</DialogTitle>
                                <DialogDescription>Add a new static page to the website.</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="title">Page Title</Label>
                                        <Input
                                            id="title"
                                            placeholder="e.g. About Us"
                                            value={newPage.title}
                                            onChange={(e) => setNewPage({ ...newPage, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="slug">Slug (URL)</Label>
                                        <Input
                                            id="slug"
                                            placeholder="e.g. about-us"
                                            value={newPage.slug}
                                            onChange={(e) => setNewPage({ ...newPage, slug: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="content">Content (HTML/Markdown)</Label>
                                    <Textarea
                                        id="content"
                                        className="min-h-[200px] font-mono"
                                        placeholder="<p>Page content goes here...</p>"
                                        value={newPage.content}
                                        onChange={(e) => setNewPage({ ...newPage, content: e.target.value })}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                                <Button onClick={handleCreatePage} disabled={isSaving}>
                                    {isSaving ? "Creating..." : "Create Page"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <Card>
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input type="search" placeholder="Search pages..." className="pl-8" />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Slug</TableHead>
                                <TableHead>Last Updated</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow><TableCell colSpan={4} className="text-center h-24">Loading pages...</TableCell></TableRow>
                            ) : pages.length === 0 ? (
                                <TableRow><TableCell colSpan={4} className="text-center h-24">No pages found.</TableCell></TableRow>
                            ) : (
                                pages.map((page) => (
                                    <TableRow key={page.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-4 w-4 text-purple-600" />
                                                {page.title}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground font-mono text-xs">/{page.slug}</TableCell>
                                        <TableCell>{new Date(page.updatedAt).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDelete(page.id)}>
                                                <Trash className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
