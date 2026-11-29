import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Meet from "@/components/Meet";
import Insights from "@/components/Insights";
import Compare from "@/components/Compare";
import Footer from "@/components/Footer";
import Testimonials from "@/components/Testimonials";
import { Problem, Features, How, Demo, Parallel, Share, Faq, Cta } from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero /><Marquee /><Problem /><Meet /><Features /><How /><Demo /><Parallel /><Insights /><Compare /><Share /><Testimonials /><Faq /><Cta />
      </main>
      <Footer />
    </>
  );
}
