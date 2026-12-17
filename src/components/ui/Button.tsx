import styles from "./Button.module.css";

export type ButtonIcon = "right" | "down" | "check";

/** A link (with `href`) or, inside forms and widgets, a real button (with `type`). */
type Target =
  | { href: string; type?: never; onClick?: never; disabled?: never }
  | {
      href?: never;
      type: "button" | "submit";
      onClick?: () => void;
      /** Disabled while something is in progress (for example, sending a form). */
      disabled?: boolean;
    };

type Props = Target & {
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
  /**
   * "full-on-mobile" takes the full width on screens of 700 px or less.
   * "full" always takes the full width, text and arrow at both ends (the booking buttons).
   */
  width?: "normal" | "full-on-mobile" | "full";
};

const paths: Record<ButtonIcon, string> = {
  right: "M5 12h14M13 6l6 6-6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  check: "M5 12.5l4.5 4.5L19 7.5",
};

/** Main button: violet (or ink, or outlined) with the lime arrow. */
export function Button({
  href,
  type,
  onClick,
  disabled,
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
    width === "full" ? styles.full : undefined,
    icon === "check" ? styles.still : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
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
    </>
  );

  if (type) {
    return (
      <button
        type={type}
        className={classes}
        onClick={onClick}
        disabled={disabled}
        aria-label={small ? children : undefined}
      >
        {content}
      </button>
    );
  }

  return (
    <a href={href} className={classes} aria-label={small ? children : undefined}>
      {content}
    </a>
  );
}
