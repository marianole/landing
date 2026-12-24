import { home } from "@/content/home";
import { reviews, type Review, type ReviewTone } from "@/content/reviews";
import { cx } from "@/shared/lib/cx";
import { Section } from "@/shared/ui/Section";
import { SectionTitle } from "@/shared/ui/SectionTitle";
import styles from "./Reviews.module.css";
import { ReviewsStrip } from "./ReviewsStrip";

/** Card colors cycle as in the sketch: cream, ink, white. */
const tones: readonly ReviewTone[] = ["cream", "ink", "white"];

type CardProps = {
  review: Review;
  tone: ReviewTone;
  /** A copy for the seamless loop: hidden from screen readers and out of the tab order. */
  copy?: boolean;
};

function ReviewCard({ review, tone, copy = false }: CardProps) {
  return (
    <figure
      className={cx(styles.card, styles[tone])}
      aria-hidden={copy || undefined}
      inert={copy || undefined}
    >
      <span className={styles.mark} aria-hidden="true">
        “
      </span>
      <blockquote className={styles.quote}>
        <p>{review.quote}</p>
      </blockquote>
      <figcaption className={styles.author}>
        <span className={styles.avatar} aria-hidden="true">
          {review.initial}
        </span>
        <span>
          <span className={styles.name}>{review.name}</span>
          <span className={styles.field}>{review.field}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * Home page Reviews section, as in sketch v31: a strip of review cards that scrolls by itself
 * (approved exception (t) in diseno.md). The cards are repeated for a seamless loop; the
 * copies are rendered on the server already hidden from screen readers and the keyboard.
 */
export function Reviews() {
  const cards = reviews.items.map((review, i) => ({
    review,
    tone: tones[i % tones.length] ?? "cream",
  }));
  return (
    <Section
      id="opiniones"
      label={home.sections.reviews}
      tone="lavender"
      width="wide"
      fullWidth={
        <ReviewsStrip className={styles.strip}>
          <div className={styles.track}>
            {cards.map(({ review, tone }, i) => (
              <ReviewCard key={i} review={review} tone={tone} />
            ))}
            {cards.map(({ review, tone }, i) => (
              <ReviewCard key={`copy-${i}`} review={review} tone={tone} copy />
            ))}
          </div>
        </ReviewsStrip>
      }
    >
      {/* Approved exception (t) in diseno.md: Barlow 900, as big as Services'. */}
      <SectionTitle start={reviews.title} className={styles.title} />
    </Section>
  );
}
