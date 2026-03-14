"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, Eye, EyeOff, FileText, Search, Loader2 } from "lucide-react";
import blogService, { type Blog } from "@/services/blog.service";
import { toast } from "sonner";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { resolveImageUrl } from "@/utils/image";

export default function AdminBlogPage() {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [filteredBlogs, setFilteredBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
    const [formData, setFormData] = useState({
        title: "",
        excerpt: "",
        content: "",
        category: "",
        author: "Admin",
        thumbnail: "",
        images: [] as string[],
        published: false
    });

    useEffect(() => {
        loadBlogs();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            const filtered = blogs.filter(blog =>
                blog.title.toLowerCase().includes(lowerQuery) ||
                blog.category.toLowerCase().includes(lowerQuery) ||
                blog.author.toLowerCase().includes(lowerQuery)
            );
            setFilteredBlogs(filtered);
        } else {
            setFilteredBlogs(blogs);
        }
    }, [searchQuery, blogs]);

    const loadBlogs = async () => {
        try {
            const data = await blogService.getAllBlogs();
            setBlogs(data);
            setFilteredBlogs(data);
        } catch (error) {
            toast.error("Failed to load blogs");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const blogData = {
                ...formData
            };

            if (editingBlog) {
                await blogService.updateBlog(editingBlog.id, blogData);
                toast.success("Blog updated successfully");
            } else {
                await blogService.createBlog(blogData);
                toast.success("Blog created successfully");
            }

            setIsDialogOpen(false);
            resetForm();
            loadBlogs();
        } catch (error) {
            toast.error("Failed to save blog");
        }
    };

    const handleEdit = (blog: Blog) => {
        setEditingBlog(blog);
        setFormData({
            title: blog.title,
            excerpt: blog.excerpt,
            content: blog.content,
            category: blog.category,
            author: blog.author,
            thumbnail: blog.thumbnail || "",
            images: blog.images || [],
            published: blog.published
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this blog?')) return;

        try {
            await blogService.deleteBlog(id);
            toast.success("Blog deleted successfully");
            loadBlogs();
        } catch (error) {
            toast.error("Failed to delete blog");
        }
    };

    const handleTogglePublish = async (id: string) => {
        try {
            await blogService.togglePublish(id);
            toast.success("Blog status updated");
            loadBlogs();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const resetForm = () => {
        setEditingBlog(null);
        setFormData({
            title: "",
            excerpt: "",
            content: "",
            category: "",
            author: "Admin",
            thumbnail: "",
            images: [],
            published: false
        });
    };

    const handleAddGalleryImage = (url: string) => {
        setFormData(prev => ({
            ...prev,
            images: [...prev.images, url]
        }));
    };

    const handleRemoveGalleryImage = (idx: number) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== idx)
        }));
    };

    return (
        <div className="p-6 lg:p-10 space-y-8 bg-gray-50/30 min-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Blog Management</h1>
                    <p className="text-muted-foreground mt-1 font-medium">Create and manage your educational articles.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2 bg-primary hover:bg-primary/90 font-bold px-6 h-11 shadow-lg shadow-primary/20 rounded-xl">
                            <Plus className="h-4 w-4" />
                            New Blog Post
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto rounded-2xl border-none shadow-2xl">
                        <DialogHeader className="pb-4 border-b">
                            <DialogTitle className="text-2xl font-black text-primary">{editingBlog ? 'Edit Blog Post' : 'Create Blog Post'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-8 py-6">
                            <div className="grid gap-8 md:grid-cols-2">
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Title *</Label>
                                        <Input
                                            required
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            placeholder="Enter blog title"
                                            className="font-bold text-lg h-12 rounded-xl focus:ring-accent"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Category *</Label>
                                        <Input
                                            required
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            placeholder="e.g., Development, Education"
                                            className="font-bold rounded-xl h-11"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Excerpt *</Label>
                                        <Textarea
                                            required
                                            value={formData.excerpt}
                                            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                                            placeholder="Catchy summary for the blog listing..."
                                            rows={3}
                                            className="font-medium rounded-xl resize-none"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <ImageUpload
                                        label="Thumbnail Image *"
                                        hint="Recommended: 1280x720 (16:9)"
                                        value={formData.thumbnail}
                                        onChange={(val) => setFormData({ ...formData, thumbnail: val })}
                                        placeholder="Upload primary blog image"
                                    />

                                    <div className="space-y-4">
                                        <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Content Gallery</Label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {formData.images.map((img, idx) => (
                                                <div key={idx} className="relative aspect-square rounded-xl bg-gray-100 group overflow-hidden border">
                                                    <Image
                                                        src={resolveImageUrl(img)}
                                                        alt={`Gallery ${idx}`}
                                                        className="w-full h-full object-cover"
                                                        width={100}
                                                        height={100}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveGalleryImage(idx)}
                                                        className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            ))}
                                            <div className="aspect-square relative">
                                                <ImageUpload
                                                    label=""
                                                    value=""
                                                    onChange={handleAddGalleryImage}
                                                    placeholder="Add..."
                                                    className="h-full w-full [&>label]:hidden [&>div]:h-full [&>div>div]:hidden [&>div>input+button]:w-full [&>div>input+button]:h-full [&>div>input+button]:border-dashed [&>div>input+button]:border-2"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Full Content * (Markdown Supported)</Label>
                                <Textarea
                                    required
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    placeholder="Write your article here..."
                                    rows={12}
                                    className="font-medium rounded-xl font-mono text-sm leading-relaxed"
                                />
                            </div>

                            <div className="flex items-center justify-between pt-6 border-t">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="published"
                                        checked={formData.published}
                                        onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                                        className="h-5 w-5 rounded-md border-gray-300 text-primary focus:ring-primary"
                                    />
                                    <Label htmlFor="published" className="font-bold text-gray-700 cursor-pointer">Publish this article immediately</Label>
                                </div>
                                <div className="flex gap-3">
                                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-xl px-6 h-11 font-bold">
                                        Cancel
                                    </Button>
                                    <Button type="submit" className="bg-primary hover:bg-primary/90 font-black px-10 h-11 shadow-lg shadow-primary/20 rounded-xl">
                                        {editingBlog ? 'Update Article' : 'Publish Article'}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="border-none shadow-sm rounded-2xl bg-white hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-400">Total Blogs</CardTitle>
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <FileText className="h-4 w-4 text-blue-600" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-primary">{blogs.length}</div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm rounded-2xl bg-white hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-400">Published</CardTitle>
                        <div className="p-2 bg-emerald-50 rounded-lg">
                            <Eye className="h-4 w-4 text-emerald-600" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-primary">{blogs.filter(b => b.published).length}</div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm rounded-2xl bg-white hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-400">Drafts</CardTitle>
                        <div className="p-2 bg-orange-50 rounded-lg">
                            <EyeOff className="h-4 w-4 text-orange-600" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-primary">{blogs.filter(b => !b.published).length}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Blog Table */}
            <Card className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
                <CardHeader className="pb-4 border-b">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-xl font-black text-[#0F172A]">Published Content</CardTitle>
                        <div className="relative flex-1 max-w-sm ml-auto">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search articles..."
                                className="pl-10 h-11 bg-gray-50 border-none rounded-xl"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="text-center py-20 text-gray-400 font-medium flex flex-col items-center gap-4">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            <span>Fetching your articles...</span>
                        </div>
                    ) : filteredBlogs.length === 0 ? (
                        <div className="text-center py-20 text-gray-400 italic">
                            {searchQuery ? "No articles match your criteria." : "Your feed is empty. Start writing today!"}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-gray-50/50">
                                    <TableRow>
                                        <TableHead className="font-bold text-gray-400 h-12">ARTICLE</TableHead>
                                        <TableHead className="font-bold text-gray-400">CATEGORY</TableHead>
                                        <TableHead className="font-bold text-gray-400">AUTHOR</TableHead>
                                        <TableHead className="font-bold text-gray-400">STATUS</TableHead>
                                        <TableHead className="font-bold text-gray-400">CREATED</TableHead>
                                        <TableHead className="text-right font-bold text-gray-400 pr-6">ACTIONS</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredBlogs.map((blog) => (
                                        <TableRow key={blog.id} className="hover:bg-gray-50/50 transition-colors border-b last:border-0">
                                            <TableCell className="font-bold text-primary max-w-md">
                                                <div className="flex items-center gap-4 py-2">
                                                    {blog.thumbnail && (
                                                        <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                                                            <Image
                                                                src={resolveImageUrl(blog.thumbnail)}
                                                                alt={blog.title}
                                                                className="w-full h-full object-cover"
                                                                width={40}
                                                                height={40}
                                                            />
                                                        </div>
                                                    )}
                                                    <span className="truncate">{blog.title}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="px-3 py-1 text-[10px] rounded-full bg-blue-50 text-blue-700 font-black uppercase tracking-wider">
                                                    {blog.category}
                                                </span>
                                            </TableCell>
                                            <TableCell className="font-medium text-gray-600">{blog.author}</TableCell>
                                            <TableCell>
                                                <button
                                                    onClick={() => handleTogglePublish(blog.id)}
                                                    className={`px-3 py-1 text-[10px] rounded-full font-black uppercase tracking-wider transition-all hover:scale-105 ${blog.published
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                                        : 'bg-orange-50 text-orange-700 border border-orange-100'
                                                        }`}
                                                >
                                                    {blog.published ? 'Published' : 'Draft'}
                                                </button>
                                            </TableCell>
                                            <TableCell className="text-sm text-gray-500 font-medium">
                                                {new Date(blog.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </TableCell>
                                            <TableCell className="pr-6">
                                                <div className="flex gap-2 justify-end">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-9 w-9 text-gray-400 hover:text-primary hover:bg-gray-100 rounded-lg"
                                                        onClick={() => handleEdit(blog)}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-9 w-9 text-gray-400 hover:text-destructive hover:bg-destructive/5 rounded-lg"
                                                        onClick={() => handleDelete(blog.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}