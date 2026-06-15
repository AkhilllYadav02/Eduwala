"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { 
    User, 
    Mail, 
    Phone, 
    MapPin, 
    Building, 
    Save, 
    Loader2, 
    Camera,
    Info,
    ShieldCheck,
    Globe,
    ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import institutionService from "@/services/institution.service";
import { toast } from "sonner";
import Image from "next/image";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn } from "@/lib/animations";

export default function InstitutionProfile() {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    
    const [formData, setFormData] = useState({
        instituteName: "",
        email: "",
        contactNumber: "",
        address: "",
        description: "",
        logo: "",
        website: "",
        admissionDeadline: "",
        placementDetails: "",
        certifications: "",
        accreditation: "",
        careerOpportunities: "",
        whatYouLearn: "",
        mode: "Online",
        brochureUrl: "",
        isPublished: false,
        rankings: [],
        benefits: [],
        hiringPartners: [],
        faq: [],
    });

    useEffect(() => {
        const fetchProfile = async () => {
            const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
            if (!accessToken) {
                setLoading(false);
                return;
            }
            try {
                const data = await institutionService.getProfile(accessToken as string);
                if (data) {
                    setFormData({
                        instituteName: data.instituteName || "",
                        email: session?.user?.email || "",
                        contactNumber: data.contactNumber || "",
                        address: data.address || "",
                        description: data.description || "",
                        logo: data.logo || "",
                        website: data.website || "",
                        admissionDeadline: data.admissionDeadline || "",
                        placementDetails: data.placementDetails || "",
                        certifications: data.certifications || "",
                        accreditation: data.accreditation || "",
                        careerOpportunities: data.careerOpportunities || "",
                        whatYouLearn: data.whatYouLearn || "",
                        mode: data.mode || "Online",
                        brochureUrl: data.brochureUrl || "",
                        isPublished: data.isPublished || false,
                        rankings: data.rankings || [],
                        benefits: data.benefits || [],
                        hiringPartners: data.hiringPartners || [],
                        faq: data.faq || [],
                    });
                }
            } catch (error) {
                console.error("Failed to fetch profile", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [session]);
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
        if (!accessToken) {
            toast.error("Session expired, please login again");
            return;
        }

        setIsUploading(true);
        try {
            const result = await institutionService.uploadImage(accessToken as string, file);
            setFormData(prev => ({ ...prev, logo: result.url }));
            toast.success("Identity logo updated");
        } catch (error) {
            toast.error("Upload failed");
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
        
        if (!accessToken) {
            toast.error("Security session missing. Please re-authenticate.");
            return;
        }

        setSaving(true);
        try {
            await institutionService.updateProfile(accessToken as string, formData);
            toast.success("Core profile updated successfully");
        } catch (error) {
            toast.error("Failed to synchronize profile");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="animate-pulse space-y-8 max-w-4xl mx-auto">
                <div className="h-48 bg-white border border-slate-100 rounded-[2.5rem]"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2].map(i => <div key={i} className="h-64 bg-white border border-slate-100 rounded-[2.5rem]"></div>)}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 font-sans selection:bg-primary/10">
            <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-1.5"
            >
                <h1 className="text-xl font-heading font-black text-slate-900 tracking-tight leading-none">Institutional Brand Identity</h1>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1.5">Curate your global institutional presence, established branding, and communication nodes.</p>
            </motion.div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Branding Hero Card */}
                <motion.div variants={scaleIn} initial="initial" animate="animate">
                    <Card className="border border-slate-200/60 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] bg-white/90 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden">
                        <div className="h-24 bg-gradient-to-r from-primary via-primary/95 to-accent/20 relative">
                            <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:16px_16px]" />
                        </div>
                        <CardContent className="p-8 -mt-12 flex flex-col md:flex-row items-start gap-8 relative z-10">
                            <div className="relative group">
                                <div className="h-28 w-28 rounded-2xl bg-white shadow-2xl shadow-primary/5 border-4 border-white overflow-hidden flex items-center justify-center relative transition-transform duration-500 group-hover:scale-105">
                                    {formData.logo ? (
                                        <Image 
                                            src={formData.logo} 
                                            alt="Logo" 
                                            fill 
                                            className="object-cover"
                                            unoptimized
                                        />
                                    ) : (
                                        <Building size={40} className="text-slate-100" />
                                    )}
                                    {isUploading && (
                                        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                        </div>
                                    )}
                                </div>
                                <label className="absolute -bottom-2 -right-2 bg-primary p-2 rounded-xl cursor-pointer hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 text-white z-20 hover:scale-110 active:scale-95">
                                    <Camera size={16} />
                                    <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
                                </label>
                            </div>

                            <div className="flex-1 pt-12 md:pt-14 space-y-1">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-lg font-heading font-black text-slate-900 tracking-tight">{formData.instituteName || "Institution Name"}</h2>
                                    <ShieldCheck size={18} className="text-accent" />
                                </div>
                                <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Globe size={12} />
                                    Accredited Global Partner
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Information Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.1 }}>
                        <Card className="border border-slate-200/60 shadow-[0_4px_24px_-12px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] h-full">
                            <CardHeader className="px-8 pt-8">
                                <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Core Institutional Details</CardTitle>
                            </CardHeader>
                            <CardContent className="px-8 pb-8 space-y-5">
                                <div className="space-y-2">
                                    <Label htmlFor="instituteName" className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Official Institution Nomenclature</Label>
                                    <Input 
                                        id="instituteName" 
                                        value={formData.instituteName} 
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(p => ({ ...p, instituteName: e.target.value }))}
                                        className="h-10 bg-slate-50/50 border-slate-200 rounded-xl focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-xs font-bold text-slate-600" 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description" className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Institutional Mission & Vision</Label>
                                    <Textarea 
                                        id="description" 
                                        value={formData.description} 
                                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(p => ({ ...p, description: e.target.value }))}
                                        placeholder="Articulate your institution's heritage, academic prowess, and pedagogical landscape..."
                                        className="bg-slate-50/50 border-slate-200 rounded-xl focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all min-h-[100px] text-xs font-bold text-slate-600 leading-relaxed" 
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.2 }}>
                        <Card className="border border-slate-200/60 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] h-full">
                            <CardHeader className="px-8 pt-8">
                                <CardTitle className="text-base font-heading font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest">
                                    <Phone size={18} className="text-accent" /> Communication Registry
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-8 pb-8 space-y-5">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Administrative Communication Node</Label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                                        <Input 
                                            id="email" 
                                            value={formData.email} 
                                            disabled
                                            className="h-10 bg-slate-100/50 border-slate-100 pl-11 rounded-xl text-slate-400 cursor-not-allowed text-xs font-bold" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="contactNumber" className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Primary Liaison Contact</Label>
                                    <div className="relative group">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                                        <Input 
                                            id="contactNumber" 
                                            value={formData.contactNumber} 
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(p => ({ ...p, contactNumber: e.target.value }))}
                                            placeholder="+91 00000 00000"
                                            className="h-10 bg-slate-50/50 border-slate-200 pl-11 rounded-xl focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-xs font-bold text-slate-600" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address" className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Geospatial Headquarters / Campus Address</Label>
                                    <div className="relative group">
                                        <MapPin className="absolute left-4 top-4 h-4 w-4 text-slate-300 group-focus-within:text-accent transition-colors" />
                                        <Textarea 
                                            id="address" 
                                            value={formData.address} 
                                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(p => ({ ...p, address: e.target.value }))}
                                            placeholder="Specify the primary campus or registered administrative headquarters..."
                                            className="bg-slate-50/50 border-slate-200 pl-11 rounded-xl focus:bg-white focus:border-accent/30 focus:ring-4 focus:ring-accent/5 transition-all min-h-[80px] text-xs font-bold text-slate-600 leading-relaxed" 
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Extended Profile Fields */}
                <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.3 }}>
                    <Card className="border border-slate-200/60 shadow-[0_4px_24px_-12px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem]">
                        <CardHeader className="px-8 pt-8">
                            <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Programme & Admissions Details</CardTitle>
                            <CardDescription className="text-xs text-slate-400 mt-1">These fields appear on your public institution listing page.</CardDescription>
                        </CardHeader>
                        <CardContent className="px-8 pb-8 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Website URL</Label>
                                    <Input value={formData.website} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(p => ({ ...p, website: e.target.value }))}
                                        placeholder="https://yourinstitute.com"
                                        className="h-10 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Admission Deadline</Label>
                                    <Input value={formData.admissionDeadline} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(p => ({ ...p, admissionDeadline: e.target.value }))}
                                        placeholder="e.g. 30th June 2026 or Rolling"
                                        className="h-10 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Mode of Learning</Label>
                                    <select value={formData.mode} onChange={(e) => setFormData(p => ({ ...p, mode: e.target.value }))}
                                        className="w-full h-10 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 px-3 focus:outline-none focus:border-primary/30">
                                        <option value="Online">Online</option>
                                        <option value="Offline">Offline</option>
                                        <option value="Hybrid">Hybrid</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Brochure URL (PDF link)</Label>
                                    <Input value={formData.brochureUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(p => ({ ...p, brochureUrl: e.target.value }))}
                                        placeholder="https://... or upload link"
                                        className="h-10 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Rankings (JSON)</Label>
                                    <Textarea value={JSON.stringify(formData.rankings, null, 2)} onChange={(e) => setFormData(p => ({ ...p, rankings: JSON.parse(e.target.value) }))}
                                        placeholder='[{"name": "NAAC", "value": "A"}]'
                                        className="h-24 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Benefits (JSON)</Label>
                                    <Textarea value={JSON.stringify(formData.benefits, null, 2)} onChange={(e) => setFormData(p => ({ ...p, benefits: JSON.parse(e.target.value) }))}
                                        placeholder='[{"title": "Placement Support"}]'
                                        className="h-24 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Hiring Partners (JSON)</Label>
                                    <Textarea value={JSON.stringify(formData.hiringPartners, null, 2)} onChange={(e) => setFormData(p => ({ ...p, hiringPartners: JSON.parse(e.target.value) }))}
                                        placeholder='[{"name": "Google", "logo": "url"}]'
                                        className="h-24 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">FAQ (JSON)</Label>
                                    <Textarea value={JSON.stringify(formData.faq, null, 2)} onChange={(e) => setFormData(p => ({ ...p, faq: JSON.parse(e.target.value) }))}
                                        placeholder='[{"question": "Q?", "answer": "A."}]'
                                        className="h-24 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Accreditation</Label>
                                    <Input value={formData.accreditation} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(p => ({ ...p, accreditation: e.target.value }))}
                                        placeholder="e.g. NAAC A+, UGC Recognized"
                                        className="h-10 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Certifications Offered</Label>
                                    <Input value={formData.certifications} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(p => ({ ...p, certifications: e.target.value }))}
                                        placeholder="e.g. Google, AWS, IBM certifications"
                                        className="h-10 bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">What Students Will Learn (one per line)</Label>
                                <Textarea value={formData.whatYouLearn} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(p => ({ ...p, whatYouLearn: e.target.value }))}
                                    placeholder={"Industry-ready skills\nLive project experience\nPlacement assistance"}
                                    className="min-h-[80px] bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600 leading-relaxed" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Career Opportunities (one per line)</Label>
                                <Textarea value={formData.careerOpportunities} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(p => ({ ...p, careerOpportunities: e.target.value }))}
                                    placeholder={"Software Engineer\nData Analyst\nProduct Manager"}
                                    className="min-h-[80px] bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600 leading-relaxed" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">Placement & Support Details</Label>
                                <Textarea value={formData.placementDetails} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(p => ({ ...p, placementDetails: e.target.value }))}
                                    placeholder="Describe placement assistance, average packages, top recruiters..."
                                    className="min-h-[80px] bg-slate-50/50 border-slate-200 rounded-xl text-xs font-bold text-slate-600 leading-relaxed" />
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/5 border border-primary/10">
                                <div>
                                    <p className="text-sm font-black text-slate-900">Publish Profile</p>
                                    <p className="text-xs text-slate-400 mt-0.5">Make your institution visible on the public listing page</p>
                                </div>
                                <button type="button" onClick={() => setFormData(p => ({ ...p, isPublished: !p.isPublished }))}
                                    className={`relative w-12 h-6 rounded-full transition-all ${formData.isPublished ? "bg-primary" : "bg-slate-200"}`}>
                                    <span className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${formData.isPublished ? "translate-x-6" : "translate-x-0"}`} />
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div
                    variants={scaleIn}
                    initial="initial"
                    animate="animate"
                    className="flex justify-center pt-4"
                >
                    <Button 
                        type="submit" 
                        disabled={saving} 
                        className="bg-primary hover:bg-primary-hover text-white font-black h-10 px-8 rounded-xl gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] text-[10px] uppercase tracking-[0.2em] min-w-[200px]"
                    >
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                        Authorize & Synchronize Identity <ArrowRight size={14} />
                    </Button>
                </motion.div>
            </form>
        </div>
    );
}