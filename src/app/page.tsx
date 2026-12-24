import { About } from "@/features/about/About";
import { BookingCard } from "@/features/booking/components/BookingCard";
import { Contact } from "@/features/contact/Contact";
import { Faq } from "@/features/faq/Faq";
import { Footer } from "@/features/layout/Footer";
import { Header } from "@/features/layout/Header";
import { Hero } from "@/features/hero/Hero";
import { Process } from "@/features/process/Process";
import { Reviews } from "@/features/reviews/Reviews";
import { Services } from "@/features/services/Services";
import { Team } from "@/features/team/Team";
import { PageTone } from "@/shared/ui/PageTone";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Services />
        <Process />
        <Team />
        <Reviews />
        <Faq />
        <Contact booking={<BookingCard />} />
      </main>
      <Footer />
      <PageTone />
    </>
  );
}
