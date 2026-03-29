import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Search, HelpCircle, FileText, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function HelpPage() {
    return (
        <div className="min-h-screen bg-muted relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-50/50 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[rgba(70,53,177,0.05)] rounded-full blur-[120px] -z-10" />

            <div className="container py-24 px-4 md:px-6 relative">
                <div className="max-w-4xl mx-auto space-y-16">
                    {/* Header Section */}
                    <div className="text-center space-y-6">
                        <div className="inline-block px-4 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-widest border border-red-100">
                            Support Protocol
                        </div>
                        <h1 className="text-5xl md:text-6xl font-black tracking-tight text-primary">
                            How can we <span className="text-red-500">assist?</span>
                        </h1>
                        <p className="text-xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
                            Navigate our knowledge base or connect with our support agents for rapid resolution.
                        </p>

                        {/* Premium Search */}
                        <div className="max-w-xl mx-auto mt-10 relative group">
                            <div className="absolute inset-0 bg-red-500/10 rounded-[24px] blur-xl group-hover:blur-2xl transition-all duration-500 opacity-50" />
                            <div className="relative flex items-center bg-white border border-gray-100 rounded-[24px] p-2 pr-2 shadow-[0_15px_40px_-15px_rgba(0,0,0,0.1)] focus-within:ring-2 focus-within:ring-red-100 transition-all">
                                <Search className="h-6 w-6 text-gray-300 ml-5 group-focus-within:text-red-500 transition-colors" />
                                <Input
                                    className="border-none shadow-none focus-visible:ring-0 text-lg text-primary h-14 placeholder:text-gray-300 font-bold bg-transparent"
                                    placeholder="Search knowledge base..."
                                />
                                <Button className="rounded-[18px] h-14 w-14 p-0 bg-primary hover:bg-red-500 text-white shadow-lg transition-all hover:rotate-90">
                                    <Search className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Quick Access Cards */}
                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            { icon: FileText, title: "Documentation", desc: "Detailed guides for platform usage." },
                            { icon: MessageCircle, title: "Live Chat", desc: "Real-time assistance from agents." },
                            { icon: HelpCircle, title: "FAQs", desc: "Common questions answered instantly." }
                        ].map((item, i) => (
                            <div key={i} className="bg-white p-8 rounded-[32px] border border-gray-50 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] transition-all hover:-translate-y-1 group cursor-pointer">
                                <div className="h-14 w-14 bg-red-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform text-red-500">
                                    <item.icon className="h-7 w-7" />
                                </div>
                                <h3 className="text-xl font-black text-primary mb-2 group-hover:text-red-500 transition-colors">{item.title}</h3>
                                <p className="text-sm text-gray-400 font-bold">{item.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* FAQ Section */}
                    <div className="space-y-10">
                        <h2 className="text-3xl font-black text-primary text-center">Frequently Asked Questions</h2>
                        <Accordion type="single" collapsible className="w-full space-y-4">
                            {[
                                { q: "How do I reset my credentials?", a: "Navigate to the login terminal and execute the 'Forgot Password' protocol. An automated reset link will be dispatched to your registered email vector." },
                                { q: "Can I access modules offline?", a: "Affirmative. Our mobile ecosystem supports full offline synchronization. Web access requires an active neural connection." },
                                { q: "How does the AI grading work?", a: "Our proprietary AI engine analyzes your response patterns against 50,000+ data points to generate a precision score and tailored improvement roadmap." },
                                { q: "What payment gateways are supported?", a: "We accept all major credit/debit stacks, UPI protocols, and Net Banking via our secure Razorpay integration." }
                            ].map((item, i) => (
                                <AccordionItem key={i} value={`item-${i}`} className="border-none bg-white rounded-[24px] px-8 shadow-sm data-[state=open]:shadow-md transition-all">
                                    <AccordionTrigger className="text-lg font-bold text-primary hover:text-red-500 hover:no-underline py-6">
                                        {item.q}
                                    </AccordionTrigger>
                                    <AccordionContent className="text-gray-500 font-medium text-base pb-6 leading-relaxed">
                                        {item.a}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </div>
            </div>
        </div>
    );
}
