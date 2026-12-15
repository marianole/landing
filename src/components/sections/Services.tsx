import Image from "next/image";
import type { CSSProperties } from "react";
import { BarTitle } from "@/components/ui/BarTitle";
import { Button } from "@/components/ui/Button";
import { GiantWord } from "@/components/ui/GiantWord";
import { Section } from "@/components/ui/Section";
import { Stitched } from "@/components/ui/Stitched";
import { home } from "@/content/home";
import { services } from "@/content/services";
import { RevealOnView } from "./RevealOnView";
import styles from "./Services.module.css";

const { title } = services;

/** Max image height on desktop (`--card-image-max`), to request the right size. */
const imageHeight = 160;

/** Home page Services section. Title and copy are complete in the server HTML. */
export function Services() {
  return (
    <Section
      id="servicios"
      label={home.sections.services}
      tone="ink"
      stripe="violet"
      padding="giant"
    >
      <RevealOnView className={styles.root}>
        <GiantWord text={services.background} tone="sand" />
        <div className={styles.head}>
          <BarTitle className={styles.title}>
            {title.words.map((word, i) => (
              <span key={word}>
                <span className={styles.word}>
                  <span className={styles.wordReveal} style={{ "--i": i } as CSSProperties}>
                    {word}
                  </span>
                </span>{" "}
              </span>
            ))}
            <span className={styles.word}>
              <span
                className={styles.wordReveal}
                style={{ "--i": title.words.length } as CSSProperties}
              >
                {title.highlight.start}{" "}
                <Stitched text={title.highlight.stitched} thread="sand" end={title.highlight.end} />
              </span>
            </span>
          </BarTitle>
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
