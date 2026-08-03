import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Target, CheckCircle2, Rocket, Users, ListChecks, Coins, ShieldAlert, BookOpen } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Eduwala Student Innovation Grant Program",
  description: "Turn Your Education into Innovation. Build More Than a Career. Build the Future.",
};

export default function InnovationGrantPage() {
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
                            Initiative
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-primary leading-tight">
                            Eduwala Student Innovation <span className="text-accent block mt-2">Grant Program</span>
                        </h1>
                        <p className="text-xl text-muted-foreground font-semibold max-w-2xl mx-auto leading-relaxed">
                            Turn Your Education into Innovation
                        </p>
                        <p className="text-lg text-primary font-bold max-w-2xl mx-auto">
                            Build More Than a Career. Build the Future.
                        </p>
                    </div>

                    {/* Content Card */}
                    <Card className="border-none shadow-[0_20px_50px_-15px_rgba(0,0,0,0.05)] bg-white rounded-[40px] overflow-hidden">
                        <CardContent className="p-10 md:p-14 space-y-16">
                            
                            {/* Introduction */}
                            <div className="space-y-6 text-lg text-gray-600 leading-relaxed font-medium">
                                <p>
                                    At Eduwala, we believe education should do more than help you earn a degree—it should empower you to solve real-world problems, build impactful products, and create businesses that shape the future.
                                </p>
                                <p>
                                    That&apos;s why we&apos;ve introduced the <strong className="text-primary font-black">Eduwala Student Innovation Grant Program</strong>—an initiative designed to support ambitious students pursuing higher education through Eduwala.
                                </p>
                                <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 text-primary">
                                    <p className="font-semibold">
                                        Selected students may receive startup support of <span className="text-accent font-black text-xl">up to ₹1,00,000</span>, along with mentorship, resources, and access to a growing community of founders to help transform innovative ideas into real ventures.
                                    </p>
                                </div>
                            </div>

                            {/* Why We Created This Program */}
                            <section className="space-y-6">
                                <h2 className="text-3xl font-black text-primary flex items-center gap-3">
                                    <div className="h-12 w-12 bg-red-50 rounded-2xl flex items-center justify-center shrink-0">
                                        <Lightbulb className="h-6 w-6 text-red-500" />
                                    </div>
                                    Why We Created This Program
                                </h2>
                                <div className="text-gray-500 text-lg leading-relaxed font-medium space-y-4 pl-0 md:pl-[60px]">
                                    <p>Today&apos;s online education offers students something incredibly valuable—<strong className="text-gray-800">flexibility</strong>.</p>
                                    <p>Whether you&apos;re pursuing an <strong className="text-gray-800">MBA</strong>, <strong className="text-gray-800">MS in Artificial Intelligence & Machine Learning</strong>, or another career-focused professional program, you have the opportunity to learn while building something meaningful.</p>
                                    <p>Instead of waiting until graduation, why not start creating today?</p>
                                    <p className="font-bold text-gray-700 pt-4">Our goal is to encourage students to:</p>
                                    <ul className="space-y-3 pt-2">
                                        {['Transform ideas into products', 'Build innovative startups', 'Solve meaningful real-world problems', 'Develop entrepreneurial skills alongside academics', 'Create long-term career opportunities'].map((item, i) => (
                                            <li key={i} className="flex items-start gap-3">
                                                <CheckCircle2 className="h-6 w-6 text-accent shrink-0" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="text-primary font-bold pt-4 text-xl">
                                        At Eduwala, we don&apos;t just help you choose the right education—we help you build your future.
                                    </p>
                                </div>
                            </section>

                            {/* Who Can Apply */}
                            <section className="space-y-6">
                                <h2 className="text-3xl font-black text-primary flex items-center gap-3">
                                    <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
                                        <Target className="h-6 w-6 text-blue-500" />
                                    </div>
                                    Who Can Apply?
                                </h2>
                                <div className="text-gray-500 text-lg leading-relaxed font-medium space-y-6 pl-0 md:pl-[60px]">
                                    <p>You may be eligible if you:</p>
                                    <ul className="space-y-3">
                                        {[
                                            'Complete your admission process through Eduwala.',
                                            'Enroll in an eligible MBA, MS in AI/ML, or professional program.',
                                            'Have a genuine startup or business idea.',
                                            'Demonstrate commitment to building and executing your idea.',
                                            'Are willing to actively participate in mentorship and review sessions.'
                                        ].map((item, i) => (
                                            <li key={i} className="flex items-start gap-3">
                                                <div className="h-2 w-2 rounded-full bg-blue-500 mt-2.5 shrink-0" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm">
                                        <p className="italic">Meeting the eligibility criteria does not guarantee selection. Applications are evaluated on merit and available program capacity.</p>
                                    </div>
                                </div>
                            </section>

                            {/* What Selected Students May Receive */}
                            <section className="space-y-8">
                                <h2 className="text-3xl font-black text-primary flex items-center gap-3">
                                    <div className="h-12 w-12 bg-purple-50 rounded-2xl flex items-center justify-center shrink-0">
                                        <Rocket className="h-6 w-6 text-purple-500" />
                                    </div>
                                    What Selected Students May Receive
                                </h2>
                                <div className="pl-0 md:pl-[60px] space-y-10">
                                    
                                    <div className="space-y-4">
                                        <h3 className="text-2xl font-bold text-gray-800">Startup Support</h3>
                                        <p className="text-gray-500 text-lg leading-relaxed font-medium">
                                            Eligible startups may receive <strong className="text-primary font-black">support worth up to ₹1,00,000</strong>, released in milestone-based phases depending on the maturity and progress of the project.
                                        </p>
                                        <p className="text-gray-600 font-semibold pt-2">Support may include:</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                                            {[
                                                'Financial assistance for eligible startup expenses',
                                                'Product development support',
                                                'Technology resources',
                                                'Cloud infrastructure assistance',
                                                'AI and software tools',
                                                'Prototype development',
                                                'Marketing experiments',
                                                'Business guidance'
                                            ].map((item, i) => (
                                                <div key={i} className="flex items-center gap-2 text-gray-500 font-medium bg-gray-50 py-2 px-3 rounded-lg border border-gray-100">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
                                                    <span className="text-sm">{item}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="text-2xl font-bold text-gray-800">Mentorship</h3>
                                        <p className="text-gray-500 text-lg leading-relaxed font-medium">
                                            Learn directly from experienced professionals including:
                                        </p>
                                        <ul className="flex flex-wrap gap-2 py-2">
                                            {['Startup founders', 'Entrepreneurs', 'Technology experts', 'Product builders', 'Industry mentors', 'Business leaders'].map((item, i) => (
                                                <li key={i} className="bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold border border-blue-100">
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                        <p className="text-gray-500 text-lg leading-relaxed font-medium">
                                            Receive practical guidance on validating ideas, building products, acquiring users, and scaling your startup.
                                        </p>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="text-2xl font-bold text-gray-800">Founder Community</h3>
                                        <p className="text-gray-500 text-lg leading-relaxed font-medium italic">
                                            &quot;Innovation grows faster with collaboration.&quot;
                                        </p>
                                        <p className="text-gray-500 text-lg leading-relaxed font-medium">
                                            As part of the program, you&apos;ll gain access to a community of ambitious student founders where you can:
                                        </p>
                                        <ul className="space-y-2 pt-2">
                                            {['Network with entrepreneurs', 'Find collaborators', 'Exchange ideas', 'Learn from experienced professionals', 'Participate in exclusive workshops and events'].map((item, i) => (
                                                <li key={i} className="flex items-center gap-3 text-gray-600 font-medium">
                                                    <Users className="h-5 w-5 text-gray-400 shrink-0" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </section>

                            {/* Selection Process */}
                            <section className="space-y-6 bg-gray-50 p-6 md:p-10 rounded-[32px] border border-gray-100">
                                <h2 className="text-2xl md:text-3xl font-black text-primary flex items-center gap-3 mb-8">
                                    <ListChecks className="h-8 w-8 text-primary" />
                                    Selection Process
                                </h2>
                                
                                <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-300 before:to-transparent">
                                    
                                    {/* Step 1 */}
                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-primary text-white font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-[0_0_0_4px_rgba(70,53,177,0.1)] z-10">1</div>
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-6 rounded-2xl bg-white shadow-sm border border-gray-100">
                                            <h3 className="font-bold text-xl text-gray-800 mb-2">Submit Your Application</h3>
                                            <p className="text-gray-500 text-sm mb-3">Share details about your startup idea, including:</p>
                                            <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                                                <li>Problem statement</li>
                                                <li>Proposed solution</li>
                                                <li>Target audience</li>
                                                <li>Market opportunity</li>
                                                <li>Business model</li>
                                                <li>Execution roadmap</li>
                                            </ul>
                                        </div>
                                    </div>

                                    {/* Step 2 */}
                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-primary text-white font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-[0_0_0_4px_rgba(70,53,177,0.1)] z-10">2</div>
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-6 rounded-2xl bg-white shadow-sm border border-gray-100">
                                            <h3 className="font-bold text-xl text-gray-800 mb-2">Evaluation</h3>
                                            <p className="text-gray-500 text-sm mb-4">Applications are reviewed using a structured evaluation framework:</p>
                                            <div className="overflow-x-auto rounded-lg border border-gray-200">
                                                <table className="min-w-full text-left text-sm whitespace-nowrap">
                                                    <thead className="uppercase tracking-wider border-b-2 border-gray-200 bg-gray-50">
                                                        <tr>
                                                            <th scope="col" className="px-4 py-3 text-gray-600 font-bold">Criteria</th>
                                                            <th scope="col" className="px-4 py-3 text-gray-600 font-bold text-right">Weightage</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="bg-white">
                                                        {[
                                                            ['Problem & Market Need', '25%'],
                                                            ['Execution Capability', '25%'],
                                                            ['Innovation', '20%'],
                                                            ['Business Potential', '20%'],
                                                            ['Founder Commitment', '10%']
                                                        ].map(([criteria, weight], i) => (
                                                            <tr key={i} className="border-b border-gray-100 last:border-0">
                                                                <td className="px-4 py-2.5 text-gray-700 font-medium">{criteria}</td>
                                                                <td className="px-4 py-2.5 text-gray-900 font-bold text-right">{weight}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Step 3 */}
                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-primary text-white font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-[0_0_0_4px_rgba(70,53,177,0.1)] z-10">3</div>
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-6 rounded-2xl bg-white shadow-sm border border-gray-100">
                                            <h3 className="font-bold text-xl text-gray-800 mb-2">Pitch Review</h3>
                                            <p className="text-gray-500 text-sm mb-3">Shortlisted applicants may be invited to present their ideas before the Eduwala evaluation panel. Selection is based on:</p>
                                            <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                                                <li>Innovation</li>
                                                <li>Practical feasibility</li>
                                                <li>Market opportunity</li>
                                                <li>Execution capability</li>
                                                <li>Long-term growth potential</li>
                                            </ul>
                                        </div>
                                    </div>
                                    
                                </div>
                            </section>

                            {/* Milestone-Based Support */}
                            <section className="space-y-6">
                                <div className="text-center mb-10">
                                    <h2 className="text-2xl md:text-3xl font-black text-primary inline-flex items-center gap-3">
                                        <Coins className="h-8 w-8 text-yellow-500" />
                                        Milestone-Based Support
                                    </h2>
                                    <p className="text-gray-500 mt-2 font-medium">Funding is released progressively as startups achieve key milestones.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    
                                    <Card className="border-gray-100 shadow-sm relative overflow-hidden group hover:border-blue-200 transition-colors">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />
                                        <CardContent className="p-6 space-y-4 pt-8">
                                            <div className="space-y-1">
                                                <h3 className="text-xl font-bold text-gray-800">Idea Validation</h3>
                                                <p className="text-blue-600 font-black text-xl">₹10,000 – ₹25,000</p>
                                            </div>
                                            <div className="text-sm text-gray-500 font-medium">
                                                <p className="text-gray-700 font-semibold mb-2">Suitable for:</p>
                                                <ul className="space-y-2">
                                                    <li>• Market research</li>
                                                    <li>• Customer interviews</li>
                                                    <li>• Idea validation</li>
                                                    <li>• Planning &amp; prototype design</li>
                                                </ul>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="border-gray-100 shadow-sm relative overflow-hidden group hover:border-purple-200 transition-colors md:-translate-y-4">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-purple-500" />
                                        <CardContent className="p-6 space-y-4 pt-8">
                                            <div className="space-y-1">
                                                <h3 className="text-xl font-bold text-gray-800">MVP Development</h3>
                                                <p className="text-purple-600 font-black text-xl">Up to ₹50,000</p>
                                            </div>
                                            <div className="text-sm text-gray-500 font-medium">
                                                <p className="text-gray-700 font-semibold mb-2">Suitable for:</p>
                                                <ul className="space-y-2">
                                                    <li>• Product development</li>
                                                    <li>• Software tools</li>
                                                    <li>• Cloud infrastructure</li>
                                                    <li>• Prototype creation</li>
                                                    <li>• Product testing</li>
                                                </ul>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="border-gray-100 shadow-sm relative overflow-hidden group hover:border-accent/50 transition-colors">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-accent" />
                                        <CardContent className="p-6 space-y-4 pt-8">
                                            <div className="space-y-1">
                                                <h3 className="text-xl font-bold text-gray-800">Growth & Expansion</h3>
                                                <p className="text-accent font-black text-xl">Up to ₹1,00,000</p>
                                            </div>
                                            <div className="text-sm text-gray-500 font-medium">
                                                <p className="text-gray-700 font-semibold mb-2">Based on measurable progress:</p>
                                                <ul className="space-y-2">
                                                    <li>• Marketing campaigns</li>
                                                    <li>• User acquisition</li>
                                                    <li>• Product improvements</li>
                                                    <li>• Business expansion</li>
                                                </ul>
                                            </div>
                                        </CardContent>
                                    </Card>

                                </div>
                            </section>

                            {/* Eligibility Rules Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-gray-100">
                                {/* Eligible Use of Support */}
                                <section className="space-y-4">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                        Eligible Use of Support
                                    </h3>
                                    <ul className="space-y-2 text-gray-600 font-medium">
                                        {['Software subscriptions', 'AI tools and APIs', 'Cloud infrastructure', 'Product development', 'Prototype creation', 'Research and validation', 'UI/UX design', 'Marketing experiments', 'Freelancer support', 'Technology resources'].map((item, i) => (
                                            <li key={i} className="flex items-center gap-2">
                                                <div className="h-1.5 w-1.5 rounded-full bg-green-300" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>

                                {/* Support Cannot Be Used For */}
                                <section className="space-y-4">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <ShieldAlert className="h-5 w-5 text-red-500" />
                                        Support Cannot Be Used For
                                    </h3>
                                    <p className="text-sm text-gray-500 font-medium">The program does not support:</p>
                                    <ul className="space-y-2 text-gray-600 font-medium">
                                        {['Tuition fees', 'Personal expenses', 'Luxury purchases', 'Trading or investment activities', 'Unrelated business expenses', 'Any use that does not directly contribute to the approved startup project'].map((item, i) => (
                                            <li key={i} className="flex items-start gap-2">
                                                <div className="h-1.5 w-1.5 rounded-full bg-red-300 mt-2 shrink-0" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            </div>

                            {/* Student Responsibilities & Important Terms */}
                            <div className="bg-muted/50 p-6 md:p-8 rounded-3xl space-y-10">
                                
                                <section className="space-y-4">
                                    <h3 className="text-2xl font-bold text-gray-800">Student Responsibilities</h3>
                                    <p className="text-gray-500 font-medium mb-4">Selected participants are expected to:</p>
                                    <ul className="list-disc list-inside space-y-2 text-gray-600 font-medium md:columns-2">
                                        <li>Build and actively work on their startup.</li>
                                        <li>Share regular progress updates.</li>
                                        <li>Participate in mentorship and review sessions.</li>
                                        <li>Maintain transparency in the use of support.</li>
                                        <li>Submit milestone reports when requested.</li>
                                    </ul>
                                </section>

                                <section className="space-y-4">
                                    <h3 className="text-2xl font-bold text-gray-800">Important Terms</h3>
                                    <ul className="space-y-3 text-sm text-gray-500 font-medium list-disc list-inside">
                                        <li>Submission of an application does not guarantee selection.</li>
                                        <li>Support is awarded only to selected applicants based on evaluation and program availability.</li>
                                        <li>Support is milestone-based and may be modified, paused, or discontinued if agreed milestones are not achieved.</li>
                                        <li>The maximum support available under the program is <strong className="text-gray-800">up to ₹1,00,000</strong> per selected startup.</li>
                                        <li>Eduwala reserves the right to accept, reject, or discontinue applications at its sole discretion.</li>
                                        <li>Any misuse of funds, submission of false information, or violation of program guidelines may result in immediate cancellation of support.</li>
                                        <li>Participation in the program does not guarantee startup success, funding, revenue, investment, or business outcomes.</li>
                                    </ul>
                                </section>

                            </div>

                            {/* Our Vision */}
                            <section className="text-center max-w-3xl mx-auto space-y-8 pt-8">
                                <div className="space-y-4">
                                    <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary mb-2">
                                        <BookOpen className="h-8 w-8" />
                                    </div>
                                    <h2 className="text-3xl font-black text-primary">Our Vision</h2>
                                    <p className="text-xl text-gray-800 font-bold italic">
                                        &quot;Education should create opportunities—not just qualifications.&quot;
                                    </p>
                                </div>
                                <div className="text-gray-500 text-lg leading-relaxed font-medium space-y-4">
                                    <p>
                                        Eduwala&apos;s mission is to help students make informed education decisions while empowering them to become innovators, entrepreneurs, and future industry leaders.
                                    </p>
                                    <p>
                                        We envision a future where students don&apos;t simply earn degrees—they build products, solve meaningful problems, create employment, and shape the next generation of businesses.
                                    </p>
                                </div>
                                
                                <div className="bg-primary text-white rounded-3xl p-8 md:p-12 mt-8 shadow-xl relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                                    <h3 className="text-2xl font-black mb-6">Your Journey Starts Here</h3>
                                    <div className="flex flex-wrap items-center justify-center gap-2 text-sm md:text-base font-bold text-primary-foreground/90">
                                        <span>Choose Education</span>
                                        <span className="text-accent">→</span>
                                        <span>Build Skills</span>
                                        <span className="text-accent">→</span>
                                        <span>Launch Ideas</span>
                                        <span className="text-accent">→</span>
                                        <span>Create Impact</span>
                                        <span className="text-accent">→</span>
                                        <span className="text-white">Shape Future</span>
                                    </div>
                                    <p className="mt-8 text-lg font-medium text-white/90">
                                        If you&apos;re ready to learn, build, and innovate, Eduwala is here to support your journey.
                                    </p>
                                </div>
                            </section>

                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
