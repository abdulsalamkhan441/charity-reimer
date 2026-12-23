import ContactBanner from "@/components/contact/contactbanner";
import ContactCta from "@/components/contact/contactcta";
import ContactMap from "@/components/contact/contactmap";
import ContactSection from "@/components/contact/contactsection";
import FooterSection from "@/components/footer";
import { MotionConfig } from "framer-motion";

export default function Contact() {
  return (
    <>
     <MotionConfig reducedMotion="user">
      <main className="overflow-x-clip bg-brand-dark text-bg-ivory">
        <ContactBanner/>
        <ContactSection/>
        <ContactMap/>
        <ContactCta/>
        <FooterSection/>
      </main>
    </MotionConfig>
    </>
  );
}