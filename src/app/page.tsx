import FinalCTASection from "@/section/finalcta";
import FooterSection from "@/section/footer";
import HeroSection from "@/section/herosection";
import HomeValuationSection from "@/section/homevaluation";
import PropertiesCarousel from "@/section/properties";
import ReviewsGlassSection from "@/section/reveiw";
import TeamSection from "@/section/whoarewe";
import WhyUsSection from "@/section/whychoseus";
import Image from "next/image";

export default function Home() {
  return (
    <>
    <HeroSection/>
    <TeamSection/>
    <PropertiesCarousel/>
    <WhyUsSection/>
    <HomeValuationSection/>
    <ReviewsGlassSection/>
    <FinalCTASection/>
    <FooterSection/>
    </>
  );
}
