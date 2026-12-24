import Image from "next/image";
import { home } from "@/content/home";
import { team, type RichText, type TeamColumn } from "@/content/team";
import { cx } from "@/shared/lib/cx";
import { GiantWord } from "@/shared/ui/GiantWord";
import { RevealOnView } from "@/shared/ui/RevealOnView";
import { Section } from "@/shared/ui/Section";
import { SectionLead } from "@/shared/ui/SectionLead";
import { SectionTitle } from "@/shared/ui/SectionTitle";
import styles from "./Team.module.css";
import { TeamCounters } from "./TeamCounters";

const { title } = team;

/** Max image height (`--team-pill-image`), to request the right size. */
const imageHeight = 76;

/** A paragraph with its bold parts. */
function Rich({ parts }: { parts: RichText }) {
  return parts.map((part, i) =>
    part.strong ? <strong key={i}>{part.text}</strong> : <span key={i}>{part.text}</span>,
  );
}

/**
 * Approved exception (r) in diseno.md: the sketch's line icons in the circles (decorative).
 * Code: "<>" brackets; design: a paint palette.
 */
function ColumnIcon({ side }: { side: TeamColumn["side"] }) {
  if (side === "code") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-1.2-.9-1.6-.9-2.6 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1.2" />
      <circle cx="10.5" cy="7.5" r="1.2" />
      <circle cx="15" cy="7.5" r="1.2" />
    </svg>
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
                <span className={styles.icon} aria-hidden="true">
                  <ColumnIcon side={column.side} />
                </span>
                <span className={styles.pill}>
                  <Image
                    src={column.image.src}
                    width={column.image.width}
                    height={column.image.height}
                    alt=""
                    sizes={`${Math.ceil((imageHeight * column.image.width) / column.image.height)}px`}
                    className={styles.image}
                  />
                </span>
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
