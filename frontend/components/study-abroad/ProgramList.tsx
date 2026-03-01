"use client";
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, Clock, DollarSign, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import LeadForm from './LeadForm';

interface Program {
    id: string;
    universityName: string;
    programName: string;
    duration?: string;
    fees?: number;
    description?: string;
    destination?: {
        country: string;
    };
}

interface ProgramListProps {
    programs: Program[];
}

export default function ProgramList({ programs }: ProgramListProps) {

    if (!programs || programs.length === 0) {
        return (
            <div className="text-center py-12 bg-muted/30 rounded-lg">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground">No Programs Found</h3>
                <p className="text-muted-foreground">We are constantly updating our database. Please contact us for custom options.</p>
            </div>
        );
    }

    return (
        <div className="grid gap-6">
            {programs.map((program) => (
                <Card key={program.id} className="overflow-hidden hover:shadow-md transition-shadow border-primary/10">
                    <CardHeader className="bg-muted/20 pb-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-xl font-heading font-bold text-primary">{program.universityName}</CardTitle>
                                <CardDescription className="text-base font-medium text-foreground mt-1">{program.programName}</CardDescription>
                            </div>
                            <Badge variant="outline" className="bg-background text-primary border-primary/20">
                                {program.destination?.country}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="grid md:grid-cols-3 gap-4 mb-6">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock className="h-4 w-4 text-accent" />
                                <span>Duration: {program.duration || 'Flexible'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <DollarSign className="h-4 w-4 text-accent" />
                                <span>Fees: {program.fees ? `$${program.fees.toLocaleString()}/yr` : 'Contact for pricing'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <GraduationCap className="h-4 w-4 text-accent" />
                                <span>Full-time Campus</span>
                            </div>
                        </div>

                        {program.description && (
                            <p className="text-sm text-muted-foreground mb-6 line-clamp-2">
                                {program.description}
                            </p>
                        )}

                        <div className="flex justify-end">
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                                        Check Eligibility
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                        <DialogTitle>Check Eligibility for {program.universityName}</DialogTitle>
                                    </DialogHeader>
                                    <div className="mt-4">
                                        <LeadForm
                                            variant="compact"
                                            prefillDestination={program.destination?.country}
                                        />
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}