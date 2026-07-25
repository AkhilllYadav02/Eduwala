"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import api from "@/lib/api";
import {
    Bot,
    BrainCircuit,
    Loader2,
    MapPin,
    RefreshCw,
    Search,
    Target,
    Wallet,
    User,
    TrendingUp
} from "lucide-react";

type AIProfile = {
    id: string;
    academicBackground?: string;
    percentage?: string;
    interest?: string;
    budget?: string;
    locationPreference?: string;
    goals: string[];
    confidenceScore: number;
    updatedAt: string;
    user?: {
        name?: string;
        email?: string;
    };
};

export default function AiProfilesPage() {
    const [profiles, setProfiles] = useState<AIProfile[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    const fetchProfiles = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await api.get("/ai-counselor/profiles");
            setProfiles(response.data || []);
        } catch (error) {
            console.error("Failed to fetch profiles", error);
            toast.error("Could not load AI profiles");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProfiles();
    }, [fetchProfiles]);

    const filteredProfiles = profiles.filter((p) => {
        const term = searchTerm.toLowerCase();
        return (
            p.user?.name?.toLowerCase().includes(term) ||
            p.user?.email?.toLowerCase().includes(term) ||
            p.interest?.toLowerCase().includes(term) ||
            p.locationPreference?.toLowerCase().includes(term)
        );
    });

    const getConfidenceColor = (score: number) => {
        if (score >= 0.8) return "text-emerald-600 bg-emerald-50 border-emerald-200";
        if (score >= 0.5) return "text-amber-600 bg-amber-50 border-amber-200";
        return "text-rose-600 bg-rose-50 border-rose-200";
    };

    return (
        <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-ed-blue-primary/10 border border-ed-blue-primary/15 flex items-center justify-center">
                        <BrainCircuit className="h-5 w-5 text-ed-blue-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">AI Counselor Profiles</h1>
                        <p className="text-sm text-gray-500">Extracted student intelligence from automated AI chat sessions.</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search name, email, interest..."
                            className="pl-10 h-10 rounded-xl"
                        />
                    </div>
                    <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl" onClick={fetchProfiles}>
                        <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
                    </Button>
                </div>
            </div>

            <Card className="rounded-xl border-gray-200 shadow-sm">
                <CardHeader className="pb-3 border-b border-gray-100 bg-slate-50/50">
                    <CardTitle className="text-base flex items-center gap-2">
                        Collected Intelligence
                        <Badge variant="secondary" className="rounded-md text-xs font-semibold">
                            {filteredProfiles.length} Profiles
                        </Badge>
                    </CardTitle>
                    <CardDescription className="text-xs">
                        Rich profiles automatically built by the LangGraph AI Counselor during conversations.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Student Info</th>
                                    <th className="px-6 py-4 font-semibold">Academic & Interest</th>
                                    <th className="px-6 py-4 font-semibold">Preferences</th>
                                    <th className="px-6 py-4 font-semibold">Extracted Goals</th>
                                    <th className="px-6 py-4 font-semibold text-center">AI Confidence</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center gap-3">
                                                <Loader2 className="h-6 w-6 animate-spin text-ed-blue-primary" />
                                                <p className="text-sm text-gray-500 font-medium">Loading AI profiles...</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredProfiles.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center gap-2 text-gray-500">
                                                <Bot className="h-8 w-8 text-gray-300 mb-2" />
                                                <p className="font-medium">No profiles found</p>
                                                <p className="text-xs">No AI chat data matches your search criteria.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProfiles.map((profile) => (
                                        <tr key={profile.id} className="hover:bg-gray-50/80 transition-colors">
                                            <td className="px-6 py-4 align-top">
                                                <div className="flex items-start gap-3">
                                                    <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200">
                                                        <User className="h-4 w-4 text-gray-500" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-900">{profile.user?.name || "Guest Student"}</p>
                                                        <p className="text-xs text-gray-500 mt-0.5">{profile.user?.email || "No email provided"}</p>
                                                        <p className="text-[10px] text-gray-400 mt-1">Updated: {new Date(profile.updatedAt).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 align-top space-y-2">
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Interest</p>
                                                    <p className="font-medium text-gray-800">{profile.interest || "—"}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Background</p>
                                                    <p className="text-sm text-gray-600">
                                                        {profile.academicBackground || "—"} 
                                                        {profile.percentage ? ` (${profile.percentage})` : ""}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 align-top space-y-2">
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                                                        <MapPin className="h-3 w-3" /> Location
                                                    </p>
                                                    <p className="font-medium text-gray-800">{profile.locationPreference || "—"}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                                                        <Wallet className="h-3 w-3" /> Budget
                                                    </p>
                                                    <Badge variant="outline" className="text-gray-600 bg-white">
                                                        {profile.budget || "Not specified"}
                                                    </Badge>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 align-top max-w-[250px]">
                                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1 mb-2">
                                                    <Target className="h-3 w-3" /> Goals
                                                </p>
                                                {profile.goals && profile.goals.length > 0 ? (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {profile.goals.map((goal, i) => (
                                                            <Badge key={i} variant="secondary" className="bg-ed-blue-primary/10 text-ed-blue-primary hover:bg-ed-blue-primary/20 border-transparent text-xs">
                                                                {goal}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-gray-400 italic">None extracted yet</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 align-top text-center">
                                                <div className="flex flex-col items-center justify-center space-y-2">
                                                    <Badge variant="outline" className={cn("px-2.5 py-1 text-xs font-bold border", getConfidenceColor(profile.confidenceScore))}>
                                                        <TrendingUp className="h-3 w-3 mr-1" />
                                                        {Math.round((profile.confidenceScore || 0) * 100)}%
                                                    </Badge>
                                                    <p className="text-[10px] text-gray-400 font-medium">Confidence</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
