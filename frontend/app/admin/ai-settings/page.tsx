"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bot, Eye, RefreshCw, Save, Sliders } from "lucide-react";
import { toast } from "sonner";
import aiConfigService from "@/services/ai-config.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type AiSettingsState = {
    chatWidgetEnabled: boolean;
    chatSoundEnabled: boolean;
    chatErrorToastEnabled: boolean;
    welcomeMessage: string;
    systemInstruction: string;
    knowledgeBase: string;
    modelTemperature: string;
    maxTokens: string;
};

const DEFAULTS: AiSettingsState = {
    chatWidgetEnabled: true,
    chatSoundEnabled: false,
    chatErrorToastEnabled: true,
    welcomeMessage: "Hi! I'm EduWala AI. How can I help you regarding your studies today?",
    systemInstruction: "You are EduWala's AI Assistant, a helpful and encouraging educational tutor.",
    knowledgeBase: "",
    modelTemperature: "0.7",
    maxTokens: "2048",
};

export default function AiSettingsPage() {
    const [config, setConfig] = useState<AiSettingsState>(DEFAULTS);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const loadConfig = useCallback(async () => {
        setIsLoading(true);
        try {
            const settings = await aiConfigService.getAllConfigs();
            const map = settings.reduce((acc: Record<string, string>, curr: { key: string; value: string }) => {
                acc[curr.key] = curr.value;
                return acc;
            }, {});

            setConfig({
                chatWidgetEnabled: map["chat_widget_enabled"] !== "false",
                chatSoundEnabled: map["chat_sound_enabled"] === "true",
                chatErrorToastEnabled: map["chat_error_toast_enabled"] !== "false",
                welcomeMessage: map["chat_welcome_message"] || DEFAULTS.welcomeMessage,
                systemInstruction: map["ai_system_instruction"] || DEFAULTS.systemInstruction,
                knowledgeBase: map["ai_knowledge_base"] || DEFAULTS.knowledgeBase,
                modelTemperature: map["ai_model_temperature"] || DEFAULTS.modelTemperature,
                maxTokens: map["ai_max_tokens"] || DEFAULTS.maxTokens,
            });
        } catch (error) {
            console.error("Failed to load AI settings", error);
            toast.error("Could not load AI settings");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadConfig();
    }, [loadConfig]);

    const normalized = useMemo(() => {
        const temp = Math.min(1, Math.max(0, Number(config.modelTemperature) || 0.7));
        const maxTokens = Math.min(8192, Math.max(256, Math.round(Number(config.maxTokens) || 2048)));
        return {
            temperature: temp.toFixed(1),
            maxTokens: String(maxTokens),
        };
    }, [config.modelTemperature, config.maxTokens]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await Promise.all([
                aiConfigService.updateConfig("chat_widget_enabled", String(config.chatWidgetEnabled)),
                aiConfigService.updateConfig("chat_sound_enabled", String(config.chatSoundEnabled)),
                aiConfigService.updateConfig("chat_error_toast_enabled", String(config.chatErrorToastEnabled)),
                aiConfigService.updateConfig("chat_welcome_message", config.welcomeMessage.trim()),
                aiConfigService.updateConfig("ai_system_instruction", config.systemInstruction.trim()),
                aiConfigService.updateConfig("ai_knowledge_base", config.knowledgeBase.trim()),
                aiConfigService.updateConfig("ai_model_temperature", normalized.temperature),
                aiConfigService.updateConfig("ai_max_tokens", normalized.maxTokens),
            ]);

            setConfig((prev) => ({
                ...prev,
                modelTemperature: normalized.temperature,
                maxTokens: normalized.maxTokens,
                welcomeMessage: prev.welcomeMessage.trim(),
                systemInstruction: prev.systemInstruction.trim(),
                knowledgeBase: prev.knowledgeBase.trim(),
            }));

            toast.success("AI settings saved");
        } catch (error) {
            console.error("Failed to save AI settings", error);
            toast.error("Failed to save settings");
        } finally {
            setIsSaving(false);
        }
    };

    const resetDefaults = () => {
        setConfig(DEFAULTS);
        toast.info("Default values loaded locally. Click Save to persist.");
    };

    if (isLoading) {
        return (
            <div className="p-6">
                <Card className="rounded-2xl border-gray-200">
                    <CardContent className="py-16 text-center">
                        <RefreshCw className="h-6 w-6 text-primary animate-spin mx-auto mb-3" />
                        <p className="text-sm text-gray-500">Loading AI settings...</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center">
                        <Bot className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-primary">AI Settings</h1>
                        <p className="text-sm text-gray-500">Control chat behavior and model parameters.</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-lg" onClick={loadConfig} disabled={isSaving}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Reload
                    </Button>
                    <Button variant="outline" className="rounded-lg" onClick={resetDefaults} disabled={isSaving}>
                        Reset
                    </Button>
                    <Button className="rounded-lg" onClick={handleSave} disabled={isSaving}>
                        <Save className="h-4 w-4 mr-2" />
                        {isSaving ? "Saving..." : "Save"}
                    </Button>
                </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-4">
                <div className="lg:col-span-8 space-y-4">
                    <Card className="rounded-2xl border-gray-200">
                        <CardHeader>
                            <CardTitle className="text-base">Widget Settings</CardTitle>
                            <CardDescription className="text-xs">Public landing page chat widget behavior.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5">
                                <div>
                                    <Label className="text-sm font-medium">Enable Public Chat Widget</Label>
                                    <p className="text-xs text-gray-500 mt-0.5">Turns AI chat on/off on landing page.</p>
                                </div>
                                <Switch
                                    checked={config.chatWidgetEnabled}
                                    onCheckedChange={(checked) => setConfig((prev) => ({ ...prev, chatWidgetEnabled: checked }))}
                                />
                            </div>
                            <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5">
                                <div>
                                    <Label className="text-sm font-medium">Notification Sound</Label>
                                    <p className="text-xs text-gray-500 mt-0.5">Play a short tone when AI sends a response.</p>
                                </div>
                                <Switch
                                    checked={config.chatSoundEnabled}
                                    onCheckedChange={(checked) => setConfig((prev) => ({ ...prev, chatSoundEnabled: checked }))}
                                />
                            </div>
                            <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5">
                                <div>
                                    <Label className="text-sm font-medium">Error Toast Alerts</Label>
                                    <p className="text-xs text-gray-500 mt-0.5">Show popup when chat request fails or times out.</p>
                                </div>
                                <Switch
                                    checked={config.chatErrorToastEnabled}
                                    onCheckedChange={(checked) => setConfig((prev) => ({ ...prev, chatErrorToastEnabled: checked }))}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="welcomeMessage" className="text-sm">Welcome Message</Label>
                                <Input
                                    id="welcomeMessage"
                                    className="rounded-lg"
                                    value={config.welcomeMessage}
                                    onChange={(e) => setConfig((prev) => ({ ...prev, welcomeMessage: e.target.value }))}
                                    maxLength={400}
                                />
                                <p className="text-[11px] text-gray-500">{config.welcomeMessage.length}/400</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-gray-200">
                        <CardHeader>
                            <CardTitle className="text-base">Assistant Behavior</CardTitle>
                            <CardDescription className="text-xs">System prompt and internal knowledge context.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="systemInstruction" className="text-sm">System Instruction</Label>
                                <Textarea
                                    id="systemInstruction"
                                    className="rounded-lg min-h-[120px]"
                                    value={config.systemInstruction}
                                    onChange={(e) => setConfig((prev) => ({ ...prev, systemInstruction: e.target.value }))}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="knowledgeBase" className="text-sm">Knowledge Base</Label>
                                <Textarea
                                    id="knowledgeBase"
                                    className="rounded-lg min-h-[170px]"
                                    value={config.knowledgeBase}
                                    onChange={(e) => setConfig((prev) => ({ ...prev, knowledgeBase: e.target.value }))}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-gray-200">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Sliders className="h-4 w-4 text-primary" />
                                Model Tuning
                            </CardTitle>
                            <CardDescription className="text-xs">Control creativity and response length.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-sm">Temperature</Label>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.1"
                                    value={config.modelTemperature}
                                    onChange={(e) => setConfig((prev) => ({ ...prev, modelTemperature: e.target.value }))}
                                    className="w-full accent-primary"
                                />
                                <div className="flex justify-between text-[11px] text-gray-500">
                                    <span>Precise</span>
                                    <span>{normalized.temperature}</span>
                                    <span>Creative</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="maxTokens" className="text-sm">Max Tokens</Label>
                                <Input
                                    id="maxTokens"
                                    type="number"
                                    className="rounded-lg"
                                    min={256}
                                    max={8192}
                                    value={config.maxTokens}
                                    onChange={(e) => setConfig((prev) => ({ ...prev, maxTokens: e.target.value }))}
                                />
                                <p className="text-[11px] text-gray-500">Effective value: {normalized.maxTokens}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-4">
                    <Card className="rounded-2xl border-gray-200 sticky top-6">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Eye className="h-4 w-4 text-primary" />
                                Preview
                            </CardTitle>
                            <CardDescription className="text-xs">Live snapshot of configured tone.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                                <p className="text-xs font-semibold text-gray-700 mb-1">Assistant Greeting</p>
                                <p className="text-sm text-gray-600 leading-relaxed">{config.welcomeMessage || "No greeting configured."}</p>
                            </div>
                            <div className="rounded-xl border border-gray-200 p-3">
                                <p className="text-xs text-gray-500">
                                    Mode: <span className="font-semibold text-gray-700">{Number(normalized.temperature) > 0.6 ? "Creative" : "Analytical"}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Max Tokens: <span className="font-semibold text-gray-700">{normalized.maxTokens}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Widget: <span className="font-semibold text-gray-700">{config.chatWidgetEnabled ? "Enabled" : "Disabled"}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Sound: <span className="font-semibold text-gray-700">{config.chatSoundEnabled ? "On" : "Off"}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Error Alerts: <span className="font-semibold text-gray-700">{config.chatErrorToastEnabled ? "On" : "Off"}</span>
                                </p>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <p className="text-[11px] text-gray-500">
                                Save applies these values to live AI chat and admin chat console.
                            </p>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}
