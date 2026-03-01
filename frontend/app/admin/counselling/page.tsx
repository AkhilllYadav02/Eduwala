"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Plus, UserCheck } from "lucide-react";
import { Input } from "@/components/ui/input";

const counsellors = [
    { id: 1, name: "Dr. Sarah Khan", expertise: "Study Abroad", available: true, bookings: 12 },
    { id: 2, name: "Mr. Raj Mehta", expertise: "Career Pathing", available: false, bookings: 8 },
    { id: 3, name: "Ms. Ananya Roy", expertise: "Psychological Support", available: true, bookings: 5 },
];

export default function CounsellingPage() {
    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F172A]">Counselling & Mentorship</h1>
                    <p className="text-muted-foreground mt-2">Manage experts and student appointments.</p>
                </div>
                <Button className="gap-2 bg-[#2D2B5A] hover:bg-[#1E1B4B]">
                    <Plus className="h-4 w-4" />
                    Add Counsellor
                </Button>
            </div>

            <Card>
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search experts..."
                                className="pl-8"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Expertise</TableHead>
                                <TableHead>Availability</TableHead>
                                <TableHead>Active Bookings</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {counsellors.map((counsellor) => (
                                <TableRow key={counsellor.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                                <UserCheck className="h-4 w-4 text-blue-600" />
                                            </div>
                                            {counsellor.name}
                                        </div>
                                    </TableCell>
                                    <TableCell>{counsellor.expertise}</TableCell>
                                    <TableCell>
                                        <Badge variant={counsellor.available ? 'default' : 'secondary'} className={counsellor.available ? 'bg-green-600' : ''}>
                                            {counsellor.available ? 'Available' : 'Busy'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{counsellor.bookings}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm">
                                            View Schedule
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
