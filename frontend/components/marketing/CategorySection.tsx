"use client";

import { Card } from "@/components/ui/card";
import { Code2, Palette, Database, Megaphone, LineChart, Cpu, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { useEffect, useState } from "react";
import publicService from "@/services/public.service";
import { Skeleton } from "@/components/ui/skeleton";

const CATEGORY_PALETTE = [
    {
        predicate: (lower: string) => lower.includes("design"),
        icon: Palette,
        iconColor: "var(--color-ed-blue-primary)",
        bgColor: "var(--color-ed-blue-light)",
    },
    {
        predicate: (lower: string) =>
            lower.includes("development") || lower.includes("web") || lower.includes("code"),
        icon: Code2,
        iconColor: "var(--color-ed-accent-vibrant)",
        bgColor: "var(--color-ed-accent-light)",
    },
    {
        predicate: (lower: string) => lower.includes("marketing"),
        icon: Megaphone,
        iconColor: "var(--color-ed-green-growth)",
        bgColor: "var(--color-ed-green-light)",
    },
    {
        predicate: (lower: string) => lower.includes("business"),
        icon: LineChart,
        iconColor: "var(--color-ed-green-growth)",
        bgColor: "var(--color-ed-green-light)",
    },
    {
        predicate: (lower: string) => lower.includes("data") || lower.includes("ai"),
        icon: Database,
        iconColor: "var(--color-ed-blue-primary)",
        bgColor: "var(--color-ed-blue-light)",
    },
    {
        predicate: (lower: string) => lower.includes("lifestyle"),
        icon: Cpu,
        iconColor: "var(--color-muted-foreground)",
        bgColor: "var(--color-muted)",
    },
];

const defaultCategoryStyle = {
    icon: BookOpen,
    iconColor: "var(--color-muted-foreground)",
    bgColor: "var(--color-muted)",
};

// Map category names to icons and colors
const getCategoryStyle = (category: any) => {
    const name = typeof category === "string" ? category : category?.name;
    if (!name) return defaultCategoryStyle;

    const lower = name.toLowerCase();
    const match = CATEGORY_PALETTE.find((entry) => entry.predicate(lower));
    return match ?? defaultCategoryStyle;
};

export function CategorySection() {
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await publicService.getCategories();
                if (data && data.length > 0) {
                    setCategories(data);
                } else {
                    // Fallback if no categories found in DB yet
                    setCategories(["Design", "Development", "Marketing", "Business", "Data Science", "Lifestyle"]);
                }
            } catch (error) {
                console.error("Failed to fetch categories", error);
                // Fallback on error
                setCategories(["Design", "Development", "Marketing", "Business", "Data Science", "Lifestyle"]);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    return (
        <section className="py-12 bg-white overflow-hidden">
            <div className="container relative">
                <motion.div
                    initial="initial"
                    animate="animate"
                    variants={fadeInUp}
                    className="text-center mb-8"
                >
                    <div className="inline-block px-3 py-1 rounded-sm bg-accent/10 text-accent text-[10px] font-normal uppercase tracking-widest mb-3 border border-accent/20">
                        Top Categories
                    </div>
                    <h2 className="text-xl md:text-2xl font-normal text-primary tracking-tight">Browse Top Categories</h2>
                </motion.div>

                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-2 lg:grid-cols-6 gap-4"
                >
                    {loading ? (
                        [...Array(6)].map((_, i) => (
                            <div key={i} className="flex flex-col items-center gap-2">
                                <Skeleton className="h-12 w-12 rounded-full" />
                                <Skeleton className="h-4 w-24" />
                            </div>
                        ))
                    ) : (
                        categories.map((cat) => {
                            const name = typeof cat === "string" ? cat : cat?.name || "Category";
                            const style = getCategoryStyle(cat);
                            const IconElement = style.icon;
                            return (
                                <motion.div key={typeof cat === "string" ? cat : cat.id} variants={fadeInUp}>
                                    <Card className="border border-[rgba(70,53,177,0.15)] bg-white shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col items-center justify-center p-6 gap-4 group cursor-pointer hover:-translate-y-1.5 rounded-xl h-full">
                                        <div
                                            className="h-12 w-12 rounded-xl flex items-center justify-center transition-all duration-500 group-hover:scale-110"
                                            style={{ backgroundColor: style.bgColor }}
                                        >
                                            <IconElement className="h-6 w-6" style={{ color: style.iconColor }} />
                                        </div>
                                        <span className="font-semibold text-primary text-sm group-hover:text-accent transition-colors text-center">{name}</span>
                                    </Card>
                                </motion.div>
                            );
                        })
                    )}
                </motion.div>
            </div>
        </section>
    );
}
