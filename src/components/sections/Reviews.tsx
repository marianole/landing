import { Section } from "@/components/ui/Section";
import { home } from "@/content/home";
import { reviews, type Review, type ReviewTone } from "@/content/reviews";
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
      className={[styles.card, styles[tone]].join(" ")}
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
      <h2 className={styles.title}>{reviews.title}</h2>
    </Section>
  );
}
