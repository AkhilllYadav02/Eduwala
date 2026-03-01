"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { testimonialService, type TestimonialRecord, type TestimonialStatus } from "@/services/testimonial.service";
import { toast } from "sonner";

export default function AdminTestimonialsPage() {
    const [items, setItems] = useState<TestimonialRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<TestimonialStatus | "ALL">("ALL");
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            const data = await testimonialService.getAdmin(statusFilter);
            setItems(data);
        } catch (error) {
            console.error("Failed to load testimonials", error);
            toast.error("Failed to load testimonials");
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const updateStatus = async (id: string, status: TestimonialStatus) => {
        try {
            setUpdatingId(id);
            await testimonialService.updateStatus(id, {
                status,
                adminNote: adminNotes[id]?.trim() || undefined
            });
            toast.success("Status updated");
            await loadData();
        } catch (error) {
            console.error("Failed to update status", error);
            toast.error("Failed to update status");
        } finally {
            setUpdatingId(null);
        }
    };

    const getBadge = (status: TestimonialStatus) => {
        if (status === "APPROVED") return <Badge className="bg-green-600 hover:bg-green-600">Approved</Badge>;
        if (status === "REJECTED") return <Badge variant="destructive">Rejected</Badge>;
        return <Badge variant="secondary">Pending</Badge>;
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">Testimonials Moderation</h1>
                    <p className="text-muted-foreground">Approve or reject student-submitted testimonials for landing page visibility.</p>
                </div>
                <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as TestimonialStatus | "ALL")}>
                    <SelectTrigger className="w-44 bg-white">
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">All</SelectItem>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <Card className="shadow-sm border-gray-100">
                <CardHeader>
                    <CardTitle>Student Testimonials</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p className="text-sm text-muted-foreground py-6">Loading...</p>
                    ) : items.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-6">No testimonials found for the selected filter.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Student</TableHead>
                                        <TableHead>Rating</TableHead>
                                        <TableHead>Quote</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Admin Note</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {items.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                <p className="font-medium">{item.user?.name || "Unknown Student"}</p>
                                                <p className="text-xs text-muted-foreground">{item.user?.email || ""}</p>
                                            </TableCell>
                                            <TableCell>{item.rating}/5</TableCell>
                                            <TableCell className="max-w-sm text-sm">{item.quote}</TableCell>
                                            <TableCell>{getBadge(item.status)}</TableCell>
                                            <TableCell className="min-w-56">
                                                <Textarea
                                                    value={adminNotes[item.id] ?? item.adminNote ?? ""}
                                                    onChange={(event) =>
                                                        setAdminNotes((prev) => ({ ...prev, [item.id]: event.target.value }))
                                                    }
                                                    className="min-h-20 text-xs"
                                                    placeholder="Optional admin note"
                                                />
                                            </TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <Button
                                                    size="sm"
                                                    disabled={updatingId === item.id}
                                                    onClick={() => updateStatus(item.id, "APPROVED")}
                                                    className="bg-green-600 hover:bg-green-700"
                                                >
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    disabled={updatingId === item.id}
                                                    onClick={() => updateStatus(item.id, "REJECTED")}
                                                >
                                                    Reject
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={updatingId === item.id}
                                                    onClick={() => updateStatus(item.id, "PENDING")}
                                                >
                                                    Mark Pending
                                                </Button>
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
