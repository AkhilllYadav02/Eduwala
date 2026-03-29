"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { 
    Settings, 
    ShieldCheck, 
    Bell, 
    Lock, 
    Smartphone, 
    Globe, 
    Shield,
    Key,
    Save,
    Fingerprint,
    CheckCircle2,
    Eye,
    EyeOff
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn, staggerContainer } from "@/lib/animations";

export default function InstitutionSettings() {
    const { data: session } = useSession();
    const [saving, setSaving] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            toast.success("Security preferences synchronized");
        }, 1000);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 font-sans selection:bg-primary/10">
            {/* Header */}
            <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-1.5"
            >
                <div className="flex items-center gap-2">
                    <h1 className="text-xl font-heading font-black text-slate-900 tracking-tight leading-none">Account Ecosystem</h1>
                    <Badge variant="outline" className="h-5 px-2 border-primary/20 text-primary text-[8px] font-black uppercase tracking-widest bg-primary/5">Enterprise Tier</Badge>
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1.5">Manage institutional security and system preferences.</p>
            </motion.div>

            <motion.div 
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                className="space-y-8"
            >
                {/* Security Section */}
                <motion.div variants={fadeInUp}>
                    <Card className="border border-slate-200/60 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] bg-white/90 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden">
                        <CardHeader className="p-8 border-b border-slate-50">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-accent/5 rounded-xl flex items-center justify-center text-accent">
                                    <ShieldCheck size={20} />
                                </div>
                                <div>
                                    <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none">Security Architecture</CardTitle>
                                    <CardDescription className="text-xs font-medium text-slate-400 mt-2">Manage access keys and authentication layers.</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-8 space-y-8">
                            {/* Password Update */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="md:col-span-1 space-y-1">
                                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Update Secret Key</h4>
                                    <p className="text-[10px] text-slate-400 font-bold leading-relaxed uppercase tracking-widest">Ensure your corporate access key is updated every 90 days.</p>
                                </div>
                                <div className="md:col-span-2 space-y-4">
                                    <div className="space-y-2">
                                        <Label className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-1">New Access Key</Label>
                                        <div className="relative group">
                                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                                            <Input 
                                                type={showPass ? "text" : "password"}
                                                placeholder="••••••••••••"
                                                className="h-12 pl-12 rounded-2xl border-slate-200 bg-slate-50/50 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium"
                                            />
                                            <button 
                                                onClick={() => setShowPass(!showPass)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors"
                                            >
                                                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                    <Button className="rounded-xl bg-slate-900 text-white font-black text-[9px] uppercase tracking-[0.2em] h-10 px-6 transition-all hover:bg-black active:scale-95 shadow-xl shadow-slate-900/10">
                                        Rotate Secret Key
                                    </Button>
                                </div>
                            </div>

                            <div className="h-px bg-slate-50" />

                            {/* 2FA Toggle */}
                            <div className="flex items-center justify-between p-6 bg-slate-50/50 rounded-3xl border border-slate-100 group hover:border-accent/20 transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-white shadow-sm border border-slate-100 rounded-xl flex items-center justify-center text-accent">
                                        <Fingerprint size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">Multi-Factor Authentication (MFA)</p>
                                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Identity verification for high-risk operations.</p>
                                    </div>
                                </div>
                                <Switch className="data-[state=checked]:bg-accent" />
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Notifications Section */}
                <motion.div variants={fadeInUp} transition={{ delay: 0.1 }}>
                    <Card className="border border-slate-200/60 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
                        <CardHeader className="p-8 border-b border-slate-50">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-primary/5 rounded-xl flex items-center justify-center text-primary">
                                    <Bell size={20} />
                                </div>
                                <div>
                                    <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none">Communication Flow</CardTitle>
                                    <CardDescription className="text-xs font-medium text-slate-400 mt-2">Manage automated system alerts and inquiries.</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            {[
                                { title: "Lead Inbound Alerts", desc: "Real-time notifications for new student inquiries.", icon: Globe },
                                { title: "Course Approval Sync", desc: "Status updates from the academic review council.", icon: Smartphone },
                                { title: "Platform Marketing", desc: "Optimizations and growth tips for your inventory.", icon: Shield }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className="h-9 w-9 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300 group-hover:bg-primary/5 group-hover:text-primary transition-all">
                                            <item.icon size={16} />
                                        </div>
                                        <div>
                                            <p className="text-[13px] font-bold text-slate-900">{item.title}</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.desc}</p>
                                        </div>
                                    </div>
                                    <Switch defaultChecked />
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Save Footer */}
                <motion.div variants={scaleIn} transition={{ delay: 0.2 }} className="flex justify-center pt-4">
                    <Button 
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-primary hover:bg-primary-hover text-white font-black h-12 px-10 rounded-2xl gap-3 shadow-2xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] text-[11px] uppercase tracking-[0.2em] group"
                    >
                        {saving ? <Shield size={18} className="animate-spin" /> : <Save size={18} />}
                        Synchronize Preferences
                    </Button>
                </motion.div>
            </motion.div>
        </div>
    );
}
