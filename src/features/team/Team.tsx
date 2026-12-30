import Image from "next/image";
import { home } from "@/content/home";
import { team, type RichText } from "@/content/team";
import { cx } from "@/shared/lib/cx";
import { GiantWord } from "@/shared/ui/GiantWord";
import { RevealOnView } from "@/shared/ui/RevealOnView";
import { Section } from "@/shared/ui/Section";
import { SectionLead } from "@/shared/ui/SectionLead";
import { SectionTitle } from "@/shared/ui/SectionTitle";
import styles from "./Team.module.css";
import { TeamCounters } from "./TeamCounters";

const { title } = team;

/** Max felt image height (`--team-image`), to request the right size. */
const imageHeight = 120;

/** A paragraph with its bold parts. */
function Rich({ parts }: { parts: RichText }) {
  return parts.map((part, i) =>
    part.strong ? <strong key={i}>{part.text}</strong> : <span key={i}>{part.text}</span>,
  );
}

/**
 * Home page Team section ("Experiencia"), as in sketch v31: programming and design side by
 * side, a closing line and three counters. All the text is
 * in the server HTML and visible without JavaScript.
 */
export function Team() {
  return (
    <Section
      id="experiencia"
      label={home.sections.experience}
      tone="cream"
      padding="giant"
      width="wide"
    >
      <div className={styles.root}>
        <RevealOnView className={styles.head}>
          <GiantWord text={team.background} />
          <SectionTitle
            start={title.start}
            accent={title.highlight}
            accentColor="violet"
            tone="ink"
            reveal
            className={styles.title}
          />
          <SectionLead color="violet-gray" className={cx(styles.lead, styles.reveal)}>
            {team.lead}
          </SectionLead>
        </RevealOnView>

        <div className={styles.columns}>
          {team.columns.map((column) => (
            <RevealOnView
              key={column.side}
              threshold={0.3}
              className={cx(styles.column, styles[column.side])}
            >
              <div className={styles.top}>
                <Image
                  src={column.image.src}
                  width={column.image.width}
                  height={column.image.height}
                  alt=""
                  sizes={`${Math.ceil((imageHeight * column.image.width) / column.image.height)}px`}
                  className={styles.image}
                />
              </div>
              <h3 className={styles.columnTitle}>{column.title}</h3>
              <p className={styles.subtitle}>{column.subtitle}</p>
              <p className={styles.text}>
                <Rich parts={column.text} />
              </p>
            </RevealOnView>
          ))}
        </div>

        <RevealOnView className={styles.closing}>
          <p className={cx(styles.closingText, styles.reveal)}>
            <span className={styles.together} data-team-together="">
              {team.closing.highlight}
            </span>
            {team.closing.rest}
          </p>
          <TeamCounters counters={team.counters} />
        </RevealOnView>
      </div>
    </Section>
  );
}
