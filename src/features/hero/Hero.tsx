import { hero } from "@/content/hero";
import { home } from "@/content/home";
import { Button } from "@/shared/ui/Button";
import { Section } from "@/shared/ui/Section";
import styles from "./Hero.module.css";
import { HeroFan } from "./HeroFan";
import { HeroMascot } from "./HeroMascot";
import { RotatingWord } from "./RotatingWord";

/** Home page Hero (#inicio). The H1 is complete in the server HTML. */
export function Hero() {
  return (
    <Section id="inicio" label={home.sections.home} tone="cream" padding="hero" pattern="dots">
      <div className={styles.lead}>
        <h1 className={styles.title}>
          {hero.title.start} <span className="sr-only">{hero.title.end}</span>
          <span className={styles.typing} aria-hidden="true">
            {hero.phrases.map((phrase) => (
              <span key={phrase} className={styles.reserve} data-phrase={phrase} />
            ))}
            <span className={styles.patch}>
              <RotatingWord phrases={hero.phrases} className={styles.word} />
              <span className={styles.caret} />
            </span>
          </span>
        </h1>
        <div className={styles.row}>
          <p className={styles.intro}>
            {hero.intro.start}
            <span className={styles.highlight}>{hero.intro.highlight}</span>
          </p>
          <div className={styles.buttons}>
            {hero.buttons.map((button) => (
              <Button
                key={button.href}
                href={button.href}
                icon={button.icon}
                variant={button.variant}
              >
                {button.text}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <HeroFan label={hero.fan.label} cards={hero.fan.cards}>
        <HeroMascot alt={hero.mascot.alt} />
      </HeroFan>
    </Section>
  );
}
