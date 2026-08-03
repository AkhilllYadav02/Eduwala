import { HeroSection } from "@/components/marketing/HeroSection";
import { PartnersSection } from "@/components/marketing/PartnersSection";
import { ValueProposition } from "@/components/marketing/ValueProposition";
import { SoundFamiliarSection } from "@/components/marketing/SoundFamiliarSection";
import { FeaturedCourses } from "@/components/marketing/FeaturedCourses";
import { CounsellorsSection } from "@/components/marketing/CounsellorsSection";
import { InstitutionalShowcase } from "@/components/marketing/InstitutionalShowcase";
import { StatsBanner } from "@/components/marketing/StatsBanner";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";
import { FAQSection } from "@/components/marketing/FAQSection";
import { BlogSection } from "@/components/marketing/BlogSection";
import { NewsletterSection } from "@/components/marketing/NewsletterSection";
import { PartnerSection } from "@/components/marketing/PartnerSection";
import { CoFounderVideoBubble } from "@/components/marketing/CoFounderVideoBubble";
import { UniversitiesSection } from "@/components/marketing/UniversitiesSection";
import { WhyEduwalaSection } from "@/components/marketing/WhyEduwalaSection";
import serverService from "@/services/server.service";

export default async function Home() {
  // Parallel fetch on the server
  const [
    settings,
    featuredCourses,
    institutionalPrograms,
    stats,
    blogs
  ] = await Promise.all([
    serverService.getLandingSettings(),
    serverService.getFeaturedCourses(),
    serverService.getInstitutionalPrograms(),
    serverService.getStats(),
    serverService.getBlogs()
  ]);

  return (
    <div className="flex flex-col min-h-screen banner-container">
      <HeroSection initialSettings={settings} />
      <UniversitiesSection />
      
      {/* <PartnersSection initialPartners={settings?.LANDING_PARTNERS} /> */}
      {/* <InstitutionalShowcase initialPrograms={institutionalPrograms} /> */}
      <FeaturedCourses initialCourses={featuredCourses} />
      <CounsellorsSection />
      {/* <TestimonialsSection /> */}
      {/* Problem Agitation Section */}
      <SoundFamiliarSection />
      <WhyEduwalaSection />
      {/* <StatsBanner initialStats={stats} /> */}
      {/* <PartnerSection /> */}
      <FAQSection initialFaqs={settings?.LANDING_FAQS} />
      <BlogSection initialBlogs={blogs} />
      <NewsletterSection />
      <CoFounderVideoBubble />
    </div>
  );
}
