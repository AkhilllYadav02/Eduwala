"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Key, Shield, Globe, Lock, RefreshCw, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import adminService from "@/services/admin.service";
import { TwoFactorSetup } from "@/components/admin/TwoFactorSetup";

export default function SettingsPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [twoFactorStatus, setTwoFactorStatus] = useState<any>(null);
    const [showTwoFactorSetup, setShowTwoFactorSetup] = useState(false);
    const [disablePassword, setDisablePassword] = useState("");
    const [isDisabling, setIsDisabling] = useState(false);
    const [isFetching2FA, setIsFetching2FA] = useState(false);
    const [settings, setSettings] = useState({
        siteName: "EduWala",
        supportEmail: "support@eduwala.com",
        supportPhone: "",
        address: "",
        facebookUrl: "",
        twitterUrl: "",
        linkedinUrl: "",
        razorpayKeyId: "", // In real app, masked or handled securely
        openaiApiKey: ""
    });

    useEffect(() => {
        loadSettings();
        fetchTwoFactorStatus();
    }, []);

    const fetchTwoFactorStatus = async () => {
        try {
            setIsFetching2FA(true);
            const response = await adminService.get2FAStatus();
            setTwoFactorStatus(response);
        } catch (error: any) {
            console.error("Failed to fetch 2FA status:", error);
            // If endpoint doesn't exist or user isn't authenticated, assume 2FA is not enabled
            setTwoFactorStatus({
                twoFactorEnabled: false,
                message: "2FA status unavailable"
            });
        } finally {
            setIsFetching2FA(false);
        }
    };

    const handleDisable2FA = async () => {
        if (!disablePassword) {
            toast.error("Please enter your password to disable 2FA");
            return;
        }

        try {
            setIsDisabling(true);
            await adminService.disable2FA(disablePassword);
            toast.success("Two-factor authentication has been disabled");
            setDisablePassword("");
            setShowTwoFactorSetup(false);
            await fetchTwoFactorStatus();
        } catch {
            toast.error("Failed to disable 2FA. Please check your password.");
        } finally {
            setIsDisabling(false);
        }
    };

    const handleRegenerateBackupCodes = async () => {
        if (!window.confirm("Are you sure you want to regenerate backup codes? Your old codes will no longer work.")) {
            return;
        }

        try {
            setIsSaving(true);
            const response = await adminService.regenerateBackupCodes();
            if (response.backupCodes) {
                const codesText = response.backupCodes.join("\n");
                const element = document.createElement("a");
                element.setAttribute("href", `data:text/plain;charset=utf-8,${encodeURIComponent(codesText)}`);
                element.setAttribute("download", "backup-codes.txt");
                element.style.display = "none";
                document.body.appendChild(element);
                element.click();
                document.body.removeChild(element);
                toast.success("Backup codes regenerated and downloaded");
            }
        } catch {
            toast.error("Failed to regenerate backup codes");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSetupSuccess = () => {
        setShowTwoFactorSetup(false);
        fetchTwoFactorStatus();
    };

    const loadSettings = async () => {
        try {
            const data = await adminService.getSettings();
            const configMap = data.reduce((acc: any, curr: any) => {
                acc[curr.key] = curr.value;
                return acc;
            }, {});

            setSettings(prev => ({
                ...prev,
                siteName: configMap["site_name"] || prev.siteName,
                supportEmail: configMap["support_email"] || prev.supportEmail,
                supportPhone: configMap["support_phone"] || prev.supportPhone,
                address: configMap["address"] || prev.address,
                facebookUrl: configMap["social_facebook"] || prev.facebookUrl,
                twitterUrl: configMap["social_twitter"] || prev.twitterUrl,
                linkedinUrl: configMap["social_linkedin"] || prev.linkedinUrl,
                // For keys, typically you don't retrieve them back fully in admin panel for security, 
                // but for this implementation we'll allow editing if they exist.
                razorpayKeyId: configMap["razorpay_key_id"] || "",
                openaiApiKey: configMap["openai_api_key"] || ""
            }));
        } catch (error) {
            console.error("Failed to load settings", error);
            toast.error("Failed to load settings");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveGeneral = async () => {
        setIsSaving(true);
        try {
            await Promise.all([
                adminService.updateSetting("site_name", settings.siteName),
                adminService.updateSetting("support_email", settings.supportEmail),
                adminService.updateSetting("support_phone", settings.supportPhone),
                adminService.updateSetting("address", settings.address),
            ]);
            toast.success("General settings saved successfully");
        } catch (error) {
            console.error(error);
            toast.error("Failed to save general settings");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveSocials = async () => {
        setIsSaving(true);
        try {
            await Promise.all([
                adminService.updateSetting("social_facebook", settings.facebookUrl),
                adminService.updateSetting("social_twitter", settings.twitterUrl),
                adminService.updateSetting("social_linkedin", settings.linkedinUrl),
            ]);
            toast.success("Social links saved successfully");
        } catch (error) {
            console.error(error);
            toast.error("Failed to save social links");
        } finally {
            setIsSaving(false);
        }
    };

    // Stub for API key saving - cautious about security in real nuances
    const handleSaveKeys = async () => {
        setIsSaving(true);
        try {
            await Promise.all([
                adminService.updateSetting("razorpay_key_id", settings.razorpayKeyId),
                adminService.updateSetting("openai_api_key", settings.openaiApiKey),
            ]);
            toast.success("API Keys updated");
        } catch (error) {
            console.error(error);
            toast.error("Failed to update keys");
        } finally {
            setIsSaving(false);
        }
    }

    if (isLoading) {
        return <div className="flex items-center justify-center p-10 animate-pulse text-primary">Loading Settings...</div>;
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-[#0F172A]">Platform Settings</h1>
                <p className="text-muted-foreground mt-2">Configure general options, contact info, and API integrations.</p>
            </div>

            <Tabs defaultValue="general" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="general" className="gap-2"><Globe className="h-4 w-4" /> General</TabsTrigger>
                    <TabsTrigger value="security" className="gap-2"><Shield className="h-4 w-4" /> Security</TabsTrigger>
                    <TabsTrigger value="socials" className="gap-2">Social Links</TabsTrigger>
                    <TabsTrigger value="apikeys" className="gap-2"><Key className="h-4 w-4" /> API Keys</TabsTrigger>
                </TabsList>

                {/* General Settings */}
                <TabsContent value="general">
                    <Card>
                        <CardHeader>
                            <CardTitle>General Configuration</CardTitle>
                            <CardDescription>Basic details and contact information.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="siteName">Site Name</Label>
                                <Input
                                    id="siteName"
                                    value={settings.siteName}
                                    onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="supportEmail">Support Email</Label>
                                    <Input
                                        id="supportEmail"
                                        value={settings.supportEmail}
                                        onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="supportPhone">Support Phone</Label>
                                    <Input
                                        id="supportPhone"
                                        value={settings.supportPhone}
                                        onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                                        placeholder="+91..."
                                    />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="address">Address</Label>
                                <Input
                                    id="address"
                                    value={settings.address}
                                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                                    placeholder="Registered Office Address"
                                />
                            </div>
                            <Button onClick={handleSaveGeneral} disabled={isSaving} className="bg-[#2D2B5A]">
                                {isSaving ? "Saving..." : <><Save className="mr-2 h-4 w-4" /> Save Changes</>}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Settings */}
                <TabsContent value="security">
                    <Card>
                        <CardHeader>
                            <CardTitle>Two-Factor Authentication</CardTitle>
                            <CardDescription>
                                {twoFactorStatus?.twoFactorEnabled
                                    ? "Your account is protected with 2FA"
                                    : "Enable 2FA to enhance your account security"}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <div>
                                    <p className="font-medium">Status</p>
                                    <p className="text-sm text-gray-500">Two-factor authentication is {twoFactorStatus?.twoFactorEnabled ? "enabled" : "not enabled"}</p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-sm font-semibold ${twoFactorStatus?.twoFactorEnabled
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                                    }`}>
                                    {twoFactorStatus?.twoFactorEnabled ? 'ÃƒÂ¢Ã…â€œÃ¢â‚¬Å“ Enabled' : 'Not Enabled'}
                                </div>
                            </div>

                            {!twoFactorStatus?.twoFactorEnabled && !showTwoFactorSetup && (
                                <div className="flex gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-semibold text-blue-900">Enhance Your Security</p>
                                        <p className="text-sm text-blue-700 mt-1">
                                            Enable two-factor authentication to secure your admin account with an additional verification step.
                                        </p>
                                    </div>
                                </div>
                            )}

                            <TwoFactorSetup
                                isOpen={showTwoFactorSetup}
                                onOpenChange={setShowTwoFactorSetup}
                                onSetupComplete={handleSetupSuccess}
                            />
                            <div className="space-y-4">
                                {!twoFactorStatus?.twoFactorEnabled ? (
                                    <Button
                                        onClick={() => setShowTwoFactorSetup(true)}
                                        className="w-full bg-primary hover:bg-primary/90"
                                    >
                                        <Lock className="w-4 h-4 mr-2" />
                                        Enable 2FA
                                    </Button>
                                ) : (
                                    <>
                                        <div className="space-y-3">
                                            <div>
                                                <Label htmlFor="disablePassword" className="text-xs font-bold text-primary uppercase">
                                                    Enter Password to Disable 2FA
                                                </Label>
                                                <Input
                                                    id="disablePassword"
                                                    type="password"
                                                    placeholder="Your password"
                                                    value={disablePassword}
                                                    onChange={(e) => setDisablePassword(e.target.value)}
                                                    className="mt-2"
                                                />
                                                <p className="text-xs text-gray-500 mt-2">
                                                    We need your password to disable 2FA for security reasons.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <Button
                                                onClick={handleRegenerateBackupCodes}
                                                disabled={isSaving}
                                                variant="outline"
                                                className="flex-1"
                                            >
                                                <RefreshCw className="w-4 h-4 mr-2" />
                                                {isSaving ? "Regenerating..." : "Regenerate Codes"}
                                            </Button>
                                            <Button
                                                onClick={handleDisable2FA}
                                                disabled={isDisabling || !disablePassword}
                                                variant="destructive"
                                                className="flex-1"
                                            >
                                                <Trash2 className="w-4 h-4 mr-2" />
                                                {isDisabling ? "Disabling..." : "Disable 2FA"}
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Socials */}
                <TabsContent value="socials">
                    <Card>
                        <CardHeader>
                            <CardTitle>Social Media Links</CardTitle>
                            <CardDescription>Links to your social profiles footer.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label>Facebook URL</Label>
                                <Input
                                    value={settings.facebookUrl}
                                    onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
                                    placeholder="https://facebook.com/..."
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Twitter / X URL</Label>
                                <Input
                                    value={settings.twitterUrl}
                                    onChange={(e) => setSettings({ ...settings, twitterUrl: e.target.value })}
                                    placeholder="https://twitter.com/..."
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>LinkedIn URL</Label>
                                <Input
                                    value={settings.linkedinUrl}
                                    onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
                                    placeholder="https://linkedin.com/..."
                                />
                            </div>
                            <Button onClick={handleSaveSocials} disabled={isSaving} className="bg-[#2D2B5A]">
                                {isSaving ? "Saving..." : <><Save className="mr-2 h-4 w-4" /> Save Changes</>}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* API Keys */}
                <TabsContent value="apikeys">
                    <Card>
                        <CardHeader>
                            <CardTitle>API Integrations</CardTitle>
                            <CardDescription>Manage third-party service keys. Caution: These update the live configuration.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label>Razorpay Key ID</Label>
                                <Input
                                    type="text" // Showing as text for editing, usage should use envs preferably but this overrides
                                    value={settings.razorpayKeyId}
                                    onChange={(e) => setSettings({ ...settings, razorpayKeyId: e.target.value })}
                                    placeholder="rzp_..."
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>OpenAI API Key</Label>
                                <Input
                                    type="password"
                                    value={settings.openaiApiKey}
                                    onChange={(e) => setSettings({ ...settings, openaiApiKey: e.target.value })}
                                    placeholder="sk-..."
                                />
                            </div>
                            <Button onClick={handleSaveKeys} disabled={isSaving} className="bg-[#2D2B5A]">
                                {isSaving ? "Saving..." : <><Save className="mr-2 h-4 w-4" /> Save Keys</>}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}