"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { studentService } from "@/services/student.service";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface UserDetailsFormProps {
    userId: string;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function UserDetailsForm({ userId, isOpen, onClose, onSuccess }: UserDetailsFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        currentClass: "",
        targetExam: "",
        medium: "",
        preferredLanguage: "",
        careerGoal: "",
        budgetRange: "",
        targetLocation: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await studentService.updateProfile(userId, formData);
            toast.success("Profile updated successfully!");
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to update profile", error);
            toast.error("Failed to update profile. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black">Help us personalize your journey</DialogTitle>
                    <DialogDescription className="font-medium text-gray-400">
                        Please provide a few more details to help us tailor your learning experience.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="currentClass" className="text-xs font-black uppercase tracking-widest text-primary/40">Current Level</Label>
                            <Input
                                id="currentClass"
                                placeholder="e.g. 12th, Graduate"
                                value={formData.currentClass}
                                onChange={(e) => setFormData({ ...formData, currentClass: e.target.value })}
                                required
                                className="h-10 border-gray-100 focus:ring-accent"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="targetExam" className="text-xs font-black uppercase tracking-widest text-primary/40">Target Exam</Label>
                            <Input
                                id="targetExam"
                                placeholder="e.g. JEE, UPSC"
                                value={formData.targetExam}
                                onChange={(e) => setFormData({ ...formData, targetExam: e.target.value })}
                                required
                                className="h-10 border-gray-100 focus:ring-accent"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-xs font-black uppercase tracking-widest text-primary/40">Medium</Label>
                            <Select onValueChange={(val) => setFormData({ ...formData, medium: val })} required>
                                <SelectTrigger className="h-10 border-gray-100">
                                    <SelectValue placeholder="Select Medium" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="english">English</SelectItem>
                                    <SelectItem value="hindi">Hindi</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-black uppercase tracking-widest text-primary/40">Pref. Language</Label>
                            <Input
                                placeholder="e.g. English, Hindi"
                                value={formData.preferredLanguage}
                                onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
                                required
                                className="h-10 border-gray-100 focus:ring-accent"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="careerGoal" className="text-xs font-black uppercase tracking-widest text-primary/40">Career Goal</Label>
                        <Input
                            id="careerGoal"
                            placeholder="What is your ultimate career objective?"
                            value={formData.careerGoal}
                            onChange={(e) => setFormData({ ...formData, careerGoal: e.target.value })}
                            required
                            className="h-10 border-gray-100 focus:ring-accent"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="targetLocation" className="text-xs font-black uppercase tracking-widest text-primary/40">Target Location</Label>
                            <Input
                                id="targetLocation"
                                placeholder="e.g. UK, USA, Delhi"
                                value={formData.targetLocation}
                                onChange={(e) => setFormData({ ...formData, targetLocation: e.target.value })}
                                className="h-10 border-gray-100 focus:ring-accent"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-black uppercase tracking-widest text-primary/40">Budget Range</Label>
                            <Select onValueChange={(val) => setFormData({ ...formData, budgetRange: val })}>
                                <SelectTrigger className="h-10 border-gray-100">
                                    <SelectValue placeholder="Select Range" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="economy">Economy (Low)</SelectItem>
                                    <SelectItem value="mid">Mid Range</SelectItem>
                                    <SelectItem value="premium">Premium</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-12 bg-primary hover:bg-accent text-white font-black rounded-xl shadow-lg shadow-blue-900/10 transition-all"
                        >
                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Complete My Profile"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
