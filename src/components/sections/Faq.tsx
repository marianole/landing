import Image from "next/image";
import { GiantWord } from "@/components/ui/GiantWord";
import { Section } from "@/components/ui/Section";
import { faq } from "@/content/faq";
import { home } from "@/content/home";
import styles from "./Faq.module.css";
import { FaqList } from "./FaqList";
import { RevealOnView } from "./RevealOnView";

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
        <h2 className={styles.title}>{faq.title}</h2>
        <p className={styles.lead}>{faq.lead}</p>
        <div className={styles.grid}>
          <div className={styles.mascot}>
            {/* Temporary pose (approved exception (u)): replace with the FAQ mascot when ready. */}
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
