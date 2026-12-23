import FooterSection from "@/components/footer";
import { ArticleReaderProvider } from "@/components/insights/articlereader";
import InsightsClosingCta from "@/components/insights/finalcta";
import InsightsHero from "@/components/insights/herosection";
import InsightsFeatured from "@/components/insights/insightfeatured";
import InsightsPerspective from "@/components/insights/realtorcomment";
import Navbar from "@/components/navbar";


export default function Insights() {
  return (
    <>
      <Navbar/>
      <ArticleReaderProvider>
        <InsightsHero/>
        <InsightsPerspective/>
        <InsightsFeatured/>
        <InsightsClosingCta/>
      </ArticleReaderProvider>
      <FooterSection/>
    </>
  );
}