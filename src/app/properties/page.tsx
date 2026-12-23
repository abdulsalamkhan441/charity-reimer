import FooterSection from "@/components/footer";
import FinalCtaSection from "@/components/properties/finalcta";
import Hero from "@/components/properties/hero";
import PropertyShowcase from "@/components/properties/propertyshowcase";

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