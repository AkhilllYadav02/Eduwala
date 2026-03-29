import { HeroSection } from "@/components/marketing/HeroSection";
import { PartnersSection } from "@/components/marketing/PartnersSection";
import { CategorySection } from "@/components/marketing/CategorySection";
import { ValueProposition } from "@/components/marketing/ValueProposition";
import { FeaturedCourses } from "@/components/marketing/FeaturedCourses";
import { InstitutionalShowcase } from "@/components/marketing/InstitutionalShowcase";
import { StatsBanner } from "@/components/marketing/StatsBanner";
import { TestimonialsSection } from "@/components/marketing/TestimonialsSection";
import { FAQSection } from "@/components/marketing/FAQSection";
import { BlogSection } from "@/components/marketing/BlogSection";
import { NewsletterSection } from "@/components/marketing/NewsletterSection";
import { AiFunnelSection } from "@/components/marketing/AiFunnelSection";
import { PartnerSection } from "@/components/marketing/PartnerSection";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* upGrad-inspired layout order for maximum conversion */}
      <HeroSection />
      <PartnersSection />
      <InstitutionalShowcase />
      <FeaturedCourses />
      <CategorySection />
      <TestimonialsSection />
      <ValueProposition />
      <StatsBanner />
      <AiFunnelSection />
      <PartnerSection />
      <FAQSection />
      <BlogSection />
      <NewsletterSection />
    </div>
  );
}
