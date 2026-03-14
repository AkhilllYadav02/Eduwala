"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, Filter, X, CalendarIcon, Clock, Shield } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";

interface AuditLog {
    id: string;
    adminId: string;
    action: string;
    resource: string;
    resourceId: string;
    status: string;
    changes?: string;
    ipAddress?: string;
    userAgent?: string;
    details?: string;
    createdAt: string;
}

interface PaginatedResponse {
    data: AuditLog[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [pageSize, setPageSize] = useState(20);

    // Filters
    const [actionFilter, setActionFilter] = useState("");
    const [resourceFilter, setResourceFilter] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    // Available filter options
    const actions = [
        "CREATE_USER", "UPDATE_USER", "DELETE_USER",
        "CREATE_COURSE", "UPDATE_COURSE", "DELETE_COURSE",
        "CREATE_COUPON", "UPDATE_COUPON", "DELETE_COUPON",
        "CREATE_BLOG", "UPDATE_BLOG", "DELETE_BLOG",
        "PUBLISH_BLOG", "UPDATE_SETTINGS", "LOGIN_ADMIN",
        "ENABLE_2FA", "DISABLE_2FA", "VIEW_ANALYTICS", "EXPORT_DATA"
    ];

    const resources = [
        "User", "Course", "Coupon", "Blog", "Settings", "Auth", "Analytics"
    ];

    useEffect(() => {
        fetchAuditLogs();
    }, [currentPage, actionFilter, resourceFilter, startDate, endDate]);

    async function fetchAuditLogs() {
        try {
            setIsLoading(true);
            const params = new URLSearchParams({
                limit: pageSize.toString(),
                offset: ((currentPage - 1) * pageSize).toString(),
            });

            if (actionFilter) params.append("action", actionFilter);
            if (resourceFilter) params.append("resource", resourceFilter);
            if (startDate) params.append("startDate", startDate);
            if (endDate) params.append("endDate", endDate);

            const response = await api.get<PaginatedResponse>(`/audit/logs?${params.toString()}`);

            if (response.data) {
                setLogs(response.data.data || []);
                setTotalPages(response.data.totalPages || 1);
            }
        } catch (error) {
            console.error("Failed to fetch audit logs:", error);
            toast.error("Failed to load audit logs");
        } finally {
            setIsLoading(false);
        }
    }

    function handleClearFilters() {
        setActionFilter("");
        setResourceFilter("");
        setStartDate("");
        setEndDate("");
        setCurrentPage(1);
    }

    function getStatusBadgeColor(status: string) {
        return status === "SUCCESS" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
    }

    function formatDate(dateString: string) {
        try {
            return new Date(dateString).toLocaleString();
        } catch {
            return dateString;
        }
    }

    function exportToCSV() {
        const headers = ["Timestamp", "Admin ID", "Action", "Resource", "Status", "IP Address", "Details"];
        const csvData = logs.map(log => [
            formatDate(log.createdAt),
            log.adminId,
            log.action,
            log.resource,
            log.status,
            log.ipAddress || "N/A",
            log.details || "N/A"
        ]);

        const csv = [headers, ...csvData].map(row => row.map(cell => `"${cell}"`).join(",")).join("\n");

        const element = document.createElement("a");
        element.setAttribute("href", `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`);
        element.setAttribute("download", `audit-logs-${new Date().toISOString().split('T')[0]}.csv`);
        element.style.display = "none";
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);

        toast.success("Audit logs exported as CSV");
    }

    return (
        <div className="flex-1 space-y-8 p-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Shield className="w-8 h-8 text-primary" />
                    Audit Logs
                </h1>
                <p className="text-gray-500 mt-2">View and monitor all admin activities and system changes</p>
            </div>

            {/* Filters Section */}
            <Card className="bg-gray-50 border-gray-200">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Filter className="w-5 h-5 text-primary" />
                            <CardTitle>Filters</CardTitle>
                        </div>
                        <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                            <X className="w-4 h-4 mr-1" />
                            Clear All
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="action">Action</Label>
                            <Select value={actionFilter || "all"} onValueChange={(v) => setActionFilter(v === "all" ? "" : v)}>
                                <SelectTrigger id="action">
                                    <SelectValue placeholder="All Actions" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Actions</SelectItem>
                                    {actions.map(action => (
                                        <SelectItem key={action} value={action}>{action}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="resource">Resource</Label>
                            <Select value={resourceFilter || "all"} onValueChange={(v) => setResourceFilter(v === "all" ? "" : v)}>
                                <SelectTrigger id="resource">
                                    <SelectValue placeholder="All Resources" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Resources</SelectItem>
                                    {resources.map(resource => (
                                        <SelectItem key={resource} value={resource}>{resource}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="startDate">From Date</Label>
                            <Input
                                id="startDate"
                                type="date"
                                value={startDate}
                                onChange={(e) => {
                                    setStartDate(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="endDate">To Date</Label>
                            <Input
                                id="endDate"
                                type="date"
                                value={endDate}
                                onChange={(e) => {
                                    setEndDate(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Export Button */}
            <div className="flex justify-end">
                <Button onClick={exportToCSV} variant="outline" className="gap-2">
                    <Download className="w-4 h-4" />
                    Export to CSV
                </Button>
            </div>

            {/* Logs Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Activity Logs</CardTitle>
                    <CardDescription>A complete history of all admin actions</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center p-12">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                                <p className="text-gray-500">Loading audit logs...</p>
                            </div>
                        </div>
                    ) : logs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-12">
                            <FileText className="w-12 h-12 text-gray-300 mb-4" />
                            <p className="text-gray-500 text-center">No audit logs found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200 bg-gray-50">
                                        <th className="text-left p-4 font-semibold text-gray-700">Timestamp</th>
                                        <th className="text-left p-4 font-semibold text-gray-700">Admin ID</th>
                                        <th className="text-left p-4 font-semibold text-gray-700">Action</th>
                                        <th className="text-left p-4 font-semibold text-gray-700">Resource</th>
                                        <th className="text-left p-4 font-semibold text-gray-700">Status</th>
                                        <th className="text-left p-4 font-semibold text-gray-700">IP Address</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map((log) => (
                                        <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-4 h-4 text-gray-400" />
                                                    <span className="text-xs text-gray-600">{formatDate(log.createdAt)}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">{log.adminId.substring(0, 8)}...</code>
                                            </td>
                                            <td className="p-4">
                                                <Badge variant="outline" className="font-mono text-xs">{log.action}</Badge>
                                            </td>
                                            <td className="p-4">
                                                <Badge variant="secondary">{log.resource}</Badge>
                                            </td>
                                            <td className="p-4">
                                                <Badge className={getStatusBadgeColor(log.status)}>
                                                    {log.status}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-xs text-gray-500">{log.ipAddress || "N/A"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {logs.length > 0 && (
                        <div className="flex items-center justify-between mt-6 border-t border-gray-200 pt-4">
                            <span className="text-sm text-gray-600">
                                Page {currentPage} of {totalPages} Ã¢â‚¬Â¢ {logs.length} logs shown
                            </span>
                            <div className="flex gap-2">
                                <Button
                                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                    disabled={currentPage === 1}
                                    variant="outline"
                                    size="sm"
                                >
                                    Previous
                                </Button>
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    const page = Math.max(1, currentPage - 2) + i;
                                    if (page <= totalPages) {
                                        return (
                                            <Button
                                                key={page}
                                                onClick={() => setCurrentPage(page)}
                                                variant={page === currentPage ? "default" : "outline"}
                                                size="sm"
                                            >
                                                {page}
                                            </Button>
                                        );
                                    }
                                    return null;
                                })}
                                <Button
                                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                    disabled={currentPage === totalPages}
                                    variant="outline"
                                    size="sm"
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}