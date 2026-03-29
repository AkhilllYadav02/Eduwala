"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Timer } from "lucide-react";
import { useState } from "react";

export default function MockTestInterface() {
    const [currentQuestion, setCurrentQuestion] = useState(0);

    return (
        <div className="min-h-screen bg-muted relative overflow-hidden py-16 px-4 md:px-6">
            {/* Background Blobs */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-50/30 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-50/30 rounded-full blur-[120px] -z-10" />

            <div className="container max-w-4xl mx-auto space-y-10 relative z-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[rgba(255,255,255,0.5)] backdrop-blur-md p-6 rounded-[32px] border border-gray-100 shadow-sm">
                    <div className="space-y-1">
                        <div className="inline-block px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-black uppercase tracking-widest">
                            Active Assessment
                        </div>
                        <h1 className="text-3xl font-black text-primary tracking-tight">General Aptitude Test</h1>
                    </div>
                    <div className="flex items-center gap-4 bg-primary text-white px-6 py-3 rounded-2xl shadow-xl shadow-blue-900/20">
                        <Timer className="h-6 w-6 text-red-500" />
                        <span className="font-mono font-black text-2xl tracking-tight">09:45</span>
                    </div>
                </div>

                <div className="px-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Question {currentQuestion + 1} of 10</span>
                        <span className="text-xs font-black text-red-500 uppercase tracking-widest">10% Complete</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 w-[10%] shadow-[0_0_10px_rgba(239,68,68,0.4)] transition-all duration-500" />
                    </div>
                </div>

                <Card className="border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] rounded-[40px] overflow-hidden bg-white">
                    <CardHeader className="p-8 md:p-12 pb-6">
                        <CardTitle className="text-2xl md:text-3xl font-black text-primary leading-tight tracking-tight">
                            Which of the following creates a virtual DOM in React?
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 md:p-12 pt-0 space-y-4">
                        <RadioGroup defaultValue="option-one" className="grid gap-4">
                            {[
                                { id: "a", label: "Reconciliation Engine" },
                                { id: "b", label: "Browser DOM API" },
                                { id: "c", label: "Webpack" },
                                { id: "d", label: "Babel" }
                            ].map((opt) => (
                                <div key={opt.id} className="flex items-center space-x-4 border-2 border-gray-50 p-6 rounded-[24px] hover:border-red-100 hover:bg-red-50/30 transition-all cursor-pointer group">
                                    <RadioGroupItem value={opt.id} id={opt.id} className="border-gray-200 text-red-500" />
                                    <Label htmlFor={opt.id} className="flex-1 cursor-pointer text-xl font-bold text-gray-500 group-hover:text-primary transition-colors">{opt.label}</Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </CardContent>
                    <CardFooter className="bg-gray-50/50 p-8 md:p-10 flex border-t border-gray-100 gap-6">
                        <Button variant="outline" disabled={currentQuestion === 0} className="rounded-2xl h-14 px-8 font-black border-gray-100 text-primary hover:bg-white transition-all flex-1 md:flex-none">
                            Previous
                        </Button>
                        <Button className="rounded-2xl h-14 px-8 font-black bg-primary hover:bg-red-500 text-white transition-all shadow-xl shadow-blue-900/10 flex-1 md:flex-none">
                            Next Question
                        </Button>
                    </CardFooter>
                </Card>

                <div className="flex justify-center pt-6">
                    <Button className="w-full md:w-auto min-w-[280px] bg-red-500 hover:bg-primary text-white h-16 rounded-3xl font-black text-xl shadow-2xl shadow-red-500/20 transition-all hover:scale-[1.05] active:scale-[0.95]">
                        Submit Diagnostics
                    </Button>
                </div>
            </div>
            <p className="text-center mt-12 text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">
                Assessment Integrity Mode: Active
            </p>
        </div>
    );
}
