import styles from "./Button.module.css";

export type ButtonIcon = "right" | "down";

type Props = {
  href: string;
  children: string;
  /**
   * "small" shrinks the button; on mobile only the arrow remains (the name stays for screen readers).
   * "card" is the size of the buttons inside the Services cards.
   */
  size?: "normal" | "small" | "card";
  /** "ink" is for lime backgrounds, where violet loses strength. */
  color?: "violet" | "ink";
  /** "outline" is transparent with an ink border (the Hero's secondary button). */
  variant?: "solid" | "outline";
  /** Where the arrow points. */
  icon?: ButtonIcon;
  /** "full-on-mobile" takes the full width on screens of 700 px or less. */
  width?: "normal" | "full-on-mobile";
};

const paths: Record<ButtonIcon, string> = {
  right: "M5 12h14M13 6l6 6-6 6",
  down: "M12 5v14M6 13l6 6 6-6",
};

/** Main button: violet (or ink, or outlined) with the lime arrow. */
export function Button({
  href,
  children,
  size = "normal",
  icon = "right",
  width = "normal",
  color = "violet",
  variant = "solid",
}: Props) {
  const small = size === "small";
  const classes = [
    styles.button,
    small ? styles.small : undefined,
    size === "card" ? styles.card : undefined,
    color === "ink" ? styles.ink : undefined,
    variant === "outline" ? styles.outline : undefined,
    width === "full-on-mobile" ? styles.fullOnMobile : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a href={href} className={classes} aria-label={small ? children : undefined}>
      <span className={styles.text}>{children}</span>
      <span className={styles.arrow} aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={paths[icon]} />
        </svg>
      </span>
    </a>
  );
}
