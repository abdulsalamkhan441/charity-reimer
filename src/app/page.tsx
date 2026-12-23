import FinalCTASection from "@/components/landing/section/finalcta";
import FooterSection from "@/components/footer";
import HeroSection from "@/components/landing/section/herosection";
import HomeValuationSection from "@/components/landing/section/homevaluation";
import PropertiesCarousel from "@/components/landing/section/properties";
import ReviewsGlassSection from "@/components/landing/section/reveiw";
import TeamSection from "@/components/landing/section/whoarewe";
import WhyUsSection from "@/components/landing/section/whychoseus";

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <TeamSection />
      <PropertiesCarousel />
      <WhyUsSection />
      <HomeValuationSection />
      <ReviewsGlassSection />
      <FinalCTASection />
      <FooterSection />
    </>
  );
}