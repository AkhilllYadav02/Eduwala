"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    Search, Trash2, Ban, MoreHorizontal, Plus, UserCog, Loader2,
    ArrowUpDown, ArrowUp, ArrowDown, Shield, GraduationCap,
    Megaphone, BadgeDollarSign, Headphones, Crown, User, Key, Save
} from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import adminService from "@/services/admin.service";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdvancedFilters } from "@/components/admin/FilterBar";
import { ExportButton } from "@/components/admin/ExportData";
import { Checkbox } from "@/components/ui/checkbox";

// Define User Interface
interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt?: string;
    careerGoal?: string;
    targetExam?: string;
    enrollmentCount?: number;
    testsTaken?: number;
    totalSpent?: number;
    engagementScore?: number;
    healthStatus?: 'ACTIVE' | 'AT_RISK' | 'INACTIVE';
    lastActivityDate?: string;
    learningStreak?: number;
}

// Skeleton loader for table rows
function TableRowSkeleton() {
    return (
        <TableRow>
            <TableCell className="w-12"><Skeleton className="h-4 w-4" /></TableCell>
            <TableCell><Skeleton className="h-4 w-32" /></TableCell>
            <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-40" /></TableCell>
            <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
            <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
            <TableCell className="text-center hidden md:table-cell"><Skeleton className="h-6 w-8 mx-auto" /></TableCell>
            <TableCell className="text-center hidden md:table-cell"><Skeleton className="h-6 w-8 mx-auto" /></TableCell>
            <TableCell className="hidden xl:table-cell"><Skeleton className="h-4 w-20" /></TableCell>
            <TableCell className="hidden sm:table-cell"><Skeleton className="h-6 w-16" /></TableCell>
            <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
            <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-32" /></TableCell>
            <TableCell className="hidden xl:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
            <TableCell className="hidden sm:table-cell"><Skeleton className="h-6 w-16" /></TableCell>
            <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
        </TableRow>
    );
}

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filters, setFilters] = useState<Record<string, any>>({});
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(20);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'createdAt', direction: 'desc' });

    // Add User State
    const [isAddUserOpen, setIsAddUserOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Edit User State
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isEditUserOpen, setIsEditUserOpen] = useState(false);
    const [resetPasswordValue, setResetPasswordValue] = useState("");
    const [isResettingPassword, setIsResettingPassword] = useState(false);

    // Selected Users State
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

    const handleSelectAll = (checked: boolean | "indeterminate") => {
        if (checked === true) {
            setSelectedUsers(filteredUsers.map(u => u.id));
        } else {
            setSelectedUsers([]);
        }
    };

    const handleSelectRow = (userId: string, checked: boolean | "indeterminate") => {
        if (checked === true) {
            setSelectedUsers(prev => [...prev, userId]);
        } else {
            setSelectedUsers(prev => prev.filter(id => id !== userId));
        }
    };

    const handleBulkDelete = async () => {
        if (!confirm(`Are you sure you want to delete ${selectedUsers.length} users? This action cannot be undone.`)) return;
        const count = selectedUsers.length;
        setIsLoading(true);
        try {
            await adminService.deleteBulkUsers(selectedUsers);
            toast.success(`${count} users deleted successfully`);
            setSelectedUsers([]);
            await fetchUsers(currentPage);
        } catch (error: any) {
            const msg = error?.response?.data?.message || "Failed to delete selected users";
            toast.error(msg);
            setIsLoading(false);
        }
    };

    const fetchUsers = useCallback(async (page: number) => {
        setIsLoading(true);
        try {
            const response = await adminService.getUsers(page, pageSize);
            // Handle both old format (array) and new format (object with pagination)
            if (Array.isArray(response)) {
                const usersWithMetrics = response.map(calculateEngagementMetrics);
                setUsers(usersWithMetrics);
                setFilteredUsers(usersWithMetrics);
                setTotalPages(1);
                setTotalItems(usersWithMetrics.length);
            } else {
                const usersWithMetrics = response.data.map(calculateEngagementMetrics);
                setUsers(usersWithMetrics);
                setFilteredUsers(usersWithMetrics);
                setTotalPages(response.pagination.totalPages);
                setTotalItems(response.pagination.totalItems);
            }
        } catch (error) {
            console.error("Failed to fetch users", error);
            toast.error("Failed to load users.");
        } finally {
            setIsLoading(false);
        }
    }, [pageSize]);

    useEffect(() => {
        fetchUsers(currentPage);
    }, [currentPage, fetchUsers]);

    const getSortedUsers = () => {
        const sorted = [...filteredUsers].sort((a, b) => {
            const aValue = a[sortConfig.key as keyof User];
            const bValue = b[sortConfig.key as keyof User];

            if (aValue === undefined || bValue === undefined) return 0;

            if (typeof aValue === 'string') {
                const comparison = aValue.localeCompare(bValue as string);
                return sortConfig.direction === 'asc' ? comparison : -comparison;
            }
            if (typeof aValue === 'number') {
                const numA = aValue as number;
                const numB = bValue as number;
                return sortConfig.direction === 'asc' ? numA - numB : numB - numA;
            }
            return 0;
        });
        return sorted;
    };

    const handleSort = (key: string) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const SortIcon = ({ columnKey }: { columnKey: string }) => {
        if (sortConfig.key !== columnKey) return <ArrowUpDown className="h-4 w-4 opacity-40" />;
        return sortConfig.direction === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
    };

    // Calculate engagement metrics from user activity
    const calculateEngagementMetrics = (user: User): User => {
        // Calculate engagement score (0-100) based on activity
        const enrollmentScore = Math.min((user.enrollmentCount || 0) * 10, 40);
        const testScore = Math.min((user.testsTaken || 0) * 5, 30);
        const spendScore = Math.min((user.totalSpent || 0) / 100, 30); // Normalize spending
        const engagementScore = Math.round(enrollmentScore + testScore + spendScore);

        // Determine health status based on engagement and activity
        let healthStatus: 'ACTIVE' | 'AT_RISK' | 'INACTIVE';
        if (engagementScore >= 60) {
            healthStatus = 'ACTIVE';
        } else if (engagementScore >= 30) {
            healthStatus = 'AT_RISK';
        } else {
            healthStatus = 'INACTIVE';
        }

        // Calculate learning streak (placeholder - would come from backend)
        // For now, estimate based on enrollments and tests taken
        const learningStreak = Math.round((user.enrollmentCount || 0) + (user.testsTaken || 0) / 2);

        // Set last activity date to now (would come from backend)
        const lastActivityDate = user.lastActivityDate || new Date().toISOString();

        return {
            ...user,
            engagementScore: Math.min(engagementScore, 100),
            healthStatus,
            learningStreak,
            lastActivityDate
        };
    };

    const handleAddUser = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        const role = formData.get("role") as string;

        try {
            await adminService.createUser({ name, email, password, role });
            toast.success(`User created! Share password with them: ${password}`, { duration: 8000 });
            setIsAddUserOpen(false);
            fetchUsers(currentPage);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to create user");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditUser = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!editingUser) return;
        setIsSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const role = formData.get("role") as string;

        try {
            await adminService.updateUser(editingUser.id, { name, email });
            if (role !== editingUser.role) {
                await adminService.updateUserRole(editingUser.id, role);
            }
            toast.success("User updated successfully");
            setIsEditUserOpen(false);
            fetchUsers(currentPage);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to update user");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async () => {
        if (!editingUser || !resetPasswordValue) return;
        if (resetPasswordValue.length < 6) {
            toast.error("Password must be at least 6 characters long");
            return;
        }
        setIsResettingPassword(true);
        try {
            await adminService.resetUserPassword(editingUser.id, resetPasswordValue);
            toast.success("Password reset successfully. Share the new password with the user.");
            setResetPasswordValue("");
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to reset password");
        } finally {
            setIsResettingPassword(false);
        }
    };

    const handleUpdateRole = async (newRole: string) => {
        if (!editingUser) return;
        setIsSubmitting(true);
        try {
            await adminService.updateUserRole(editingUser.id, newRole);
            toast.success("User role updated");
            fetchUsers(currentPage);
        } catch (error: any) {
            toast.error("Failed to update role");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteUser = async (id: string) => {
        if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
        try {
            await adminService.deleteUser(id);
            toast.success("User deleted successfully");
            fetchUsers(currentPage);
        } catch (error: any) {
            const msg = error?.response?.data?.message || "Failed to delete user";
            toast.error(msg);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F172A]">User Management</h1>
                    <p className="text-muted-foreground mt-2">Manage all users, including students and staff, and their roles.</p>
                </div>
                <div className="flex items-center gap-2">
                    {selectedUsers.length > 0 && (
                        <Button variant="destructive" onClick={handleBulkDelete}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Selected ({selectedUsers.length})
                        </Button>
                    )}
                    <ExportButton
                        data={getSortedUsers()}
                        filename="users"
                        columns={['name', 'email', 'role', 'engagementScore', 'healthStatus', 'enrollmentCount', 'testsTaken', 'totalSpent']}
                        columnLabels={{
                            'name': 'Name',
                            'email': 'Email',
                            'role': 'Role',
                            'engagementScore': 'Engagement Score',
                            'healthStatus': 'Health Status',
                            'enrollmentCount': 'Enrollments',
                            'testsTaken': 'Tests Taken',
                            'totalSpent': 'Total Spent'
                        }}
                    />
                    <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
                        <DialogTrigger asChild>
                            <Button className="gap-2">
                                <Plus className="h-4 w-4" /> Add Staff
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add Staff Member</DialogTitle>
                                <DialogDescription>
                                    Create a staff account. Share the email and password with the team member so they can log in via the Staff tab on the login page.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleAddUser}>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input id="name" name="name" required />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" name="email" type="email" required />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="staff-role">Role</Label>
                                        <Select name="role" defaultValue="ADMIN" required>
                                            <SelectTrigger id="staff-role">
                                                <SelectValue placeholder="Select role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ADMIN"><div className="flex items-center gap-2"><Shield className="h-4 w-4 text-purple-500" /><span>Admin</span></div></SelectItem>
                                                <SelectItem value="MARKETING_MANAGER"><div className="flex items-center gap-2"><Megaphone className="h-4 w-4 text-pink-500" /><span>Marketing Manager</span></div></SelectItem>
                                                <SelectItem value="INSTITUTION"><div className="flex items-center gap-2"><GraduationCap className="h-4 w-4 text-emerald-500" /><span>Institution</span></div></SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="password">Password</Label>
                                        <Input id="password" name="password" type="text" required placeholder="Set a password for this staff member" />
                                        <p className="text-xs text-muted-foreground">This password will be shown once in a toast — share it with the staff member immediately.</p>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Staff Member"}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <Card>
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search users by name, email or role..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <div className="px-6 pb-4">
                    <AdvancedFilters
                        filters={filters}
                        onFiltersChange={setFilters}
                        status={[
                            { label: 'Active', value: 'ACTIVE' },
                            { label: 'At Risk', value: 'AT_RISK' },
                            { label: 'Inactive', value: 'INACTIVE' }
                        ]}
                        dateRange={true}
                        scoreRange={true}
                    />
                </div>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-12">
                                        <Checkbox
                                            checked={filteredUsers.length > 0 && selectedUsers.length === filteredUsers.length}
                                            onCheckedChange={handleSelectAll}
                                            aria-label="Select all"
                                        />
                                    </TableHead>
                                    <TableHead className="cursor-pointer hover:bg-gray-100" onClick={() => handleSort('name')}>
                                        <div className="flex items-center gap-2">
                                            Name <SortIcon columnKey="name" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="cursor-pointer hover:bg-gray-100 hidden sm:table-cell" onClick={() => handleSort('email')}>
                                        <div className="flex items-center gap-2">
                                            Email <SortIcon columnKey="email" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="hidden lg:table-cell">Career Goal</TableHead>
                                    {/* <TableHead className="hidden lg:table-cell">Target Exam</TableHead> */}
                                    <TableHead className="cursor-pointer hover:bg-gray-100 hidden md:table-cell" onClick={() => handleSort('enrollmentCount')}>
                                        <div className="flex items-center gap-2">
                                            Enrollments <SortIcon columnKey="enrollmentCount" />
                                        </div>
                                    </TableHead>
                                    {/* <TableHead className="cursor-pointer hover:bg-gray-100 hidden md:table-cell" onClick={() => handleSort('testsTaken')}>
                                    <div className="flex items-center gap-2">
                                        Tests <SortIcon columnKey="testsTaken" />
                                    </div>
                                </TableHead> */}
                                    {/* <TableHead className="cursor-pointer hover:bg-gray-100 hidden xl:table-cell" onClick={() => handleSort('totalSpent')}>
                                    <div className="flex items-center gap-2">
                                        Spent <SortIcon columnKey="totalSpent" />
                                    </div>
                                </TableHead> */}
                                    {/* <TableHead className="hidden sm:table-cell">Health</TableHead> */}
                                    {/* <TableHead className="cursor-pointer hover:bg-gray-100 hidden lg:table-cell" onClick={() => handleSort('engagementScore')}>
                                    <div className="flex items-center gap-2">
                                        Engagement <SortIcon columnKey="engagementScore" />
                                    </div>
                                </TableHead> */}
                                    <TableHead className="hidden lg:table-cell">Last Activity</TableHead>
                                    {/* <TableHead className="hidden xl:table-cell">Streak</TableHead> */}
                                    <TableHead className="cursor-pointer hover:bg-gray-100 hidden sm:table-cell" onClick={() => handleSort('role')}>
                                        <div className="flex items-center gap-2">
                                            Role <SortIcon columnKey="role" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="text-right sticky right-0 bg-white shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.08)]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <>
                                        {Array.from({ length: pageSize }).map((_, i) => (
                                            <TableRowSkeleton key={i} />
                                        ))}
                                    </>
                                ) : filteredUsers.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={14} className="text-center h-24 text-muted-foreground">
                                            No users found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    getSortedUsers().map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedUsers.includes(user.id)}
                                                    onCheckedChange={(checked: boolean) => handleSelectRow(user.id, checked)}
                                                    aria-label={`Select ${user.name}`}
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium">{user.name || "N/A"}</TableCell>
                                            <TableCell className="text-sm hidden sm:table-cell">{user.email}</TableCell>
                                            <TableCell className="text-sm hidden lg:table-cell">{user.careerGoal || "-"}</TableCell>
                                            {/* <TableCell className="text-sm hidden lg:table-cell">{user.targetExam || "-"}</TableCell> */}
                                            <TableCell className="text-center hidden md:table-cell">
                                                <Badge variant="outline">{user.enrollmentCount || 0}</Badge>
                                            </TableCell>
                                            {/* <TableCell className="text-center hidden md:table-cell">
                                            <Badge variant="outline">{user.testsTaken || 0}</Badge>
                                        </TableCell> */}
                                            {/* <TableCell className="font-medium hidden xl:table-cell">₹{(user.totalSpent || 0).toLocaleString()}</TableCell> */}
                                            {/* <TableCell className="hidden sm:table-cell">
                                            <Badge
                                                variant={
                                                    user.healthStatus === 'ACTIVE' ? 'default' :
                                                        user.healthStatus === 'AT_RISK' ? 'secondary' :
                                                            'destructive'
                                                }
                                                className={
                                                    user.healthStatus === 'ACTIVE' ? 'bg-green-100 text-green-800 hover:bg-green-100' :
                                                        user.healthStatus === 'AT_RISK' ? 'bg-amber-100 text-amber-800 hover:bg-amber-100' :
                                                            'bg-red-100 text-red-800 hover:bg-red-100'
                                                }
                                            >
                                                {user.healthStatus || 'ACTIVE'}
                                            </Badge>
                                        </TableCell> */}
                                            {/* <TableCell className="hidden lg:table-cell">
                                            <div className="flex items-center gap-1 w-16">
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full ${(user.engagementScore || 0) >= 75 ? 'bg-green-500' :
                                                            (user.engagementScore || 0) >= 50 ? 'bg-blue-500' :
                                                                'bg-amber-500'
                                                            }`}
                                                        style={{ width: `${user.engagementScore || 0}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs font-medium">{user.engagementScore || 0}%</span>
                                            </div>
                                        </TableCell> */}
                                            <TableCell className="text-sm hidden lg:table-cell">
                                                {user.lastActivityDate ?
                                                    new Date(user.lastActivityDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                                    : '-'
                                                }
                                            </TableCell>
                                            {/* <TableCell className="text-center hidden xl:table-cell">
                                            <Badge variant="outline" className="bg-purple-50 border-purple-200 text-purple-700">
                                                {user.learningStreak || 0} days
                                            </Badge>
                                        </TableCell> */}
                                            <TableCell className="hidden sm:table-cell">
                                                <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                                                    {user.role}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right sticky right-0 bg-white shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.08)]">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuItem onClick={() => {
                                                            setEditingUser(user);
                                                            setIsEditUserOpen(true);
                                                        }}>
                                                            <UserCog className="mr-2 h-4 w-4" /> Edit Role
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDeleteUser(user.id)}>
                                                            <Trash2 className="mr-2 h-4 w-4" /> Delete User
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
                <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                        Showing page <span className="font-medium">{currentPage}</span> of <span className="font-medium">{totalPages}</span> ({totalItems} total users)
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1 || isLoading}
                        >
                            Previous
                        </Button>
                        <div className="flex items-center gap-2">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <Button
                                    key={page}
                                    variant={currentPage === page ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setCurrentPage(page)}
                                    disabled={isLoading}
                                    className="w-8 h-8 p-0"
                                >
                                    {page}
                                </Button>
                            ))}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages || isLoading}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </Card>

            <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Update profile details and access level for this user.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditUser} className="space-y-6">
                        <div className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="edit-name">Full Name</Label>
                                <Input id="edit-name" name="name" defaultValue={editingUser?.name} required />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="edit-email">Email Address</Label>
                                <Input id="edit-email" name="email" type="email" defaultValue={editingUser?.email} required />
                            </div>
                            <div className="grid gap-2">
                                <Label>Role</Label>
                                <Select
                                    name="role"
                                    defaultValue={editingUser?.role}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="STUDENT">
                                            <div className="flex items-center gap-2">
                                                <User className="h-4 w-4 text-blue-500" />
                                                <span>Student</span>
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="ADMIN">
                                            <div className="flex items-center gap-2">
                                                <Shield className="h-4 w-4 text-purple-500" />
                                                <span>Admin</span>
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="MARKETING_MANAGER">
                                            <div className="flex items-center gap-2">
                                                <Megaphone className="h-4 w-4 text-pink-500" />
                                                <span>Marketing Manager</span>
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="INSTITUTION">
                                            <div className="flex items-center gap-2">
                                                <GraduationCap className="h-4 w-4 text-emerald-500" />
                                                <span>Institution</span>
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="pt-4 border-t">
                            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-amber-600">
                                <Key className="h-4 w-4" /> Reset Password
                            </h4>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Enter new password"
                                    value={resetPasswordValue}
                                    onChange={(e) => setResetPasswordValue(e.target.value)}
                                    className="flex-1"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleResetPassword}
                                    disabled={!resetPasswordValue || isResettingPassword}
                                >
                                    {isResettingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : "Reset"}
                                </Button>
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">
                                Warning: This will immediately change the user's password.
                            </p>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsEditUserOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting} className="gap-2">
                                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Save Changes</>}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}