import Image from "next/image";
import { faq } from "@/content/faq";
import { home } from "@/content/home";
import { GiantWord } from "@/shared/ui/GiantWord";
import { RevealOnView } from "@/shared/ui/RevealOnView";
import { Section } from "@/shared/ui/Section";
import { SectionLead } from "@/shared/ui/SectionLead";
import { SectionTitle } from "@/shared/ui/SectionTitle";
import styles from "./Faq.module.css";
import { FaqList } from "./FaqList";

/**
 * Home page FAQ section ("Preguntas"), as in sketch v31: a still mascot next to a list of
 * questions that open one at a time. All the answers are in the server HTML; without
 * JavaScript every answer shows.
 */
export function Faq() {
  return (
    <Section id="preguntas" label={home.sections.faq} tone="cream" padding="giant" width="wide">
      <RevealOnView className={styles.root}>
        <GiantWord text={faq.background} />
        {/* Approved exception (u) in diseno.md: the title fully in Barlow 900, as in the sketch. */}
        <SectionTitle start={faq.title} className={styles.title} />
        <SectionLead color="violet-gray" className={styles.lead}>
          {faq.lead}
        </SectionLead>
        <div className={styles.grid}>
          <div className={styles.mascot}>
            {/* Still "thinking" pose (approved exception (u)). */}
            <Image
              src={faq.mascot.src}
              width={faq.mascot.width}
              height={faq.mascot.height}
              alt=""
              sizes="300px"
              loading="lazy"
              className={styles.image}
            />
          </div>
          <FaqList items={faq.items} />
        </div>
      </RevealOnView>
    </Section>
  );
}
