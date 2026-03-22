"use client";

import { useEffect, useState } from "react";
import { studentService } from "@/services/student.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, MessageSquare, User, Calendar, Phone, Mail } from "lucide-react";
import { format } from "date-fns";

interface CourseInquiriesListProps {
    courseId: string;
}

export function CourseInquiriesList({ courseId }: CourseInquiriesListProps) {
    const [inquiries, setInquiries] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchInquiries = async () => {
            try {
                const data = await studentService.getCourseInquiries(courseId);
                setInquiries(data);
            } catch (error) {
                console.error("Failed to fetch inquiries", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchInquiries();
    }, [courseId]);

    if (isLoading) {
        return (
            <div className="flex h-40 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (inquiries.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-60 bg-gray-50/50 rounded-[32px] border border-dashed border-gray-200 gap-4">
                <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-gray-400" />
                </div>
                <div className="text-center">
                    <p className="text-sm font-black text-primary">No Inquiries Found</p>
                    <p className="text-xs font-medium text-gray-400">Students have not submitted any inquiries for this course yet.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {inquiries.map((inquiry) => (
                    <Card key={inquiry.id} className="border-none shadow-md shadow-blue-900/5 rounded-[32px] overflow-hidden group hover:shadow-lg transition-all">
                        <CardHeader className="p-6 pb-2 border-b border-gray-50 flex flex-row items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-primary/5 rounded-xl flex items-center justify-center">
                                    <User className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <CardTitle className="text-sm font-black text-primary">{inquiry.user.name}</CardTitle>
                                    <p className="text-[10px] font-medium text-gray-400">Student Profile</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-50 rounded-full">
                                <Calendar className="h-3 w-3 text-gray-400" />
                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                    {format(new Date(inquiry.createdAt), "MMM d, yyyy")}
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100 italic text-sm font-medium text-primary/80">
                                &ldquo;{inquiry.data.message}&rdquo;
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 pt-2">
                                <div className="flex items-center gap-2">
                                    <Mail className="h-3.5 w-3.5 text-accent" />
                                    <span className="text-xs font-bold text-primary truncate">{inquiry.user.email}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone className="h-3.5 w-3.5 text-accent" />
                                    <span className="text-xs font-bold text-primary">{inquiry.user.phone || "N/A"}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
