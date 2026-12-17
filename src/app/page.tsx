import { About } from "@/components/sections/About";
import { Faq } from "@/components/sections/Faq";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { Reviews } from "@/components/sections/Reviews";
import { Services } from "@/components/sections/Services";
import { PageTone } from "@/components/ui/PageTone";
import { Section } from "@/components/ui/Section";
import { home } from "@/content/home";

const { sections } = home;

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Services />
        <Process />
        <Section
          id="experiencia"
          label={sections.experience}
          tone="violet"
          stripe="lime"
          height="extra"
        />
        <Reviews />
        <Faq />
        <Section id="contacto" label={sections.contact} tone="lime" stripe="ink" height="large" />
      </main>
      <Footer />
      <PageTone />
    </>
  );
}
