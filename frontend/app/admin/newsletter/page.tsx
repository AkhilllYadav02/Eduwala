"use client";

import { useEffect, useMemo, useState } from "react";
import adminService from "@/services/admin.service";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, RefreshCw, Send, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface Subscriber {
    id: string;
    email: string;
    isActive: boolean;
    createdAt: string;
}

interface SendNewsletterResult {
    sent: boolean;
    count: number;
    successCount: number;
    failedCount: number;
    failedRecipients?: Array<{ email: string; error: string }>;
    message: string;
}

type StatusFilter = "all" | "active" | "inactive";
type ApiHealthStatus = "checking" | "connected" | "disconnected" | "auth-error";

export default function NewsletterPage() {
    const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isComposeOpen, setIsComposeOpen] = useState(false);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [sending, setSending] = useState(false);
    const [adding, setAdding] = useState(false);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<StatusFilter>("all");
    const [subject, setSubject] = useState("");
    const [content, setContent] = useState("");
    const [newSubscriberEmail, setNewSubscriberEmail] = useState("");
    const [sendResult, setSendResult] = useState<SendNewsletterResult | null>(null);
    const [apiHealth, setApiHealth] = useState<ApiHealthStatus>("checking");

    const checkApiHealth = async () => {
        setApiHealth("checking");
        try {
            await adminService.checkApiHealth();
            setApiHealth("connected");
        } catch (error: any) {
            const status = error?.response?.status;
            if (status === 401 || status === 403) {
                setApiHealth("auth-error");
                return;
            }
            setApiHealth("disconnected");
        }
    };

    const fetchSubscribers = async (withRefreshLoader = false) => {
        try {
            if (withRefreshLoader) setRefreshing(true);
            const data = await adminService.getNewsletterSubscribers();
            setSubscribers(Array.isArray(data) ? data : []);
            setApiHealth("connected");
        } catch (error) {
            console.error("Failed to fetch subscribers", error);
            toast.error("Failed to load subscribers");
            const status = (error as any)?.response?.status;
            if (status === 401 || status === 403) {
                setApiHealth("auth-error");
            } else {
                setApiHealth("disconnected");
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        checkApiHealth();
        fetchSubscribers();
    }, []);

    const filteredSubscribers = useMemo(() => {
        return subscribers.filter((subscriber) => {
            const matchesSearch = subscriber.email.toLowerCase().includes(search.toLowerCase());
            const matchesFilter =
                filter === "all" || (filter === "active" && subscriber.isActive) || (filter === "inactive" && !subscriber.isActive);
            return matchesSearch && matchesFilter;
        });
    }, [subscribers, search, filter]);

    const activeCount = useMemo(() => subscribers.filter((sub) => sub.isActive).length, [subscribers]);
    const inactiveCount = subscribers.length - activeCount;

    const handleAddSubscriber = async () => {
        if (!newSubscriberEmail.trim()) {
            toast.error("Please enter an email address");
            return;
        }

        setAdding(true);
        try {
            const result = await adminService.addNewsletterSubscriber(newSubscriberEmail.trim());
            if (result?.usedLegacyRoute) {
                toast.info("Subscriber added using legacy endpoint. Restart backend to enable full admin controls.");
            } else {
                toast.success("Subscriber added successfully");
            }
            setNewSubscriberEmail("");
            setIsAddOpen(false);
            await fetchSubscribers(true);
        } catch (error: any) {
            console.error("Failed to add subscriber", error);
            if (error.response?.status === 409) {
                toast.error("Email already subscribed");
            } else if (error.response?.status === 400) {
                toast.error("Please enter a valid email address");
            } else {
                toast.error("Failed to add subscriber");
            }
        } finally {
            setAdding(false);
        }
    };

    const handleToggleStatus = async (subscriber: Subscriber, isActive: boolean) => {
        const previous = subscribers;
        setSubscribers((current) =>
            current.map((item) => (item.id === subscriber.id ? { ...item, isActive } : item))
        );

        try {
            await adminService.updateNewsletterSubscriberStatus(subscriber.id, isActive);
            toast.success(`Subscriber ${isActive ? "activated" : "deactivated"}`);
        } catch (error) {
            setSubscribers(previous);
            console.error("Failed to update subscriber status", error);
            toast.error("Failed to update subscriber status");
        }
    };

    const handleDeleteSubscriber = async (subscriber: Subscriber) => {
        const confirmed = window.confirm(`Delete subscriber ${subscriber.email}?`);
        if (!confirmed) return;

        const previous = subscribers;
        setSubscribers((current) => current.filter((item) => item.id !== subscriber.id));
        try {
            const result = await adminService.deleteNewsletterSubscriber(subscriber.id);
            if (result?.softDeleted) {
                toast.info("Delete route not available on this backend. Subscriber was deactivated instead.");
                await fetchSubscribers(true);
            } else {
                toast.success("Subscriber deleted");
            }
        } catch (error: any) {
            setSubscribers(previous);
            console.error("Failed to delete subscriber", error);
            if (error?.response?.status === 404) {
                toast.error("Delete endpoint unavailable. Restart backend to load latest newsletter routes.");
            } else {
                toast.error("Failed to delete subscriber");
            }
        }
    };

    const handleSendNewsletter = async () => {
        if (!subject.trim() || !content.trim()) {
            toast.error("Please fill in both subject and content");
            return;
        }

        setSending(true);
        setSendResult(null);
        try {
            const result = await adminService.sendNewsletter({
                subject: subject.trim(),
                content: content.trim(),
            });
            setSendResult(result);

            if (result.failedCount > 0) {
                toast.warning(`Sent to ${result.successCount}/${result.count}. Some deliveries failed.`);
            } else {
                toast.success(result.message || "Newsletter sent successfully");
            }

            setSubject("");
            setContent("");
        } catch (error) {
            console.error("Failed to send newsletter", error);
            toast.error("Failed to send newsletter");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">Newsletter Management</h1>
                <div className="flex flex-wrap items-center gap-2">
                    <Badge
                        variant="outline"
                        className={
                            apiHealth === "connected"
                                ? "border-green-200 bg-green-50 text-green-700"
                                : apiHealth === "auth-error"
                                    ? "border-amber-200 bg-amber-50 text-amber-700"
                                    : apiHealth === "checking"
                                        ? "border-slate-200 bg-slate-50 text-slate-600"
                                        : "border-red-200 bg-red-50 text-red-700"
                        }
                    >
                        API: {
                            apiHealth === "connected"
                                ? "Connected"
                                : apiHealth === "auth-error"
                                    ? "Auth Required"
                                    : apiHealth === "checking"
                                        ? "Checking..."
                                        : "Disconnected"
                        }
                    </Badge>

                    <Button
                        variant="outline"
                        onClick={checkApiHealth}
                        disabled={apiHealth === "checking"}
                    >
                        Recheck API
                    </Button>

                    <Button
                        variant="outline"
                        onClick={async () => {
                            await checkApiHealth();
                            await fetchSubscribers(true);
                        }}
                        disabled={refreshing}
                    >
                        <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                        Refresh
                    </Button>

                    <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline">
                                <UserPlus className="mr-2 h-4 w-4" />
                                Add Subscriber
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[460px]">
                            <DialogHeader>
                                <DialogTitle>Add Subscriber</DialogTitle>
                                <DialogDescription>
                                    Add a new email to the newsletter list.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-2 py-2">
                                <Label htmlFor="subscriberEmail">Email</Label>
                                <Input
                                    id="subscriberEmail"
                                    type="email"
                                    value={newSubscriberEmail}
                                    onChange={(e) => setNewSubscriberEmail(e.target.value)}
                                    placeholder="name@example.com"
                                />
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                                <Button onClick={handleAddSubscriber} disabled={adding}>
                                    {adding ? "Adding..." : "Add"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isComposeOpen} onOpenChange={setIsComposeOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-[#2D2B5A] hover:bg-[#1A193A]">
                                <Send className="mr-2 h-4 w-4" />
                                Compose Newsletter
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[700px]">
                            <DialogHeader>
                                <DialogTitle>Compose Newsletter</DialogTitle>
                                <DialogDescription>
                                    Send an HTML newsletter to all active subscribers.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input
                                        id="subject"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        placeholder="Newsletter subject"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="content">Content (HTML supported)</Label>
                                    <Textarea
                                        id="content"
                                        value={content}
                                        onChange={(e) => setContent(e.target.value)}
                                        placeholder="<h2>Weekly update</h2><p>Your content...</p>"
                                        className="min-h-[220px]"
                                    />
                                </div>

                                {sendResult && (
                                    <div className="rounded-md border bg-slate-50 p-3 text-sm">
                                        <p className="font-semibold text-slate-900">{sendResult.message}</p>
                                        <p className="mt-1 text-slate-700">
                                            Total: {sendResult.count} | Success: {sendResult.successCount} | Failed: {sendResult.failedCount}
                                        </p>
                                        {sendResult.failedRecipients && sendResult.failedRecipients.length > 0 && (
                                            <div className="mt-2 max-h-40 overflow-auto rounded border bg-white p-2">
                                                {sendResult.failedRecipients.map((item) => (
                                                    <p key={item.email} className="text-xs text-red-600">
                                                        {item.email}: {item.error}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsComposeOpen(false)}>Close</Button>
                                <Button onClick={handleSendNewsletter} disabled={sending} className="bg-[#2D2B5A] hover:bg-[#1A193A]">
                                    {sending ? "Sending..." : "Send Newsletter"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Subscribers</CardTitle>
                        <Mail className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-[#0F172A]">{loading ? <Skeleton className="h-8 w-16" /> : subscribers.length}</div>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Active Subscribers</CardTitle>
                        <Mail className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-[#0F172A]">
                            {loading ? <Skeleton className="h-8 w-16" /> : activeCount}
                        </div>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Inactive Subscribers</CardTitle>
                        <Mail className="h-4 w-4 text-amber-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-[#0F172A]">
                            {loading ? <Skeleton className="h-8 w-16" /> : inactiveCount}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="shadow-sm border-gray-100">
                <CardHeader className="gap-4 md:flex-row md:items-center md:justify-between">
                    <CardTitle>Subscriber List</CardTitle>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by email..."
                            className="w-full sm:w-72"
                        />
                        <div className="flex gap-2">
                            <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>All</Button>
                            <Button size="sm" variant={filter === "active" ? "default" : "outline"} onClick={() => setFilter("active")}>Active</Button>
                            <Button size="sm" variant={filter === "inactive" ? "default" : "outline"} onClick={() => setFilter("inactive")}>Inactive</Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="space-y-2">
                            {[...Array(6)].map((_, i) => (
                                <Skeleton key={i} className="h-10 w-full" />
                            ))}
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date Subscribed</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredSubscribers.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground py-10">
                                            No subscribers found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredSubscribers.map((sub) => (
                                        <TableRow key={sub.id}>
                                            <TableCell className="font-medium">{sub.email}</TableCell>
                                            <TableCell>
                                                <Badge variant={sub.isActive ? "default" : "secondary"} className={sub.isActive ? "bg-green-600 hover:bg-green-700" : ""}>
                                                    {sub.isActive ? "Active" : "Inactive"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {new Date(sub.createdAt).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center justify-end gap-3">
                                                    <Switch
                                                        checked={sub.isActive}
                                                        onCheckedChange={(checked) => handleToggleStatus(sub, checked)}
                                                        aria-label={`Toggle status for ${sub.email}`}
                                                    />
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDeleteSubscriber(sub)}
                                                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
