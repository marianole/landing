import Image from "next/image";
import type { CSSProperties } from "react";
import { home } from "@/content/home";
import { services } from "@/content/services";
import { cx } from "@/shared/lib/cx";
import { Button } from "@/shared/ui/Button";
import { GiantWord } from "@/shared/ui/GiantWord";
import { RevealOnView } from "@/shared/ui/RevealOnView";
import { Section } from "@/shared/ui/Section";
import { SectionLead } from "@/shared/ui/SectionLead";
import { SectionTitle } from "@/shared/ui/SectionTitle";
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
          {/* Approved exception (j) in diseno.md: Barlow 900 white, the highlight in Hilo Bold lime. */}
          <SectionTitle
            start={title.start}
            accent={title.highlight}
            accentColor="lime"
            tone="white"
            reveal
            className={styles.title}
          />
          <SectionLead color="lavender" className={cx(styles.lead, styles.reveal, styles.delay1)}>
            {services.lead}
          </SectionLead>
        </div>
        <div className={styles.grid}>
          {services.cards.map((card, i) => (
            <ServiceCard
              key={card.button.text}
              className={cx(styles.card, card.tone === "lime" && styles.lime, styles.reveal)}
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
