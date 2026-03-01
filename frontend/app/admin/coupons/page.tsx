"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Plus, Ticket } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import adminService from "@/services/admin.service";

interface Coupon {
    id: string;
    code: string;
    discountType: string;
    value: number;
    validUntil?: string;
    isActive: boolean;
}

export default function CouponsPage() {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [filteredCoupons, setFilteredCoupons] = useState<Coupon[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentCoupon, setCurrentCoupon] = useState<{
        id?: string;
        code: string;
        discountType: string;
        value: number;
        validUntil: string;
    }>({
        code: "",
        discountType: "PERCENTAGE",
        value: 0,
        validUntil: ""
    });
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    useEffect(() => {
        const fetchCoupons = async () => {
            try {
                const data = await adminService.getCoupons();
                setCoupons(data);
                setFilteredCoupons(data);
            } catch (error) {
                console.error("Failed to fetch coupons", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCoupons();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            const filtered = coupons.filter(coupon =>
                coupon.code.toLowerCase().includes(lowerQuery)
            );
            setFilteredCoupons(filtered);
        } else {
            setFilteredCoupons(coupons);
        }
    }, [searchQuery, coupons]);

    const handleSaveCoupon = async () => {
        if (!currentCoupon.code || !currentCoupon.value) {
            toast.error("Please fill in all required fields");
            return;
        }
        try {
            setIsSaving(true);
            if (currentCoupon.id) {
                await adminService.updateCoupon(currentCoupon.id, currentCoupon);
                toast.success("Coupon updated successfully");
            } else {
                await adminService.createCoupon(currentCoupon);
                toast.success("Coupon created successfully");
            }
            setIsDialogOpen(false);
            setCurrentCoupon({ code: "", discountType: "PERCENTAGE", value: 0, validUntil: "" });
            // Refresh list
            const data = await adminService.getCoupons();
            setCoupons(data);
        } catch (error) {
            console.error("Failed to save coupon", error);
            toast.error("Failed to save coupon");
        } finally {
            setIsSaving(false);
        }
    };

    const handleEditClick = (coupon: Coupon) => {
        setCurrentCoupon({
            id: coupon.id,
            code: coupon.code,
            discountType: coupon.discountType,
            value: coupon.value,
            validUntil: coupon.validUntil ? new Date(coupon.validUntil).toISOString().split('T')[0] : ""
        });
        setIsDialogOpen(true);
    };

    const handleCreateClick = () => {
        setCurrentCoupon({ code: "", discountType: "PERCENTAGE", value: 0, validUntil: "" });
        setIsDialogOpen(true);
    };

    const handleDeleteCoupon = async (id: string) => {
        if (!confirm("Are you sure you want to delete this coupon? This action cannot be undone.")) return;
        try {
            await adminService.deleteCoupon(id);
            toast.success("Coupon deleted");
            const data = await adminService.getCoupons();
            setCoupons(data);
        } catch (error) {
            console.error("Failed to delete coupon", error);
            toast.error("Failed to delete coupon");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F172A]">Coupons & Offers</h1>
                    <p className="text-muted-foreground mt-2">Manage discount codes and promotional offers.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2 bg-[#2D2B5A] hover:bg-[#1E1B4B]" onClick={handleCreateClick}>
                            <Plus className="h-4 w-4" />
                            Create Coupon
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{currentCoupon.id ? "Edit Coupon" : "Create New Coupon"}</DialogTitle>
                            <DialogDescription>
                                {currentCoupon.id ? "Update existing discount code." : "Add a new discount code for students."}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="code">Coupon Code <span className="text-red-500">*</span></Label>
                                <Input
                                    id="code"
                                    placeholder="e.g., SUMMER2025"
                                    value={currentCoupon.code}
                                    onChange={(e) => setCurrentCoupon({ ...currentCoupon, code: e.target.value.toUpperCase() })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="type">Discount Type</Label>
                                    <Select
                                        value={currentCoupon.discountType}
                                        onValueChange={(value) => setCurrentCoupon({ ...currentCoupon, discountType: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="PERCENTAGE">Percentage (%)</SelectItem>
                                            <SelectItem value="FIXED">Fixed Amount (₹)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="value">Value <span className="text-red-500">*</span></Label>
                                    <Input
                                        id="value"
                                        type="number"
                                        placeholder="0"
                                        value={currentCoupon.value}
                                        onChange={(e) => setCurrentCoupon({ ...currentCoupon, value: Number(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="expiry">Valid Until (Optional)</Label>
                                <Input
                                    id="expiry"
                                    type="date"
                                    value={currentCoupon.validUntil}
                                    onChange={(e) => setCurrentCoupon({ ...currentCoupon, validUntil: e.target.value })}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                            <Button onClick={handleSaveCoupon} disabled={isSaving}>
                                {isSaving ? "Saving..." : (currentCoupon.id ? "Update Coupon" : "Create Coupon")}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search coupons..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Code</TableHead>
                                <TableHead>Discount</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Expiry</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow><TableCell colSpan={6} className="text-center h-24">Loading coupons...</TableCell></TableRow>
                            ) : filteredCoupons.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="text-center h-24">No coupons found.</TableCell></TableRow>
                            ) : (
                                filteredCoupons.map((coupon) => (
                                    <TableRow key={coupon.id}>
                                        <TableCell className="font-medium font-mono">
                                            <div className="flex items-center gap-2">
                                                <Ticket className="h-4 w-4 text-purple-600" />
                                                {coupon.code}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {coupon.discountType === 'PERCENTAGE' ? `${coupon.value}% OFF` : `₹${coupon.value} OFF`}
                                        </TableCell>
                                        <TableCell>{coupon.discountType}</TableCell>
                                        <TableCell>{coupon.validUntil ? new Date(coupon.validUntil).toLocaleDateString() : 'N/A'}</TableCell>
                                        <TableCell>
                                            <Badge variant="default" className="bg-green-600">Active</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleEditClick(coupon)}
                                                >
                                                    Edit
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                    onClick={() => handleDeleteCoupon(coupon.id)}
                                                >
                                                    Delete
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
