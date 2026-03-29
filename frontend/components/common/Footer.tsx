"use client";

import Link from "next/link";
import Image from "next/image";
import logo from "@/public/logo.png";
import { Twitter, Linkedin, Instagram } from "lucide-react";
import { FormEvent, useState } from "react";
import publicService from "@/services/public.service";

const socials = [
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
    { icon: Instagram, href: "#", label: "Instagram" },
];

const links = {
    Platform: [
        { label: "Course Catalog", href: "/courses" },
        { label: "AI Diagnostics", href: "/mock-test" },
        { label: "Study Abroad", href: "/global-education" },
    ],
    Company: [
        { label: "About Us", href: "/about" },
        { label: "Contact Us", href: "/contact" },
        { label: "Careers", href: "/careers" },
    ],
    Resources: [
        { label: "Add Institute", href: "/institution/register" },
        { label: "Blog", href: "/blog" },
        { label: "Terms of Service", href: "/terms" },
        { label: "Privacy Policy", href: "/privacy" },
    ],
};

export function Footer() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const handleNewsletterSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            setMessage({ type: "error", text: "Please enter a valid email address." });
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            await publicService.subscribeToNewsletter(email);
            setMessage({ type: "success", text: "You are now our member. Thank you for subscribing!" });
            setEmail("");
        } catch (error: any) {
            if (error?.response?.status === 409) {
                setMessage({ type: "success", text: "You are already our member. Thank you for staying with us!" });
            } else {
                setMessage({ type: "error", text: "We could not complete your subscription right now. Please try again." });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <footer className="bg-white border-t border-gray-100">
            <div className="container py-14 px-4 md:px-6">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-4 lg:grid-cols-5">
                    <div className="flex flex-col gap-5 lg:col-span-2">
                        <Link href="/" className="flex items-center">
                            <div className="relative h-9 w-32">
                                <Image
                                    src={logo}
                                    alt="EduWala Logo"
                                    fill
                                    className="object-contain"
                                />
                            </div>
                        </Link>
                        <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                            Pioneering the future of education with AI diagnostics and world-class career roadmaps.
                        </p>
                        <div className="flex gap-3">
                            {socials.map(({ icon: Icon, href, label }) => (
                                <a
                                    key={label}
                                    href={href}
                                    aria-label={label}
                                    className="h-9 w-9 rounded-sm bg-[rgba(70,53,177,0.05)] flex items-center justify-center hover:bg-primary group transition-colors"
                                >
                                    <Icon className="h-4 w-4 text-muted-foreground group-hover:text-white transition-colors" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {Object.entries(links).map(([section, items]) => (
                        <div key={section}>
                            <h3 className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-5">
                                {section}
                            </h3>
                            <ul className="space-y-3">
                                {items.map((item) => (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className="text-sm text-muted-foreground hover:text-primary transition-colors"
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    <div>
                        <h3 className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-5">
                            Join Our Newsletter
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            Get weekly insights on career growth, study tips, and exclusive offers delivered to your inbox.
                        </p>
                        <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={loading}
                                    className="bg-gray-50 border border-gray-200 rounded-sm px-4 py-2 text-xs flex-1 outline-none focus:ring-2 focus:ring-[rgba(70,53,177,0.2)] transition-all disabled:opacity-50"
                                    placeholder="Your email"
                                    aria-label="Your email"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="h-9 min-w-9 px-3 bg-primary rounded-sm flex items-center justify-center text-white hover:opacity-90 transition-colors shrink-0 disabled:opacity-50"
                                >
                                    {loading ? "..." : "->"}
                                </button>
                            </div>
                            {message && (
                                <p className={`text-xs ${message.type === "success" ? "text-green-600" : "text-red-600"}`}>
                                    {message.text}
                                </p>
                            )}
                        </form>
                    </div>
                </div>

                <div className="mt-12 pt-6 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-3">
                    <p className="text-xs text-muted-foreground">
                        (c) {new Date().getFullYear()} EduWala Inc. All rights reserved.
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Made with care for learners worldwide
                    </p>
                </div>
            </div>
        </footer>
    );
}

