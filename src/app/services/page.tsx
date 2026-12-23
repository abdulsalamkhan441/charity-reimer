import FooterSection from "@/components/footer";
import Navbar from "@/components/navbar";
import AboutSection from "@/components/services/about";
import ServiceSection from "@/components/services/cards";
import HomeValuationCTA from "@/components/services/finalcta";
import ServicesHero from "@/components/services/hero";
import WorkflowSection from "@/components/services/workflow";


export default function Services() {
  return (
    <>
      <Navbar/>
      <ServicesHero/>
      <AboutSection/>
      <ServiceSection/>
      <WorkflowSection/>
      <HomeValuationCTA/>
      <FooterSection/>
    </>
  );
}