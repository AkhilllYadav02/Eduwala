"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import api from "@/lib/api";
import {
    ArrowLeft,
    Bot,
    Calendar,
    ChevronRight,
    Clock,
    Loader2,
    MessageCircle,
    Network,
    RefreshCw,
    Search,
    ShieldAlert,
    User,
} from "lucide-react";

type SessionSummary = {
    id: string;
    user?: { name?: string | null; email?: string | null } | null;
    _count?: { messages?: number };
    updatedAt: string;
    metadata?: { ipAddress?: string };
};

type SessionDetail = {
    id: string;
    user?: { name?: string | null; email?: string | null } | null;
    createdAt: string;
    updatedAt: string;
    messages: Array<{
        id: string;
        role: "user" | "ai";
        content: string;
        createdAt: string;
    }>;
};

export default function AiConversationsPage() {
    const [sessions, setSessions] = useState<SessionSummary[]>([]);
    const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
    const [selectedSession, setSelectedSession] = useState<SessionDetail | null>(null);
    const [relatedIpData, setRelatedIpData] = useState<{ ipAddress: string | null; sessions: SessionSummary[] }>({
        ipAddress: null,
        sessions: [],
    });
    const [isSessionsLoading, setIsSessionsLoading] = useState(true);
    const [isDetailLoading, setIsDetailLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [isMobileListView, setIsMobileListView] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchSessions = useCallback(async () => {
        setIsSessionsLoading(true);
        try {
            const response = await api.get(`/ai/conversations?page=${page}&limit=20`);
            setSessions(response.data?.sessions || []);
            setTotalPages(Math.max(1, Number(response.data?.pages || 1)));
        } catch (error) {
            console.error("Failed to fetch sessions", error);
            toast.error("Could not load conversations");
        } finally {
            setIsSessionsLoading(false);
        }
    }, [page]);

    const fetchSessionDetails = useCallback(async (id: string) => {
        setSelectedSessionId(id);
        setIsMobileListView(false);
        setIsDetailLoading(true);
        setRelatedIpData({ ipAddress: null, sessions: [] });
        try {
            const detailPromise = api.get(`/ai/conversations/${id}`);
            const relatedPromise = api.get(`/ai/conversations/${id}/related-ip`).catch(async (error) => {
                if (error?.response?.status === 404) {
                    return api.get(`/ai/conversations/related-ip/${id}`);
                }
                throw error;
            });

            const [detailResult, relatedResult] = await Promise.allSettled([detailPromise, relatedPromise]);

            if (detailResult.status === "fulfilled") {
                setSelectedSession(detailResult.value.data);
            } else {
                throw detailResult.reason;
            }

            if (relatedResult.status === "fulfilled") {
                setRelatedIpData({
                    ipAddress: relatedResult.value.data?.ipAddress || null,
                    sessions: relatedResult.value.data?.sessions || [],
                });
            } else if (relatedResult.reason?.response?.status !== 404) {
                console.error("Failed to fetch related IP sessions", relatedResult.reason);
            }
        } catch (error) {
            console.error("Failed to fetch session details", error);
            toast.error("Could not load conversation details");
        } finally {
            setIsDetailLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSessions();
    }, [fetchSessions]);

    useEffect(() => {
        if (sessions.length === 0) return;

        const existsInPage = selectedSessionId ? sessions.some((s) => s.id === selectedSessionId) : false;
        if (!selectedSessionId || !existsInPage) {
            fetchSessionDetails(sessions[0].id);
        }
    }, [sessions, selectedSessionId, fetchSessionDetails]);

    const filteredSessions = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        if (!q) return sessions;
        return sessions.filter((s) =>
            (s.user?.name || "guest").toLowerCase().includes(q) ||
            (s.user?.email || "").toLowerCase().includes(q) ||
            s.id.toLowerCase().includes(q),
        );
    }, [sessions, searchTerm]);

    const handleExportSession = () => {
        if (!selectedSession) return;
        const payload = {
            id: selectedSession.id,
            user: selectedSession.user,
            createdAt: selectedSession.createdAt,
            updatedAt: selectedSession.updatedAt,
            messages: selectedSession.messages,
        };

        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `ai-conversation-${selectedSession.id}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="p-4 md:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center">
                        <MessageCircle className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-primary tracking-tight">AI Conversations</h1>
                        <p className="text-sm text-gray-500">Audit and review user chat sessions.</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search name, email, session ID"
                            className="pl-10 h-10 rounded-xl"
                        />
                    </div>
                    <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl" onClick={fetchSessions}>
                        <RefreshCw className={cn("h-4 w-4", isSessionsLoading && "animate-spin")} />
                    </Button>
                </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-4">
                <Card className={cn("lg:col-span-4 rounded-xl border-gray-200", !isMobileListView && selectedSession && "hidden lg:flex lg:flex-col")}>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center justify-between">
                            Sessions
                            <Badge variant="secondary" className="rounded-md text-xs">
                                {filteredSessions.length}/{sessions.length}
                            </Badge>
                        </CardTitle>
                        <CardDescription className="text-xs">Latest sessions from the selected page.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 overflow-y-auto max-h-[64vh]">
                        {isSessionsLoading && (
                            <div className="py-10 flex items-center justify-center">
                                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            </div>
                        )}

                        {!isSessionsLoading && filteredSessions.length === 0 && (
                            <div className="rounded-xl border border-dashed border-gray-200 p-4 text-center text-sm text-gray-500">
                                {searchTerm ? "No matching conversations found." : "No conversations available."}
                            </div>
                        )}

                        {!isSessionsLoading && filteredSessions.map((session) => {
                            const active = selectedSessionId === session.id;
                            return (
                                <button
                                    key={session.id}
                                    onClick={() => fetchSessionDetails(session.id)}
                                    className={cn(
                                        "w-full text-left p-2.5 rounded-lg border transition-colors",
                                        active ? "bg-primary text-white border-primary" : "bg-white border-gray-200 hover:bg-gray-50"
                                    )}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold truncate">{session.user?.name || "Guest User"}</p>
                                            <p className={cn("text-xs truncate", active ? "text-white/70" : "text-gray-500")}>
                                                {session.user?.email || "No email"}
                                            </p>
                                        </div>
                                        <ChevronRight className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-gray-400")} />
                                    </div>
                                    <div className={cn("mt-2 flex items-center gap-2 text-[11px]", active ? "text-white/80" : "text-gray-500")}>
                                        <Clock className="h-3 w-3" />
                                        <span>{new Date(session.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                                        <span>•</span>
                                        <span>{session._count?.messages || 0} msgs</span>
                                    </div>
                                </button>
                            );
                        })}
                    </CardContent>
                    <CardFooter className="pt-3 flex items-center justify-between border-t border-gray-100">
                        <Button
                            variant="outline"
                            size="sm"
                            className="rounded-lg"
                            disabled={page <= 1 || isSessionsLoading}
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                        >
                            Previous
                        </Button>
                        <span className="text-xs text-gray-500">Page {page} / {totalPages}</span>
                        <Button
                            variant="outline"
                            size="sm"
                            className="rounded-lg"
                            disabled={page >= totalPages || isSessionsLoading}
                            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                        >
                            Next
                        </Button>
                    </CardFooter>
                </Card>

                <Card className={cn("lg:col-span-8 rounded-xl border-gray-200 min-h-[70vh]", (isMobileListView || !selectedSession) && "hidden lg:flex lg:flex-col")}>
                    {isDetailLoading ? (
                        <div className="flex-1 flex items-center justify-center">
                            <div className="text-center">
                                <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
                                <p className="text-sm text-gray-500 mt-2">Loading conversation...</p>
                            </div>
                        </div>
                    ) : selectedSession ? (
                        <>
                            <CardHeader className="pb-3 border-b border-gray-100">
                                <div className="flex items-start gap-3">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="lg:hidden h-8 w-8"
                                        onClick={() => {
                                            setSelectedSession(null);
                                            setIsMobileListView(true);
                                        }}
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                    </Button>
                                    <div className="h-10 w-10 rounded-lg bg-primary text-white flex items-center justify-center">
                                        <User className="h-5 w-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <CardTitle className="text-lg font-semibold truncate">
                                            {selectedSession.user?.name || "Guest User"}
                                        </CardTitle>
                                        <CardDescription className="text-xs flex items-center gap-1 mt-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {new Date(selectedSession.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-3 overflow-y-auto max-h-[52vh] py-3">
                                {selectedSession.messages.length === 0 && (
                                    <div className="rounded-xl border border-dashed border-gray-200 p-4 text-center text-sm text-gray-500">
                                        No messages in this session.
                                    </div>
                                )}

                                {selectedSession.messages.map((message) => (
                                    <div key={message.id} className={cn("flex gap-3 max-w-[92%]", message.role === "user" ? "ml-auto flex-row-reverse" : "")}>
                                        <div className={cn(
                                            "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
                                            message.role === "user" ? "bg-accent text-white" : "bg-primary text-white"
                                        )}>
                                            {message.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                                        </div>
                                        <div className="space-y-1">
                                            <div className={cn(
                                                "rounded-lg px-3 py-2 text-sm leading-relaxed border",
                                                message.role === "user"
                                                    ? "bg-white text-gray-800 border-gray-200"
                                                    : "bg-primary text-white border-primary"
                                            )}>
                                                {message.content}
                                            </div>
                                            <p className={cn("text-[10px] text-gray-400", message.role === "user" ? "text-right" : "text-left")}>
                                                {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>

                            <CardFooter className="border-t border-gray-100 pt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                                <div className="w-full space-y-2">
                                    {relatedIpData.ipAddress && (
                                        <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                                            <p className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                                                <Network className="h-3.5 w-3.5 text-primary" />
                                                Same IP: <span className="font-mono">{relatedIpData.ipAddress}</span>
                                            </p>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {relatedIpData.sessions.length > 0 ? relatedIpData.sessions.slice(0, 6).map((s) => (
                                                    <Button
                                                        key={s.id}
                                                        variant="outline"
                                                        size="sm"
                                                        className="rounded-md h-7 text-[11px]"
                                                        onClick={() => fetchSessionDetails(s.id)}
                                                    >
                                                        {(s.user?.name || "Guest").slice(0, 14)} ({s._count?.messages || 0})
                                                    </Button>
                                                )) : (
                                                    <span className="text-[11px] text-gray-500">No other sessions from this IP.</span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    <div className="text-xs text-gray-500 flex items-center gap-1.5">
                                        <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                                        Session logs are available for auditing.
                                    </div>
                                </div>
                                <Button variant="outline" className="rounded-lg w-full md:w-auto" onClick={handleExportSession}>
                                    Export Logs
                                </Button>
                            </CardFooter>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-center p-8">
                            <div>
                                <MessageCircle className="h-8 w-8 text-primary/40 mx-auto mb-2" />
                                <p className="text-sm text-gray-500">Select a session to view messages.</p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
