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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
        published: false,
        seoTitle: "",
        seoDescription: ""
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
            published: blog.published,
            seoTitle: blog.seoTitle || "",
            seoDescription: blog.seoDescription || ""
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
            published: false,
            seoTitle: "",
            seoDescription: ""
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
                    <h1 className="text-3xl font-black text-[#0F172A] tracking-tight text-gradient bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">Blog Management</h1>
                    <p className="text-muted-foreground mt-1 font-medium italic">Empowering your content strategy with SEO-optimized articles.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2 bg-primary hover:bg-primary/90 font-black px-6 h-12 shadow-xl shadow-primary/20 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98]">
                            <Plus className="h-5 w-5" />
                            New Blog Post
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden flex flex-col p-0 rounded-3xl border-none shadow-2xl">
                        <DialogHeader className="p-8 border-b bg-gray-50/50">
                            <div className="flex items-center justify-between">
                                <DialogTitle className="text-3xl font-black text-primary tracking-tight">
                                    {editingBlog ? 'Edit Blog Post' : 'Create Blog Post'}
                                </DialogTitle>
                            </div>
                        </DialogHeader>
                        
                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
                            <Tabs defaultValue="content" className="w-full">
                                <div className="px-8 pt-4 border-b bg-white sticky top-0 z-10">
                                    <TabsList className="bg-transparent border-none gap-8 h-12">
                                        <TabsTrigger value="content" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-primary rounded-none font-black text-lg px-0 pb-2 transition-all">
                                            Main Content
                                        </TabsTrigger>
                                        <TabsTrigger value="seo" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-primary rounded-none font-black text-lg px-0 pb-2 transition-all">
                                            SEO Optimization
                                        </TabsTrigger>
                                        <TabsTrigger value="media" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-primary rounded-none font-black text-lg px-0 pb-2 transition-all">
                                            Media Assets
                                        </TabsTrigger>
                                    </TabsList>
                                </div>

                                <div className="p-8">
                                    <TabsContent value="content" className="mt-0 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                        <div className="grid gap-8 md:grid-cols-2">
                                            <div className="space-y-6">
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-xs font-black uppercase tracking-widest text-[#64748B]">Article Title *</Label>
                                                        <span className="text-[10px] text-muted-foreground font-bold">Max 100 characters</span>
                                                    </div>
                                                    <Input
                                                        required
                                                        value={formData.title}
                                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                        placeholder="e.g., The Future of AI in Education"
                                                        className="font-bold text-xl h-14 rounded-2xl border-gray-100 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all"
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <Label className="text-xs font-black uppercase tracking-widest text-[#64748B]">Category *</Label>
                                                    <Input
                                                        required
                                                        value={formData.category}
                                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                                        placeholder="e.g., Development, Pedagogy"
                                                        className="font-bold rounded-2xl h-12 border-gray-100"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-xs font-black uppercase tracking-widest text-[#64748B]">Excerpt *</Label>
                                                        <span className="text-[10px] text-muted-foreground font-bold">Engaging summary</span>
                                                    </div>
                                                    <Textarea
                                                        required
                                                        value={formData.excerpt}
                                                        onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                                                        placeholder="A brief summary that hooks the reader..."
                                                        rows={4}
                                                        className="font-medium rounded-2xl resize-none border-gray-100 leading-relaxed"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <Label className="text-xs font-black uppercase tracking-widest text-[#64748B]">Main Content * (Markdown Ready)</Label>
                                                <div className="flex gap-4 text-[10px] items-center text-primary font-bold">
                                                    <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> Preview</span>
                                                    <span className="bg-primary/5 px-2 py-0.5 rounded-full">Pro Tip: Use # for headings</span>
                                                </div>
                                            </div>
                                            <Textarea
                                                required
                                                value={formData.content}
                                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                                placeholder="Start your masterpiece here..."
                                                rows={15}
                                                className="font-medium rounded-2xl font-mono text-sm leading-relaxed border-gray-100 bg-gray-50/30 p-6 min-h-[400px] focus:bg-white transition-all shadow-inner"
                                            />
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="seo" className="mt-0 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                        <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100/50 space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-blue-100 rounded-xl">
                                                    <Search className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <div>
                                                    <h3 className="font-black text-blue-900">SEO Best Practices</h3>
                                                    <p className="text-xs text-blue-700 font-medium">Higher visibility starts with great metadata. Fill these in for better search rankings.</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid gap-8">
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <Label className="text-xs font-black uppercase tracking-widest text-[#64748B]">SEO Meta Title</Label>
                                                    <span className={`text-[10px] font-bold ${formData.seoTitle.length > 60 ? 'text-destructive' : 'text-emerald-600'}`}>
                                                        {formData.seoTitle.length}/60 characters
                                                    </span>
                                                </div>
                                                <Input
                                                    value={formData.seoTitle}
                                                    onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                                                    placeholder="Target keyword focused title..."
                                                    className="font-bold text-lg h-14 rounded-2xl border-gray-100"
                                                />
                                                <p className="text-[10px] text-muted-foreground italic pl-1">If left blank, the Main Title will be used.</p>
                                            </div>

                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <Label className="text-xs font-black uppercase tracking-widest text-[#64748B]">SEO Meta Description</Label>
                                                    <span className={`text-[10px] font-bold ${formData.seoDescription.length > 160 ? 'text-destructive' : 'text-emerald-600'}`}>
                                                        {formData.seoDescription.length}/160 characters
                                                    </span>
                                                </div>
                                                <Textarea
                                                    value={formData.seoDescription}
                                                    onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                                                    placeholder="A concise description of the post for Google search results..."
                                                    rows={4}
                                                    className="font-medium rounded-2xl resize-none border-gray-100 bg-gray-50/30"
                                                />
                                                <p className="text-[10px] text-muted-foreground italic pl-1">Summarize the article within 160 characters to avoid truncation in search results.</p>
                                            </div>
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="media" className="mt-0 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                        <div className="grid gap-12 md:grid-cols-2">
                                            <div className="space-y-4">
                                                <ImageUpload
                                                    label="Pillar Thumbnail *"
                                                    hint="High quality: 1200x630 (OG Image size)"
                                                    value={formData.thumbnail}
                                                    onChange={(val) => setFormData({ ...formData, thumbnail: val })}
                                                    placeholder="Choose your featured image"
                                                    className="[&>div:last-child]:h-64 [&>div:last-child]:rounded-3xl"
                                                />
                                            </div>

                                            <div className="space-y-6">
                                                <div className="flex items-center justify-between">
                                                    <Label className="text-xs font-black uppercase tracking-widest text-[#64748B]">Supporting Gallery</Label>
                                                    <span className="text-[10px] text-muted-foreground font-bold">{formData.images.length} items added</span>
                                                </div>
                                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                                                    {formData.images.map((img, idx) => (
                                                        <div key={idx} className="relative aspect-square rounded-2xl bg-gray-100 group overflow-hidden border-2 border-transparent hover:border-primary transition-all shadow-sm">
                                                            <Image
                                                                src={resolveImageUrl(img)}
                                                                alt={`Gallery ${idx}`}
                                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                                width={200}
                                                                height={200}
                                                            />
                                                            <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRemoveGalleryImage(idx)}
                                                                    className="w-full flex items-center justify-center gap-2 py-1.5 bg-destructive rounded-lg text-white text-[10px] font-black"
                                                                >
                                                                    <Trash2 className="w-3 h-3" /> REMOVE
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <div className="aspect-square relative">
                                                        <ImageUpload
                                                            label=""
                                                            value=""
                                                            onChange={handleAddGalleryImage}
                                                            placeholder="Add..."
                                                            className="h-full w-full [&>label]:hidden [&>div:first-of-type]:hidden [&>div:last-child]:h-full [&>div:last-child]:rounded-2xl [&>div:last-child]:border-dashed [&>div:last-child]:border-4 [&>div:last-child]:bg-gray-50/50"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </TabsContent>
                                </div>
                            </Tabs>

                            <div className="flex items-center justify-between p-8 border-t bg-gray-50/50 sticky bottom-0 z-10">
                                <div className="flex items-center gap-4 bg-white p-3 pr-5 rounded-2xl border shadow-sm">
                                    <input
                                        type="checkbox"
                                        id="published"
                                        checked={formData.published}
                                        onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                                        className="h-6 w-6 rounded-lg border-gray-300 text-primary focus:ring-primary cursor-pointer transition-all"
                                    />
                                    <div className="flex flex-col">
                                        <Label htmlFor="published" className="font-black text-gray-900 cursor-pointer">Published</Label>
                                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">Visible to public</span>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-2xl px-8 h-14 font-black text-gray-500 hover:text-gray-900 transition-all">
                                        Discard
                                    </Button>
                                    <Button type="submit" className="bg-primary hover:bg-primary/90 font-black px-12 h-14 shadow-2xl shadow-primary/30 rounded-2xl transition-all hover:scale-[1.05] active:scale-[0.95] text-lg">
                                        {editingBlog ? 'Update Article' : 'Launch Post'}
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