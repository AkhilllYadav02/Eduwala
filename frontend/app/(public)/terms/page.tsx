import { Card, CardContent } from "@/components/ui/card";
import { Scale, FileCheck, AlertTriangle, ShieldCheck } from "lucide-react";

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-muted relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-50/50 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[rgba(70,53,177,0.05)] rounded-full blur-[120px] -z-10" />

            <div className="container py-24 px-4 md:px-6 relative">
                <div className="max-w-4xl mx-auto space-y-12">
                    {/* Header */}
                    <div className="text-center space-y-6">
                        <div className="inline-block px-4 py-1.5 rounded-full bg-[rgba(0,208,132,0.1)] text-accent text-xs font-bold uppercase tracking-widest border border-[rgba(0,208,132,0.2)]">
                            Legal
                        </div>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-primary">
                            Terms of <span className="text-accent">Service</span>
                        </h1>
                        <p className="text-lg text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed">
                            The rules and guidelines for engaging with the EduWala ecosystem.
                        </p>
                    </div>

                    {/* Content Card */}
                    <Card className="border-none shadow-[0_20px_50px_-15px_rgba(0,0,0,0.05)] bg-white rounded-[40px] overflow-hidden">
                        <CardContent className="p-10 md:p-14 space-y-12">
                            <div className="flex items-center gap-4 pb-8 border-b border-gray-100">
                                <div className="h-12 w-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                                    <Scale className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Last Revision</p>
                                    <p className="text-lg font-black text-primary">January 2026</p>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        1. Acceptance of Terms
                                    </h2>
                                    <p className="text-gray-500 text-lg leading-relaxed font-medium pl-5">
                                        Welcome to EduWala (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;). By accessing our website and using our services, you agree to be bound by these Terms of Service (&quot;Terms&quot;). These Terms apply to all visitors, users, and others who access or use our platform. If you do not agree to these Terms, you may not use our services.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        2. User Accounts
                                    </h2>
                                    <div className="text-gray-500 text-lg leading-relaxed font-medium pl-5 space-y-4">
                                        <p>To access certain features of our platform, you must register for an account. You agree to provide accurate, current, and complete information during the registration process. You are responsible for safeguarding your password and for all activities that occur under your account.</p>
                                        <p>You must be at least 13 years old to create an account. Users under the age of 18 must have the consent of a parent or legal guardian.</p>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        3. Payments and Subscriptions
                                    </h2>
                                    <div className="text-gray-500 text-lg leading-relaxed font-medium pl-5 space-y-4">
                                        <p>Certain services, such as premium courses and AI diagnostic tests, may require payment. All fees are quoted in your local currency unless otherwise specified. You agree to pay all applicable fees and taxes.</p>
                                        <p>Subscriptions are billed on a recurring basis (e.g., monthly or annually). You may cancel your subscription at any time, but refunds will not be provided for any unused portion of the subscription term, except as required by law.</p>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        4. Intellectual Property
                                    </h2>
                                    <p className="text-gray-500 text-lg leading-relaxed font-medium pl-5">
                                        All content on the EduWala platform, including courses, text, graphics, logos, and software, is the property of EduWala or its content suppliers and is protected by international copyright and trademark laws. You are granted a limited, non-exclusive, non-transferable license to access and use the content for personal, non-commercial purposes.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        5. User Conduct
                                    </h2>
                                    <div className="text-gray-500 text-lg leading-relaxed font-medium pl-5 space-y-4">
                                        <p>You agree not to use the platform for any unlawful purpose or to engage in any conduct that could harm, disable, or impair the service. Prohibited activities include, but are not limited to:</p>
                                        <ul className="list-disc list-inside space-y-2">
                                            <li>Uploading or sharing content that is illegal, defamatory, or infringes on the rights of others.</li>
                                            <li>Attempting to gain unauthorized access to our systems or user accounts.</li>
                                            <li>Using any automated means, such as bots or scrapers, to access the platform.</li>
                                            <li>Disrupting the learning experience of other users.</li>
                                        </ul>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        6. Termination
                                    </h2>
                                    <p className="text-gray-500 text-lg leading-relaxed font-medium pl-5">
                                        We reserve the right to suspend or terminate your account at our sole discretion, without notice, for conduct that we believe violates these Terms or is otherwise harmful to other users of the platform, us, or third parties, or for any other reason.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        7. Disclaimer of Warranties
                                    </h2>
                                    <p className="text-gray-500 text-lg leading-relaxed font-medium pl-5">
                                        The services are provided on an &quot;as is&quot; and &quot;as available&quot; basis. We make no warranties, expressed or implied, regarding the reliability, accuracy, or availability of the platform. Your use of the service is at your sole risk.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        8. Limitation of Liability
                                    </h2>
                                    <p className="text-gray-500 text-lg leading-relaxed font-medium pl-5">
                                        To the fullest extent permitted by law, EduWala shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, resulting from your use of our services.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        9. Governing Law
                                    </h2>
                                    <p className="text-gray-500 text-lg leading-relaxed font-medium pl-5">
                                        These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which our company is established, without regard to its conflict of law provisions.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h2 className="text-2xl font-black text-primary flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-red-500" />
                                        10. Changes to Terms
                                    </h2>
                                    <p className="text-gray-500 text-lg leading-relaxed font-medium pl-5">
                                        We reserve the right to modify these Terms at any time. We will provide notice of any significant changes by posting the new Terms on our website. Your continued use of the service after any such changes constitutes your acceptance of the new Terms.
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
