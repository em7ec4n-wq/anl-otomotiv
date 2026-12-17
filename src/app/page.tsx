import { HeroSlider } from "@/components/HeroSlider";
import { SmartPartFinder } from "@/components/SmartPartFinder";
import { IndustrialTrustStrip } from "@/components/IndustrialTrustStrip";
import { BrandGridSection } from "@/components/BrandGridSection";
import { CategoryGridSection } from "@/components/CategoryGridSection";
import { FeaturedCatalogSection } from "@/components/FeaturedCatalogSection";
import { HeavyDutyGuideSection } from "@/components/HeavyDutyGuideSection";
import { WhatsAppShowcaseSection } from "@/components/WhatsAppShowcaseSection";
import { AboutTeaserSection } from "@/components/AboutTeaserSection";
import { FaqAccordionSection } from "@/components/FaqAccordionSection";

export default function HomePage() {
  return (
    <div className="bg-white">
      <HeroSlider />
      <SmartPartFinder />
      <IndustrialTrustStrip />
      <BrandGridSection />
      <CategoryGridSection />
      <FeaturedCatalogSection />
      <HeavyDutyGuideSection />
      <WhatsAppShowcaseSection />
      <AboutTeaserSection />
      <FaqAccordionSection showAllLink />
    </div>
  );
}
