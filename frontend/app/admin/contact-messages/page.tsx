'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, Trash2, Mail } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import contactService, { ContactMessage } from '@/services/contact.service';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';

export default function ContactMessagesPage() {
    const { data: session } = useSession();
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchMessages = useCallback(async () => {
        try {
            setLoading(true);
            const data = await contactService.getAdminMessages(page, 10, statusFilter);
            setMessages(data.items || []);
        } catch (error) {
            console.error('Failed to fetch messages:', error);
            toast.error('Failed to load messages');
        } finally {
            setLoading(false);
        }
    }, [page, statusFilter]);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    const handleStatusChange = async (id: string, newStatus: string) => {
        try {
            setUpdatingId(id);
            await contactService.updateStatus(id, newStatus);
            toast.success('Status updated');
            fetchMessages();
        } catch (error) {
            console.error('Failed to update status:', error);
            toast.error('Failed to update status');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this message?')) return;
        try {
            await contactService.deleteMessage(id);
            toast.success('Message deleted');
            fetchMessages();
        } catch (error) {
            console.error('Failed to delete message:', error);
            toast.error('Failed to delete message');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'NEW':
                return <Badge variant="default" className="bg-blue-500 hover:bg-blue-600">New</Badge>;
            case 'READ':
                return <Badge variant="secondary">Read</Badge>;
            case 'REPLIED':
                return <Badge variant="default" className="bg-green-500 hover:bg-green-600">Replied</Badge>;
            case 'ARCHIVED':
                return <Badge variant="outline">Archived</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">Contact Messages</h1>
                    <p className="text-muted-foreground">Manage general inquiries from the contact form.</p>
                </div>
                <div className="flex gap-4">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-40 bg-white">
                            <SelectValue placeholder="Filter Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Messages</SelectItem>
                            <SelectItem value="NEW">New</SelectItem>
                            <SelectItem value="READ">Read</SelectItem>
                            <SelectItem value="REPLIED">Replied</SelectItem>
                            <SelectItem value="ARCHIVED">Archived</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button onClick={fetchMessages} variant="outline" size="icon">
                        <Mail className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <Card className="shadow-sm border-gray-100">
                <CardContent className="p-0">
                    {loading ? (
                        <div className="text-center py-20 text-muted-foreground italic">Loading messages...</div>
                    ) : messages.length === 0 ? (
                        <div className="text-center py-20 text-muted-foreground">No messages found.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-50/50">
                                        <TableHead>Sender</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Subject</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {messages.map((msg) => (
                                        <TableRow key={msg.id} className="hover:bg-gray-50/50 transition-colors">
                                            <TableCell className="font-medium">{msg.name}</TableCell>
                                            <TableCell>{msg.email}</TableCell>
                                            <TableCell className="max-w-[200px] truncate">{msg.subject || '-'}</TableCell>
                                            <TableCell>
                                                <Select
                                                    value={msg.status}
                                                    onValueChange={(val) => handleStatusChange(msg.id, val)}
                                                    disabled={updatingId === msg.id}
                                                >
                                                    <SelectTrigger className="w-[110px] h-8 text-xs border-none bg-transparent hover:bg-gray-100 p-0 focus:ring-0">
                                                        <div className="flex items-center">
                                                            {getStatusBadge(msg.status)}
                                                        </div>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="NEW">New</SelectItem>
                                                        <SelectItem value="READ">Read</SelectItem>
                                                        <SelectItem value="REPLIED">Replied</SelectItem>
                                                        <SelectItem value="ARCHIVED">Archived</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {new Date(msg.createdAt).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <Dialog open={isDialogOpen && selectedMessage?.id === msg.id} onOpenChange={(open) => {
                                                    if (!open) setIsDialogOpen(false);
                                                }}>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-8 w-8 p-0"
                                                        onClick={() => {
                                                            setSelectedMessage(msg);
                                                            setIsDialogOpen(true);
                                                            if (msg.status === 'NEW') handleStatusChange(msg.id, 'READ');
                                                        }}
                                                    >
                                                        <Eye className="h-4 w-4 text-gray-500" />
                                                    </Button>
                                                    <DialogContent className="sm:max-w-[500px]">
                                                        <DialogHeader>
                                                            <div className="flex justify-between items-start">
                                                                <DialogTitle>Message from {selectedMessage?.name}</DialogTitle>
                                                                {selectedMessage && getStatusBadge(selectedMessage.status)}
                                                            </div>
                                                            <DialogDescription>
                                                                Received on {selectedMessage && new Date(selectedMessage.createdAt).toLocaleString()}
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        <div className="space-y-4 py-4">
                                                            <div className="grid grid-cols-4 items-start gap-4">
                                                                <span className="text-sm font-semibold text-gray-500">Email:</span>
                                                                <span className="col-span-3 text-sm">{selectedMessage?.email}</span>
                                                            </div>
                                                            <div className="grid grid-cols-4 items-start gap-4">
                                                                <span className="text-sm font-semibold text-gray-500">Subject:</span>
                                                                <span className="col-span-3 text-sm">{selectedMessage?.subject || 'N/A'}</span>
                                                            </div>
                                                            <div className="pt-4 border-t border-gray-100">
                                                                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                                                                    {selectedMessage?.message}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                                            <Button variant="outline" className="rounded-lg" onClick={() => setIsDialogOpen(false)}>Close</Button>
                                                            <Button className="bg-primary rounded-lg" asChild>
                                                                <a href={`mailto:${selectedMessage?.email}`}>Reply via Email</a>
                                                            </Button>
                                                        </div>
                                                    </DialogContent>
                                                </Dialog>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-500"
                                                    onClick={() => handleDelete(msg.id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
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