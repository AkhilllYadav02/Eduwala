import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/admin/ImageUpload";

export function CoursePageConfigForm({ value, onChange }: { value: any; onChange: (val: any) => void }) {
    const config = value || {};

    const updateField = (field: string, val: any) => {
        onChange({ ...config, [field]: val });
    };

    const updateArrayField = (field: string, index: number, val: any) => {
        const arr = [...(config[field] || [])];
        arr[index] = val;
        updateField(field, arr);
    };

    const addToArray = (field: string, defaultItem: any) => {
        const arr = [...(config[field] || []), defaultItem];
        updateField(field, arr);
    };

    const removeFromArray = (field: string, index: number) => {
        const arr = (config[field] || []).filter((_: any, i: number) => i !== index);
        updateField(field, arr);
    };

    return (
        <div className="space-y-8 bg-slate-50/50 p-6 rounded-xl border border-slate-200 mt-6">
            <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Page Configuration (Optional)</h3>
            <p className="text-sm text-muted-foreground mb-4">
                Configure the rich landing page layout for this course. Leave blank to use the standard fallback layout.
            </p>

            <div className="grid gap-4">
                <Label className="text-sm font-bold uppercase tracking-wider text-slate-500">Hero Section</Label>
                <Input
                    placeholder="Custom Hero Title"
                    value={config.heroTitle || ""}
                    onChange={(e) => updateField("heroTitle", e.target.value)}
                />
                <Textarea
                    placeholder="Custom Hero Description"
                    value={config.heroDescription || ""}
                    onChange={(e) => updateField("heroDescription", e.target.value)}
                    className="min-h-[80px]"
                />
            </div>

            {/* String Arrays */}
            {([
                { id: "areYouFeeling", label: "Pain Points (Are You Feeling...)" },
                { id: "afterSession", label: "Takeaways (After This Session You'll Know...)" },
                { id: "bonuses", label: "Bonuses (What Else You Get)" },
                { id: "howItWorks", label: "How It Works (Steps)" },
                { id: "forYes", label: "Who is this for?" },
                { id: "forNo", label: "Who is this NOT for?" },
                { id: "whatYouWillLearn", label: "What You Will Learn (Standard Layout)" }
            ] as const).map((section) => (
                <div key={section.id} className="grid gap-3">
                    <Label className="text-sm font-bold uppercase tracking-wider text-slate-500">{section.label}</Label>
                    {(config[section.id] || []).map((item: string, idx: number) => (
                        <div key={idx} className="flex gap-2">
                            <Input
                                value={item}
                                onChange={(e) => updateArrayField(section.id, idx, e.target.value)}
                                placeholder="Enter point..."
                            />
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeFromArray(section.id, idx)} className="text-destructive hover:bg-destructive/10">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={() => addToArray(section.id, "")} className="w-fit gap-2">
                        <Plus className="h-4 w-4" /> Add Item
                    </Button>
                </div>
            ))}

            {/* Before / After */}
            <div className="grid gap-3">
                <Label className="text-sm font-bold uppercase tracking-wider text-slate-500">Before vs After Comparison</Label>
                {(config.beforeAfter || []).map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-2 items-start bg-white p-3 rounded-lg border">
                        <div className="flex-1 grid gap-2">
                            <Input placeholder="Before..." value={item.before} onChange={(e) => updateArrayField("beforeAfter", idx, { ...item, before: e.target.value })} />
                            <Input placeholder="After..." value={item.after} onChange={(e) => updateArrayField("beforeAfter", idx, { ...item, after: e.target.value })} />
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeFromArray("beforeAfter", idx)} className="text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => addToArray("beforeAfter", { before: "", after: "" })} className="w-fit gap-2">
                    <Plus className="h-4 w-4" /> Add Comparison
                </Button>
            </div>

            {/* Testimonials */}
            <div className="grid gap-3">
                <Label className="text-sm font-bold uppercase tracking-wider text-slate-500">Testimonials</Label>
                {(config.testimonials || []).map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-2 items-start bg-white p-3 rounded-lg border">
                        <div className="flex-1 grid gap-2">
                            <Input placeholder="Name" value={item.name} onChange={(e) => updateArrayField("testimonials", idx, { ...item, name: e.target.value })} />
                            <Input placeholder="Role" value={item.role} onChange={(e) => updateArrayField("testimonials", idx, { ...item, role: e.target.value })} />
                            <ImageUpload
                                label="Learner Photo"
                                hint="Square image (1:1)"
                                value={item.image || ""}
                                onChange={(val) => updateArrayField("testimonials", idx, { ...item, image: val })}
                                placeholder="Upload or enter image URL"
                            />
                            <Input placeholder="Outcome (e.g. 'Secured Admission at Ivy League')" value={item.outcome || ""} onChange={(e) => updateArrayField("testimonials", idx, { ...item, outcome: e.target.value })} />
                            <Textarea placeholder="Quote" value={item.quote} onChange={(e) => updateArrayField("testimonials", idx, { ...item, quote: e.target.value })} />
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeFromArray("testimonials", idx)} className="text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => addToArray("testimonials", { name: "", role: "", image: "", outcome: "", quote: "" })} className="w-fit gap-2">
                    <Plus className="h-4 w-4" /> Add Testimonial
                </Button>
            </div>

            {/* FAQs */}
            <div className="grid gap-3">
                <Label className="text-sm font-bold uppercase tracking-wider text-slate-500">FAQs</Label>
                {(config.faqs || []).map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-2 items-start bg-white p-3 rounded-lg border">
                        <div className="flex-1 grid gap-2">
                            <Input placeholder="Question" value={item.q} onChange={(e) => updateArrayField("faqs", idx, { ...item, q: e.target.value })} />
                            <Textarea placeholder="Answer" value={item.a} onChange={(e) => updateArrayField("faqs", idx, { ...item, a: e.target.value })} />
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeFromArray("faqs", idx)} className="text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => addToArray("faqs", { q: "", a: "" })} className="w-fit gap-2">
                    <Plus className="h-4 w-4" /> Add FAQ
                </Button>
            </div>

        </div>
    );
}
