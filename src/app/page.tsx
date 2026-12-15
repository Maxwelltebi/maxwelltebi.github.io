import Hero from "@/components/hero/Hero";
import Work from "@/components/work/Work";
import Experience from "@/components/experience/Experience";
import Research from "@/components/research/Research";
import Contact from "@/components/contact/Contact";
import Footer from "@/components/footer/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Work />
        <Experience />
        <Research />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
