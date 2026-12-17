import { QuickStoryStrip } from "@/components/QuickStoryStrip";
import { HeroSlider } from "@/components/HeroSlider";
import { SmartPartFinder } from "@/components/SmartPartFinder";
import { BrandGridSection } from "@/components/BrandGridSection";
import { CategoryGridSection } from "@/components/CategoryGridSection";
import { FeaturedCatalogSection } from "@/components/FeaturedCatalogSection";
import { WhatsAppShowcaseSection } from "@/components/WhatsAppShowcaseSection";
import { FaqAccordionSection } from "@/components/FaqAccordionSection";

export default function HomePage() {
  return (
    <div className="bg-white">
      <QuickStoryStrip />
      <HeroSlider />
      <SmartPartFinder />
      <BrandGridSection />
      <CategoryGridSection />
      <FeaturedCatalogSection />
      <WhatsAppShowcaseSection />
      <FaqAccordionSection showAllLink />
    </div>
  );
}
