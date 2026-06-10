"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import adminService from "@/services/admin.service";
import { Layout, Plus, Save, Trash, HelpCircle, Users, Loader2, Video } from "lucide-react";
import { ImageUpload } from "@/components/admin/ImageUpload";

interface FAQ {
    q: string;
    a: string;
}

interface Partner {
    name: string;
    logo: string;
}

interface PromoVideo {
    title: string;
    description: string;
    url: string;
    source: string;
}

export default function LandingPageCMS() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Settings state
    const [logoUrl, setLogoUrl] = useState("");
    const [heroHeading, setHeroHeading] = useState("");
    const [heroText, setHeroText] = useState("");
    const [partners, setPartners] = useState<Partner[]>([]);
    const [faqs, setFaqs] = useState<FAQ[]>([]);
    const [promoVideos, setPromoVideos] = useState<PromoVideo[]>([]);

    useEffect(() => {
        fetchSettings();
    }, []);

    async function fetchSettings() {
        setIsLoading(true);
        try {
            const settings = await adminService.getLandingSettings();
            setLogoUrl(settings.LANDING_LOGO_URL || "");
            setHeroHeading(settings.LANDING_HERO_HEADING || "");
            setHeroText(settings.LANDING_HERO_TEXT || "");

            if (settings.LANDING_PARTNERS) {
                try {
                    // Attempt to fix malformed JSON that might use single quotes
                    const partnersString = settings.LANDING_PARTNERS.replace(/'/g, '"');
                    setPartners(JSON.parse(partnersString) || []);
                } catch (e) {
                    console.error("Failed to parse partners", e);
                    setPartners([]);
                }
            }

            if (settings.LANDING_FAQS) {
                try {
                    // Attempt to fix malformed JSON that might use single quotes
                    const faqsString = settings.LANDING_FAQS.replace(/'/g, '"');
                    setFaqs(JSON.parse(faqsString) || []);
                } catch (e) {
                    console.error("Failed to parse faqs", e);
                    setFaqs([]);
                }
            }

            if (settings.LANDING_PROMO_VIDEOS) {
                try {
                    const promoString = settings.LANDING_PROMO_VIDEOS.replace(/'/g, '"');
                    setPromoVideos(JSON.parse(promoString) || []);
                } catch (e) {
                    console.error("Failed to parse promo videos", e);
                    setPromoVideos([]);
                }
            }
        } catch (error) {
            console.error("Failed to fetch landing settings", error);
            toast.error("Failed to load settings");
        } finally {
            setIsLoading(false);
        }
    }

    const handleSaveGeneral = async () => {
        setIsSaving(true);
        try {
            await Promise.all([
                adminService.updateLandingSetting('LANDING_LOGO_URL', logoUrl),
                adminService.updateLandingSetting('LANDING_HERO_HEADING', heroHeading),
                adminService.updateLandingSetting('LANDING_HERO_TEXT', heroText)
            ]);
            toast.success("General settings saved");
        } catch {
            toast.error("Failed to save general settings");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSavePartners = async () => {
        setIsSaving(true);
        try {
            await adminService.updateLandingSetting('LANDING_PARTNERS', JSON.stringify(partners));
            toast.success("Partners updated");
        } catch {
            toast.error("Failed to update partners");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveFaqs = async () => {
        setIsSaving(true);
        try {
            await adminService.updateLandingSetting('LANDING_FAQS', JSON.stringify(faqs));
            toast.success("FAQs updated");
        } catch {
            toast.error("Failed to update FAQs");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSavePromoVideos = async () => {
        setIsSaving(true);
        try {
            await adminService.updateLandingSetting('LANDING_PROMO_VIDEOS', JSON.stringify(promoVideos));
            toast.success("Promo videos updated");
        } catch {
            toast.error("Failed to update promo videos");
        } finally {
            setIsSaving(false);
        }
    };

    const addFAQ = () => setFaqs([...faqs, { q: "", a: "" }]);
    const removeFAQ = (index: number) => setFaqs(faqs.filter((_, i) => i !== index));
    const updateFAQ = (index: number, field: keyof FAQ, value: string) => {
        const newFaqs = [...faqs];
        newFaqs[index][field] = value;
        setFaqs(newFaqs);
    };

    const addPromoVideo = () => setPromoVideos([...promoVideos, { title: "", description: "", url: "", source: "" }]);
    const removePromoVideo = (index: number) => setPromoVideos(promoVideos.filter((_, i) => i !== index));
    const updatePromoVideo = (index: number, field: keyof PromoVideo, value: string) => {
        const newVideos = [...promoVideos];
        newVideos[index][field] = value;
        setPromoVideos(newVideos);
    };

    const addPartner = () => setPartners([...partners, { name: "", logo: "" }]);
    const removePartner = (index: number) => setPartners(partners.filter((_, i) => i !== index));
    const updatePartner = (index: number, field: keyof Partner, value: string) => {
        const newPartners = [...partners];
        newPartners[index][field] = value;
        setPartners(newPartners);
    };

    if (isLoading) {
        return <div className="p-8 text-center text-muted-foreground flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span>Loading Landing Page Settings...</span>
        </div>;
    }

    return (
        <div className="space-y-8 p-6 lg:p-8 bg-gray-50/50 min-h-screen">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Landing Page CMS</h1>
                    <p className="text-muted-foreground mt-1 font-medium text-sm">Manage your landing page content and brand assets.</p>
                </div>
                <Button variant="outline" size="sm" onClick={fetchSettings} disabled={isSaving} className="shadow-sm rounded-lg">
                    Refresh Data
                </Button>
            </div>

            <Tabs defaultValue="hero" className="space-y-6">
                <TabsList className="bg-white border border-gray-200 p-1 h-12 shadow-sm rounded-xl">
                    <TabsTrigger value="hero" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white font-bold px-6">
                        <Layout className="w-4 h-4 mr-2" /> Hero & Logo
                    </TabsTrigger>
                    <TabsTrigger value="partners" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white font-bold px-6">
                        <Users className="w-4 h-4 mr-2" /> Partners
                    </TabsTrigger>
                    <TabsTrigger value="promo-videos" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white font-bold px-6">
                        <Video className="w-4 h-4 mr-2" /> Promo Videos
                    </TabsTrigger>
                    <TabsTrigger value="faqs" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white font-bold px-6">
                        <HelpCircle className="w-4 h-4 mr-2" /> FAQs
                    </TabsTrigger>
                </TabsList>

                {/* Hero Section */}
                <TabsContent value="hero">
                    <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
                        <CardHeader className="bg-white border-b border-gray-50 py-6">
                            <CardTitle className="text-xl font-black text-[#0F172A]">Hero & Brand Identity</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-8">
                            <div className="grid gap-8 md:grid-cols-2">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="logoUrl" className="text-xs font-bold uppercase tracking-wider text-gray-400">Main Brand Logo</Label>
                                        <Input
                                            id="logoUrl"
                                            value={logoUrl}
                                            onChange={(e) => setLogoUrl(e.target.value)}
                                            placeholder="/logo.png"
                                            className="font-medium border-gray-200 rounded-lg h-11"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="heading" className="text-xs font-bold uppercase tracking-wider text-gray-400">Hero Heading</Label>
                                        <Input
                                            id="heading"
                                            value={heroHeading}
                                            onChange={(e) => setHeroHeading(e.target.value)}
                                            className="font-black text-lg text-primary border-gray-200 rounded-lg h-11"
                                            placeholder="Enter main headline..."
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="text" className="text-xs font-bold uppercase tracking-wider text-gray-400">Hero Subtext</Label>
                                <Textarea
                                    id="text"
                                    rows={4}
                                    value={heroText}
                                    onChange={(e) => setHeroText(e.target.value)}
                                    className="font-medium leading-relaxed border-gray-200 rounded-lg"
                                    placeholder="Describe your platform..."
                                />
                            </div>
                            <div className="pt-4">
                                <Button
                                    onClick={handleSaveGeneral}
                                    disabled={isSaving}
                                    className="bg-primary hover:bg-primary/90 font-bold px-8 h-12 shadow-lg shadow-primary/20 rounded-xl"
                                >
                                    <Save className="w-4 h-4 mr-2" /> {isSaving ? "Saving..." : "Save General Settings"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Partners Section */}
                <TabsContent value="partners">
                    <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
                        <CardHeader className="bg-white border-b border-gray-50 flex flex-row items-center justify-between py-6">
                            <CardTitle className="text-xl font-black text-[#0F172A]">Manage Partners</CardTitle>
                            <Button onClick={addPartner} size="sm" className="gap-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg">
                                <Plus className="w-4 h-4" /> Add Partner
                            </Button>
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="grid gap-6">
                                {partners.length === 0 && (
                                    <div className="text-center py-12 border-2 border-dashed rounded-2xl border-gray-100 italic text-muted-foreground">
                                        No partners added yet. Click &apos;Add Partner&apos; to start.
                                    </div>
                                )}
                                {partners.map((partner, idx) => (
                                    <div key={idx} className="flex gap-6 p-6 bg-white border border-gray-100 rounded-2xl items-start group transition-all hover:border-emerald-200 hover:shadow-md relative">
                                        <div className="flex-1 grid md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-bold uppercase text-gray-400">Partner Name</Label>
                                                <Input
                                                    value={partner.name}
                                                    onChange={(e) => updatePartner(idx, 'name', e.target.value)}
                                                    placeholder="e.g. Google"
                                                    className="font-bold text-sm border-gray-200 rounded-lg h-10"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <ImageUpload
                                                    label="Partner Logo URL"
                                                    value={partner.logo}
                                                    onChange={(val) => updatePartner(idx, 'logo', val)}
                                                    placeholder="/partners/logo.svg"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-center gap-3 pt-4">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-gray-400 hover:text-destructive hover:bg-destructive/5 rounded-full"
                                                onClick={() => removePartner(idx)}
                                            >
                                                <Trash className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 border-t border-gray-100 pt-8">
                                <Button
                                    onClick={handleSavePartners}
                                    disabled={isSaving}
                                    className="bg-emerald-600 hover:bg-emerald-700 font-bold px-10 h-12 shadow-lg shadow-emerald-500/20 rounded-xl"
                                >
                                    <Save className="w-4 h-4 mr-2" /> {isSaving ? "Updating..." : "Update Partner List"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Promo Videos Section */}
                <TabsContent value="promo-videos">
                    <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
                        <CardHeader className="bg-white border-b border-gray-50 flex flex-row items-center justify-between py-6">
                            <CardTitle className="text-xl font-black text-[#0F172A]">Promo Video Strip</CardTitle>
                            <Button onClick={addPromoVideo} size="sm" className="gap-2 bg-slate-900 hover:bg-slate-800 rounded-lg">
                                <Plus className="w-4 h-4" /> Add Video
                            </Button>
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="space-y-6">
                                {promoVideos.length === 0 && (
                                    <div className="text-center py-12 border-2 border-dashed rounded-2xl border-gray-100 italic text-muted-foreground">
                                        No promo videos yet. Add Instagram reels or YouTube links here.
                                    </div>
                                )}
                                {promoVideos.map((video, idx) => (
                                    <div key={idx} className="p-6 bg-white border border-gray-100 rounded-2xl space-y-4 group transition-all hover:border-slate-200 hover:shadow-md relative">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest bg-slate-50 px-3 py-1 rounded-full">Video #{idx + 1}</span>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 text-gray-400 hover:text-destructive hover:bg-destructive/5 rounded-lg"
                                                onClick={() => removePromoVideo(idx)}
                                            >
                                                <Trash className="w-3.5 h-3.5 mr-1" /> Delete
                                            </Button>
                                        </div>
                                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold text-gray-500">Title</Label>
                                                <Input
                                                    value={video.title}
                                                    onChange={(e) => updatePromoVideo(idx, 'title', e.target.value)}
                                                    className="font-bold border-gray-200 focus:border-slate-200 rounded-lg h-11"
                                                    placeholder="Campus reel, YouTube teaser..."
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold text-gray-500">Short Description</Label>
                                                <Textarea
                                                    value={video.description}
                                                    onChange={(e) => updatePromoVideo(idx, 'description', e.target.value)}
                                                    className="font-medium border-gray-200 focus:border-slate-200 rounded-lg min-h-[2.75rem]"
                                                    placeholder="Tell viewers what this clip shows..."
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold text-gray-500">Source</Label>
                                                <Input
                                                    value={video.source}
                                                    onChange={(e) => updatePromoVideo(idx, 'source', e.target.value)}
                                                    className="font-bold border-gray-200 focus:border-slate-200 rounded-lg h-11"
                                                    placeholder="Instagram Reel / YouTube / Short"
                                                />
                                            </div>
                                            <div className="space-y-2 md:col-span-2 xl:col-span-1">
                                                <Label className="text-xs font-bold text-gray-500">Video URL</Label>
                                                <Input
                                                    value={video.url}
                                                    onChange={(e) => updatePromoVideo(idx, 'url', e.target.value)}
                                                    className="font-medium border-gray-200 rounded-lg h-11"
                                                    placeholder="https://www.instagram.com/reel/... or https://youtu.be/..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 border-t border-gray-100 pt-8">
                                <Button
                                    onClick={handleSavePromoVideos}
                                    disabled={isSaving}
                                    className="bg-slate-900 hover:bg-slate-800 font-bold px-10 h-12 shadow-lg shadow-slate-500/20 rounded-xl"
                                >
                                    <Save className="w-4 h-4 mr-2" /> {isSaving ? "Updating..." : "Update Promo Videos"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* FAQs Section */}
                <TabsContent value="faqs">
                    <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
                        <CardHeader className="bg-white border-b border-gray-50 flex flex-row items-center justify-between py-6">
                            <CardTitle className="text-xl font-black text-[#0F172A]">Frequently Asked Questions</CardTitle>
                            <Button onClick={addFAQ} size="sm" className="gap-2 bg-purple-600 hover:bg-purple-700 rounded-lg">
                                <Plus className="w-4 h-4" /> Add FAQ
                            </Button>
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="space-y-6">
                                {faqs.length === 0 && (
                                    <div className="text-center py-12 border-2 border-dashed rounded-2xl border-gray-100 italic text-muted-foreground">
                                        No FAQs added. Click &apos;Add FAQ&apos; to start.
                                    </div>
                                )}
                                {faqs.map((faq, idx) => (
                                    <div key={idx} className="p-6 bg-white border border-gray-100 rounded-2xl space-y-4 group transition-all hover:border-purple-200 hover:shadow-md relative">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] font-black uppercase text-purple-600 tracking-widest bg-purple-50 px-3 py-1 rounded-full">FAQ Item #{idx + 1}</span>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 text-gray-400 hover:text-destructive hover:bg-destructive/5 rounded-lg"
                                                onClick={() => removeFAQ(idx)}
                                            >
                                                <Trash className="w-3.5 h-3.5 mr-1" /> Delete
                                            </Button>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-bold text-gray-500">Question</Label>
                                            <Input
                                                value={faq.q}
                                                onChange={(e) => updateFAQ(idx, 'q', e.target.value)}
                                                className="font-bold border-gray-200 focus:border-purple-200 rounded-lg h-11"
                                                placeholder="What is your return policy?"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-bold text-gray-500">Answer</Label>
                                            <Textarea
                                                value={faq.a}
                                                onChange={(e) => updateFAQ(idx, 'a', e.target.value)}
                                                className="font-medium min-h-[100px] border-gray-200 focus:border-purple-200 rounded-lg leading-relaxed"
                                                placeholder="Our return policy is..."
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 border-t border-gray-100 pt-8">
                                <Button
                                    onClick={handleSaveFaqs}
                                    disabled={isSaving}
                                    className="bg-purple-600 hover:bg-purple-700 font-bold px-10 h-12 shadow-lg shadow-purple-500/20 rounded-xl"
                                >
                                    <Save className="w-4 h-4 mr-2" /> {isSaving ? "Updating..." : "Update FAQ List"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
