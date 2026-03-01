"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { Bot, Plus, RefreshCw, Send, Sparkles, Trash2, User } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import aiService from "@/services/ai.service";
import aiConfigService from "@/services/ai-config.service";
import { toast } from "sonner";

interface Message {
    role: "user" | "ai";
    content: string;
}

export default function AdminAiChatPage() {
    const { data: session } = useSession();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isConfigLoading, setIsConfigLoading] = useState(true);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [welcomeMessage, setWelcomeMessage] = useState("Hi! I'm EduWala AI. How can I help you today?");
    const [isSoundEnabled, setIsSoundEnabled] = useState(false);
    const [isErrorToastEnabled, setIsErrorToastEnabled] = useState(true);
    const scrollRef = useRef<HTMLDivElement>(null);

    const loadConfig = useCallback(async () => {
        setIsConfigLoading(true);
        try {
            const [welcomeConfig, soundConfig, errorToastConfig] = await Promise.all([
                aiConfigService.getConfig("chat_welcome_message"),
                aiConfigService.getConfig("chat_sound_enabled"),
                aiConfigService.getConfig("chat_error_toast_enabled"),
            ]);
            const welcomeMsg = welcomeConfig?.value || "Hi! I'm EduWala AI. How can I help you today?";
            setWelcomeMessage(welcomeMsg);
            setIsSoundEnabled(soundConfig ? soundConfig.value === "true" : false);
            setIsErrorToastEnabled(errorToastConfig ? errorToastConfig.value !== "false" : true);
            setMessages((prev) => (prev.length === 0 ? [{ role: "ai", content: welcomeMsg }] : prev));
        } catch {
            setMessages((prev) =>
                prev.length === 0
                    ? [{ role: "ai", content: "Hi! I'm EduWala AI. How can I help you today?" }]
                    : prev
            );
        } finally {
            setIsConfigLoading(false);
        }
    }, []);

    useEffect(() => {
        loadConfig();
    }, [loadConfig]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleNewSession = () => {
        setSessionId(null);
        setMessages([{ role: "ai", content: welcomeMessage }]);
        setInputValue("");
    };

    const handleClearMessages = () => {
        setMessages([{ role: "ai", content: welcomeMessage }]);
        setInputValue("");
    };

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim() || isLoading) return;

        const userContent = inputValue.trim();
        setInputValue("");
        setMessages((prev) => [...prev, { role: "user", content: userContent }]);
        setIsLoading(true);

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

        try {
            const userId = (session?.user as { id?: string } | undefined)?.id;
            const data = await aiService.chatWithAi(
                userContent,
                messages,
                userId,
                sessionId || undefined
            );

            if (data.sessionId && !sessionId) {
                setSessionId(data.sessionId);
            }

            setMessages((prev) => [...prev, { role: "ai", content: data.response }]);
            playNotificationTone();
        } catch (error) {
            setMessages((prev) => [...prev, { role: "ai", content: "Sorry, I encountered an error. Please try again." }]);
            if (isErrorToastEnabled) {
                const isTimeout = (error as any)?.code === "ECONNABORTED";
                toast.error(isTimeout ? "AI response timed out. Please try again." : "Chat request failed. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-4 md:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10">
                        <Bot className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-primary tracking-tight">Admin AI Chat</h1>
                        <p className="text-sm text-gray-500">Live assistant console for internal team workflows.</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-lg" onClick={loadConfig} disabled={isLoading || isConfigLoading}>
                        <RefreshCw className={cn("h-4 w-4 mr-2", isConfigLoading && "animate-spin")} />
                        Reload
                    </Button>
                    <Button variant="outline" className="rounded-lg" onClick={handleClearMessages} disabled={isLoading}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Clear
                    </Button>
                    <Button className="rounded-lg" onClick={handleNewSession} disabled={isLoading}>
                        <Plus className="h-4 w-4 mr-2" />
                        New Session
                    </Button>
                </div>
            </div>

            <Card className="h-[calc(100vh-13rem)] min-h-[540px] rounded-xl border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <CardHeader className="bg-primary p-4 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="h-9 w-9 rounded-lg bg-white/20 flex items-center justify-center">
                            <Bot className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-white text-base font-semibold tracking-tight flex items-center gap-2">
                                AI Chat <Sparkles className="h-3 w-3 text-accent" />
                            </CardTitle>
                            <p className="text-white/75 text-[11px] font-medium">
                                {sessionId ? `Session: ${sessionId.slice(0, 12)}...` : "New Session"}
                            </p>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50" ref={scrollRef}>
                    {messages.map((msg, i) => (
                        <div
                            key={i}
                            className={cn(
                                "flex gap-3 max-w-[90%]",
                                msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                            )}
                        >
                            <div className={cn(
                                "h-9 w-9 rounded-xl flex items-center justify-center shrink-0",
                                msg.role === "user" ? "bg-accent" : "bg-primary"
                            )}>
                                {msg.role === "user" ? <User className="h-5 w-5 text-white" /> : <Bot className="h-5 w-5 text-white" />}
                            </div>
                            <div className={cn(
                                "p-3 rounded-lg text-sm shadow-sm leading-relaxed",
                                msg.role === "user"
                                    ? "bg-white text-gray-800 rounded-tr-none border border-gray-100 font-medium"
                                    : "bg-primary text-white rounded-tl-none"
                            )}>
                                {msg.content}
                            </div>
                        </div>
                    ))}

                    {isLoading && (
                        <div className="flex gap-3 max-w-[90%]">
                            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center shrink-0">
                                <Bot className="h-5 w-5 text-white" />
                            </div>
                            <div className="p-3 rounded-lg rounded-tl-none bg-white border border-gray-100 text-sm text-gray-500">
                                Thinking...
                            </div>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="p-4 bg-white border-t border-gray-100">
                    <form className="flex w-full gap-3" onSubmit={handleSend}>
                        <Input
                            placeholder="Ask EduWala AI..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            className="rounded-lg bg-gray-50 border-gray-200 h-11"
                            disabled={isConfigLoading}
                        />
                        <Button
                            type="submit"
                            size="icon"
                            disabled={isLoading || isConfigLoading || !inputValue.trim()}
                            className="rounded-lg bg-primary hover:bg-primary/90 h-11 w-11 shrink-0"
                        >
                            <Send className="h-5 w-5" />
                        </Button>
                    </form>
                </CardFooter>
            </Card>
        </div>
    );
}
