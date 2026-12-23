import KeyHandoffCTA from "@/components/about/finalcta";
import AboutHeroInteractive from "@/components/about/herosection";
import SkillsAndImpact from "@/components/about/stats";
import FooterSection from "@/components/footer";
import Navbar from "@/components/navbar";


export default function AboutMe() {
  return (
    <>
      <Navbar/>
      <AboutHeroInteractive/>
      <SkillsAndImpact/>
      <KeyHandoffCTA/>
      <FooterSection/>
    </>
  );
}