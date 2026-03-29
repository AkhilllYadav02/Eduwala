"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, X, Send, Bot, User, Sparkles } from "lucide-react";
import { useSession } from "next-auth/react";
import aiService from "@/services/ai.service";
import aiConfigService from "@/services/ai-config.service";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import contactService from "@/services/contact.service";

interface Message {
    role: "user" | "ai";
    content: string;
}

interface LeadFormState {
    name: string;
    email: string;
    phone: string;
    interest: string;
}

export function AiChatWidget() {
    const pathname = usePathname();
    const { data: session } = useSession();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isEnabled, setIsEnabled] = useState(true);
    const [isSoundEnabled, setIsSoundEnabled] = useState(false);
    const [isErrorToastEnabled, setIsErrorToastEnabled] = useState(true);
    const [isConfigLoaded, setIsConfigLoaded] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [showLeadForm, setShowLeadForm] = useState(false);
    const [leadSubmitted, setLeadSubmitted] = useState(false);
    const [leadPrompted, setLeadPrompted] = useState(false);
    const [leadDismissed, setLeadDismissed] = useState(false);
    const [isLeadSubmitting, setIsLeadSubmitting] = useState(false);
    const [leadForm, setLeadForm] = useState<LeadFormState>({
        name: "",
        email: "",
        phone: "",
        interest: "",
    });
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                if (typeof window !== "undefined") {
                    const savedSession = localStorage.getItem("eduwala_chat_session");
                    if (savedSession) setSessionId(savedSession);
                }

                const [enabledConfig, welcomeConfig, soundConfig, errorToastConfig] = await Promise.all([
                    aiConfigService.getConfig("chat_widget_enabled"),
                    aiConfigService.getConfig("chat_welcome_message"),
                    aiConfigService.getConfig("chat_sound_enabled"),
                    aiConfigService.getConfig("chat_error_toast_enabled"),
                ]);

                const enabled = enabledConfig ? enabledConfig.value === "true" : true;
                setIsEnabled(enabled);
                setIsSoundEnabled(soundConfig ? soundConfig.value === "true" : false);
                setIsErrorToastEnabled(errorToastConfig ? errorToastConfig.value !== "false" : true);

                const welcomeMsg = welcomeConfig ? welcomeConfig.value : "Hi! I'm EduWala AI. How can I help you regarding your studies today?";
                setMessages([{ role: "ai", content: welcomeMsg }]);
            } catch (error) {
                console.error("Failed to load chat config", error);
                setMessages([{ role: "ai", content: "Hi! I'm EduWala AI. How can I help you regarding your studies today?" }]);
            } finally {
                setIsConfigLoaded(true);
            }
        };

        fetchConfig();
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen, isLoading]);

    if (!isConfigLoaded || !isEnabled) return null;

    const allowedPaths = ["/"];
    if (!allowedPaths.includes(pathname || "")) return null;

    const playNotificationTone = () => {
        if (typeof window === "undefined" || !isSoundEnabled) return;
        try {
            const Ctx = (window.AudioContext || (window as any).webkitAudioContext);
            if (!Ctx) return;
            const audioCtx = new Ctx();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
            gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.12);
            oscillator.onended = () => {
                void audioCtx.close();
            };
        } catch (error) {
            console.error("Notification tone failed:", error);
        }
    };

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim() || isLoading) return;

        const userContent = inputValue.trim();
        const newMessage: Message = { role: "user", content: userContent };
        const nextUserCount = messages.filter((m) => m.role === "user").length + 1;
        const shouldPromptLead = nextUserCount >= 3 && !leadSubmitted && !leadDismissed && !leadPrompted;

        setInputValue("");
        setMessages(prev => [...prev, newMessage]);
        setIsLoading(true);

        try {
            const data = await aiService.chatWithAi(
                userContent,
                messages,
                session?.user ? (session.user as any).id : undefined,
                sessionId || undefined
            );

            if (data.sessionId && !sessionId) {
                setSessionId(data.sessionId);
                if (typeof window !== "undefined") {
                    localStorage.setItem("eduwala_chat_session", data.sessionId);
                }
            }

            setMessages(prev => [...prev, { role: "ai", content: data.response }]);
            playNotificationTone();

            if (shouldPromptLead) {
                setMessages(prev => [
                    ...prev,
                    { role: "ai", content: "Want personalized guidance from our team? Share your details and we will contact you." },
                ]);
                setShowLeadForm(true);
                setLeadPrompted(true);
            }
        } catch (error) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, { role: "ai", content: "Sorry, I encountered an error. Please try again." }]);
            if (isErrorToastEnabled) {
                const isTimeout = (error as any)?.code === "ECONNABORTED";
                toast.error(isTimeout ? "AI response timed out. Please try again." : "Chat request failed. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleLeadSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        const name = leadForm.name.trim();
        const email = leadForm.email.trim();
        const interest = leadForm.interest.trim();
        const phone = leadForm.phone.trim();

        if (!name || !email) {
            toast.error("Please enter name and email.");
            return;
        }

        setIsLeadSubmitting(true);
        try {
            const subject = `AI Chat Lead${interest ? ` | Interest: ${interest}` : ""}${phone ? ` | Phone: ${phone}` : ""}`;
            const message = `Lead captured from landing AI chat widget.${interest ? ` Interest: ${interest}.` : ""}${phone ? ` Phone: ${phone}.` : ""}`;

            await contactService.submitMessage({
                name,
                email,
                subject,
                message,
            });

            setLeadSubmitted(true);
            setShowLeadForm(false);
            setMessages((prev) => [...prev, { role: "ai", content: "Thanks! Our team will reach out to you shortly." }]);
            toast.success("Details submitted successfully.");
        } catch (error) {
            console.error("Lead submit error:", error);
            toast.error("Could not submit details. Please try again.");
        } finally {
            setIsLeadSubmitting(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4 font-sans">
            {/* Chat Window */}
            {isOpen && (
                <Card className="w-[320px] md:w-[360px] h-[58vh] md:h-[52vh] min-h-[420px] max-h-[560px] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)] border-none rounded-2xl overflow-hidden flex flex-col bg-white animate-in slide-in-from-bottom-10 fade-in duration-500">
                    <CardHeader className="bg-primary p-4 flex flex-row items-center justify-between shrink-0 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-[rgba(255,255,255,0.05)] rounded-full -mr-12 -mt-12 blur-2xl" />
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="h-10 w-10 rounded-xl bg-[rgba(255,255,255,0.2)] flex items-center justify-center backdrop-blur-md shadow-inner border border-[rgba(255,255,255,0.1)]">
                                <Bot className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <CardTitle className="text-white text-base font-semibold tracking-tight flex items-center gap-2">
                                    EduWala AI <Sparkles className="h-3 w-3 text-accent" />
                                </CardTitle>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                                    <p className="text-[rgba(255,255,255,0.7)] text-[10px] font-medium uppercase tracking-wide">Active</p>
                                </div>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-white hover:bg-[rgba(255,255,255,0.1)] rounded-full h-8 w-8 transition-transform active:scale-90">
                            <X className="h-5 w-5" />
                        </Button>
                    </CardHeader>

                    <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-[rgba(249,250,251,0.5)]" ref={scrollRef}>
                        {messages.map((msg, i) => (
                            <div key={i} className={cn(
                                "flex gap-3 max-w-[88%] animate-in fade-in slide-in-from-bottom-2 duration-300",
                                msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                            )}>
                                <div className={cn(
                                    "h-8 w-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform hover:scale-105",
                                    msg.role === "user" ? "bg-accent" : "bg-primary"
                                )}>
                                    {msg.role === "user" ? <User className="h-4 w-4 text-white" /> : <Bot className="h-4 w-4 text-white" />}
                                </div>
                                <div className="space-y-1">
                                    <div className={cn(
                                        "p-3 rounded-xl text-sm shadow-sm leading-relaxed",
                                        msg.role === "user"
                                            ? "bg-white text-gray-800 rounded-tr-none border border-gray-100 font-medium"
                                            : "bg-primary text-white rounded-tl-none"
                                    )}>
                                        {msg.content}
                                    </div>
                                    <p className={cn(
                                        "text-[9px] font-semibold uppercase tracking-[0.15em] text-gray-300 px-1",
                                        msg.role === "user" ? "text-right" : "text-left"
                                    )}>
                                        {msg.role === "user" ? "You" : "AI Assistant"}
                                    </p>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex gap-3 max-w-[85%] animate-in fade-in duration-300">
                                <div className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-sm">
                                    <Bot className="h-4 w-4 text-white" />
                                </div>
                                <div className="p-4 rounded-xl rounded-tl-none bg-white border border-gray-100 shadow-sm flex items-center h-9">
                                    <div className="dot-flashing ml-3" />
                                </div>
                            </div>
                        )}

                        {showLeadForm && !leadSubmitted && (
                            <div className="max-w-[95%] bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                                <p className="text-xs font-semibold text-gray-700 mb-3">Get a callback from our counsellor</p>
                                <form className="space-y-3" onSubmit={handleLeadSubmit}>
                                    <Input
                                        placeholder="Your name"
                                        value={leadForm.name}
                                        onChange={(e) => setLeadForm((prev) => ({ ...prev, name: e.target.value }))}
                                        className="h-10 rounded-xl"
                                    />
                                    <Input
                                        type="email"
                                        placeholder="Your email"
                                        value={leadForm.email}
                                        onChange={(e) => setLeadForm((prev) => ({ ...prev, email: e.target.value }))}
                                        className="h-10 rounded-xl"
                                    />
                                    <Input
                                        placeholder="Phone (optional)"
                                        value={leadForm.phone}
                                        onChange={(e) => setLeadForm((prev) => ({ ...prev, phone: e.target.value }))}
                                        className="h-10 rounded-xl"
                                    />
                                    <Input
                                        placeholder="Interested in (optional)"
                                        value={leadForm.interest}
                                        onChange={(e) => setLeadForm((prev) => ({ ...prev, interest: e.target.value }))}
                                        className="h-10 rounded-xl"
                                    />
                                    <div className="flex items-center gap-2">
                                        <Button type="submit" size="sm" className="rounded-xl" disabled={isLeadSubmitting}>
                                            {isLeadSubmitting ? "Submitting..." : "Submit"}
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="rounded-xl"
                                            onClick={() => {
                                                setShowLeadForm(false);
                                                setLeadDismissed(true);
                                            }}
                                            disabled={isLeadSubmitting}
                                        >
                                            Not now
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </CardContent>

                    <CardFooter className="p-4 bg-white border-t border-gray-100">
                        <form className="flex w-full gap-3" onSubmit={handleSend}>
                            <Input
                                placeholder="Ask me anything..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                className="rounded-lg bg-gray-50 border-gray-200 focus-visible:ring-[rgba(70,53,177,0.2)] h-10 text-sm font-medium transition-all focus:bg-white"
                            />
                            <Button
                                type="submit"
                                size="icon"
                                disabled={isLoading || !inputValue.trim()}
                                className="rounded-lg bg-primary hover:opacity-90 h-10 w-10 shrink-0 shadow-lg shadow-[rgba(70,53,177,0.2)] transition-all hover:scale-105 active:scale-95 disabled:scale-100 disabled:opacity-50"
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </form>
                    </CardFooter>
                </Card>
            )}

            {/* Branded Toggle Button */}
            <Button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "h-14 w-14 rounded-2xl shadow-[0_12px_24px_-8px_rgba(70,53,177,0.5)] transition-all duration-500 hover:scale-110 active:scale-95 group relative overflow-hidden border-none",
                    isOpen
                        ? "bg-destructive rotate-90"
                        : "bg-gradient-to-br from-primary via-primary to-accent"
                )}
            >
                <div className="absolute inset-0 bg-[rgba(255,255,255,0.1)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {isOpen ? (
                    <X className="h-7 w-7 text-white relative z-10" />
                ) : (
                    <MessageCircle className="h-7 w-7 text-white relative z-10" />
                )}
            </Button>
        </div>
    );
}
