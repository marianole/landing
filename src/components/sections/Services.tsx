import Image from "next/image";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { GiantWord } from "@/components/ui/GiantWord";
import { RevealWord } from "@/components/ui/RevealWord";
import { Section } from "@/components/ui/Section";
import { home } from "@/content/home";
import { services } from "@/content/services";
import { RevealOnView } from "./RevealOnView";
import { ServiceCard } from "./ServiceCard";
import styles from "./Services.module.css";

const { title } = services;

/** Max image height (`--card-image-max`), to request the right size. */
const imageHeight = 165;

type Card = (typeof services.cards)[number];

/** The card's button, on the front and again on the back (only one shows at a time). */
function CardButton({ card }: { card: Card }) {
  return (
    <Button href={card.button.href} size="card" color={card.tone === "lime" ? "ink" : "violet"}>
      {card.button.text}
    </Button>
  );
}

/** Home page Services section. Title and copy are complete in the server HTML. */
export function Services() {
  return (
    <Section id="servicios" label={home.sections.services} tone="ink" padding="giant" width="wide">
      <RevealOnView className={styles.root}>
        <GiantWord text={services.background} />
        <div className={styles.head}>
          <h2 className={styles.title}>
            {title.words.map((word, i) => (
              <span key={word}>
                <RevealWord text={word} index={i} />{" "}
              </span>
            ))}
            <span className={styles.accent}>
              {title.highlight.map((word, i) => (
                <span key={word}>
                  {i > 0 ? " " : null}
                  <RevealWord text={word} index={title.words.length + i} />
                </span>
              ))}
            </span>
          </h2>
          <p className={[styles.lead, styles.reveal, styles.delay1].join(" ")}>{services.lead}</p>
        </div>
        <div className={styles.grid}>
          {services.cards.map((card, i) => (
            <ServiceCard
              key={card.button.text}
              className={[
                styles.card,
                card.tone === "lime" ? styles.lime : undefined,
                styles.reveal,
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ "--delay": `${i * 0.1}s` } as CSSProperties}
              flipLabels={services.flip}
              front={
                <>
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
                    {card.title.start}{" "}
                    <span className={styles.highlight}>{card.title.highlight}</span>
                  </h3>
                  <p className={styles.text}>
                    {card.text.before}
                    <span className={styles.underline}>{card.text.underline}</span>
                    {card.text.after}
                  </p>
                  <div className={styles.button}>
                    <CardButton card={card} />
                  </div>
                </>
              }
              back={
                <>
                  {/* The front's h3 already names the service for screen readers. */}
                  <p className={styles.backTitle} aria-hidden="true">
                    {card.title.start} {card.title.highlight}
                  </p>
                  <ul className={styles.includes}>
                    {card.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <div className={styles.backButton}>
                    <CardButton card={card} />
                  </div>
                </>
              }
            />
          ))}
        </div>
      </RevealOnView>
    </Section>
  );
}
