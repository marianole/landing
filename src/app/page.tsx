import { About } from "@/components/sections/About";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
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
        <Section
          id="proceso"
          label={sections.process}
          tone="lime-soft"
          stripe="violet"
          height="medium"
        />
        <Section
          id="experiencia"
          label={sections.experience}
          tone="violet"
          stripe="lime"
          height="extra"
        />
        <Section id="preguntas" label={sections.faq} tone="white" stripe="violet" height="medium" />
        <Section id="contacto" label={sections.contact} tone="lime" stripe="ink" height="large" />
      </main>
      <Footer />
      <PageTone />
    </>
  );
}
