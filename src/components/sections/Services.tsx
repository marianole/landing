import Image from "next/image";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { GiantWord } from "@/components/ui/GiantWord";
import { Section } from "@/components/ui/Section";
import { home } from "@/content/home";
import { services } from "@/content/services";
import { RevealOnView } from "./RevealOnView";
import styles from "./Services.module.css";

const { title } = services;

/** Max image height (`--card-image-max`), to request the right size. */
const imageHeight = 165;

/** One title word that rises from below its line on reveal. */
function TitleWord({ text, index }: { text: string; index: number }) {
  return (
    <span className={styles.word}>
      <span className={styles.wordReveal} style={{ "--i": index } as CSSProperties}>
        {text}
      </span>
    </span>
  );
}

/** Home page Services section. Title and copy are complete in the server HTML. */
export function Services() {
  return (
    <Section
      id="servicios"
      label={home.sections.services}
      tone="ink"
      stripe="violet"
      padding="giant"
      width="wide"
    >
      <RevealOnView className={styles.root}>
        <GiantWord text={services.background} />
        <div className={styles.head}>
          <h2 className={styles.title}>
            {title.words.map((word, i) => (
              <span key={word}>
                <TitleWord text={word} index={i} />{" "}
              </span>
            ))}
            <span className={styles.accent}>
              {title.highlight.map((word, i) => (
                <span key={word}>
                  {i > 0 ? " " : null}
                  <TitleWord text={word} index={title.words.length + i} />
                </span>
              ))}
            </span>
          </h2>
          <p className={[styles.lead, styles.reveal, styles.delay1].join(" ")}>{services.lead}</p>
        </div>
        <div className={styles.grid}>
          {services.cards.map((card, i) => (
            <article
              key={card.button.text}
              className={[
                styles.card,
                card.tone === "lime" ? styles.lime : undefined,
                styles.reveal,
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ "--delay": `${i * 0.1}s` } as CSSProperties}
            >
              <div className={styles.visual}>
                <Image
                  src={card.image.src}
                  width={card.image.width}
                  height={card.image.height}
                  alt={card.image.alt}
                  sizes={`${Math.ceil((imageHeight * card.image.width) / card.image.height)}px`}
                  className={styles.image}
                />
              </div>
              <h3 className={styles.cardTitle}>
                {card.title.start} <span className={styles.highlight}>{card.title.highlight}</span>
              </h3>
              <p className={styles.text}>
                {card.text.before}
                <span className={styles.underline}>{card.text.underline}</span>
                {card.text.after}
              </p>
              <div className={styles.button}>
                <Button
                  href={card.button.href}
                  size="card"
                  color={card.tone === "lime" ? "ink" : "violet"}
                >
                  {card.button.text}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </RevealOnView>
    </Section>
  );
}
