import { Card, CardContent } from "@/components/ui/card";
import { Shield, Lock, FileText, Globe } from "lucide-react";

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-muted relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[rgba(0,208,132,0.05)] rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[rgba(70,53,177,0.05)] rounded-full blur-[120px] -z-10" />

            <div className="container py-24 px-4 md:px-6 relative">
                <div className="max-w-4xl mx-auto space-y-12">
                    {/* Header */}
                    <div className="text-center space-y-6">
                        <div className="inline-block px-4 py-1.5 rounded-full bg-[rgba(0,208,132,0.1)] text-accent text-xs font-bold uppercase tracking-widest border border-[rgba(0,208,132,0.2)]">
                            Your Data, Your Trust
                        </div>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-primary">
                            Privacy <span className="text-accent">Policy</span>
                        </h1>
                        <p className="text-lg text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed">
                            We are committed to transparency in how we handle and protect your data.
                        </p>
                    </div>

                    {/* Content Card */}
                    <Card className="border-none shadow-[0_20px_50px_-15px_rgba(0,0,0,0.05)] bg-white rounded-[40px] overflow-hidden">
                        <CardContent className="p-10 md:p-14 space-y-12">
                            <div className="flex items-center gap-4 pb-8 border-b border-gray-100">
                                <div className="h-12 w-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                                    <Shield className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Effective Date</p>
                                    <p className="text-lg font-black text-primary">January 23, 2024</p>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-accent" />
                                        1. Introduction
                                    </h2>
                                    <p className="text-muted-foreground text-lg leading-relaxed font-medium pl-5">
                                        This Privacy Policy explains how EduWala (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) collects, uses, and discloses information about you. This policy applies when you use our website, mobile applications, and other online products and services (collectively, our &quot;Services&quot;), or when you otherwise interact with us.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-accent" />
                                        2. Information We Collect
                                    </h2>
                                    <div className="text-muted-foreground text-lg leading-relaxed font-medium pl-5 space-y-4">
                                        <p>We collect information you provide directly to us, such as when you create an account, enroll in a course, or contact us for support. The types of information we may collect include:</p>
                                        <ul className="list-disc list-inside space-y-2">
                                            <li><strong>Identity & Contact Data:</strong> Your full name, email address, phone number, and account credentials.</li>
                                            <li><strong>Payment Data:</strong> Your payment card details and billing address, processed securely by our third-party payment processors.</li>
                                            <li><strong>Academic Data:</strong> Your course progress, quiz results, mock test scores, and overall performance data.</li>
                                            <li><strong>Technical & Usage Data:</strong> Your IP address, browser type, operating system, and how you interact with our Services.</li>
                                        </ul>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-accent" />
                                        3. How We Use Your Information
                                    </h2>
                                    <div className="text-muted-foreground text-lg leading-relaxed font-medium pl-5 space-y-4">
                                        <p>We use the information we collect to:</p>
                                        <ul className="list-disc list-inside space-y-2">
                                            <li>Provide, maintain, and improve our Services, including personalizing your learning experience.</li>
                                            <li>Process transactions and send you related information, including confirmations and invoices.</li>
                                            <li>Communicate with you about products, services, offers, and events, and provide news and information we think will be of interest to you.</li>
                                            <li>Monitor and analyze trends, usage, and activities in connection with our Services to improve our AI models and platform performance.</li>
                                        </ul>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-accent" />
                                        4. How We Share Your Information
                                    </h2>
                                    <p className="text-muted-foreground text-lg leading-relaxed font-medium pl-5">
                                        We do not sell your personal data. We may share your information with third-party vendors and service providers who need access to such information to carry out work on our behalf (e.g., payment processors, cloud hosting providers). We ensure all third parties respect the security of your personal data and treat it in accordance with the law.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-accent" />
                                        5. Your Data Protection Rights
                                    </h2>
                                    <p className="text-muted-foreground text-lg leading-relaxed font-medium pl-5">
                                        Depending on your location, you may have certain rights under data protection laws, including the right to access, correct, or delete your personal data. You may also have the right to object to or restrict certain processing. To exercise these rights, please contact us using the details below.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-accent" />
                                        6. Data Security
                                    </h2>
                                    <p className="text-muted-foreground text-lg leading-relaxed font-medium pl-5">
                                        We implement a variety of security measures, including encryption and authentication tools, to maintain the safety of your personal information. While we strive to protect your data, no security system is impenetrable, and we cannot guarantee the security of our systems 100%.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-accent" />
                                        7. Contact Us
                                    </h2>
                                    <p className="text-muted-foreground text-lg leading-relaxed font-medium pl-5">
                                        If you have any questions about this Privacy Policy or our privacy practices, please contact us at: <a href="mailto:privacy@eduwala.com" className="font-bold text-accent hover:underline">privacy@eduwala.com</a>
                                    </p>
                                </section>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

// Helper icons for the map function (missing imports in main block)
import { User, Mail, Server, Activity } from "lucide-react";
