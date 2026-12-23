import FooterSection from "@/pages/footer";
import FinalCtaSection from "@/pages/properties/finalcta";
import Hero2 from "@/pages/properties/finalcta";
import Hero from "@/pages/properties/hero";
import PropertyShowcase from "@/pages/properties/propertyshowcase";

export default function Properties() {
  return (
    <>
      <Hero />
      <PropertyShowcase />
      <FinalCtaSection/>
      <FooterSection />
    </>
  );
}