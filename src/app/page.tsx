import Hero from "@/components/hero/Hero";
import NightBand from "@/components/night/NightBand";
import Projects from "@/components/projects/Projects";
import Experience from "@/components/experience/Experience";
import Education from "@/components/education/Education";
import Contact from "@/components/contact/Contact";
import Footer from "@/components/footer/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <NightBand>
          <Projects />
          <Experience />
          <Education />
        </NightBand>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
