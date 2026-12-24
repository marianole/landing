import Image from "next/image";
import type { ReactNode } from "react";
import { BookingCard } from "@/components/booking/BookingCard";
import { GiantWord } from "@/components/ui/GiantWord";
import { Section } from "@/components/ui/Section";
import { emailUrl, instagramUrl, site, whatsappUrl } from "@/config/site";
import { contact } from "@/content/contact";
import styles from "./Contact.module.css";
import { RevealOnView } from "./RevealOnView";

/** Max icon width of the rows (`--contact-row-icon-width`), to request the right size. */
const iconWidth = 96;

/** Width of the felt icons in the "¿Preferís escribirnos?" links (`--contact-write-felt-icon`). */
const writeFeltWidth = 32;

/** Instagram has no felt icon yet, so it keeps the design's small line icon (exception (v)). */
const instagramIcon = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
  </svg>
);

/** Renders a felt image as the icon of a "¿Preferís escribirnos?" link. */
function feltIcon(src: string, width: number, height: number): ReactNode {
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt=""
      sizes={`${writeFeltWidth}px`}
      loading="lazy"
      className={styles.writeFelt}
    />
  );
}

/** The "¿Preferís escribirnos?" links. A value still in brackets shows as text, not a link. */
const writeLinks = [
  {
    key: "whatsapp",
    text: contact.write.whatsapp,
    href: whatsappUrl(),
    icon: feltIcon("/img/felt-chat-bubbles.webp", 412, 326),
  },
  {
    key: "email",
    text: site.email,
    href: emailUrl(),
    icon: feltIcon("/img/felt-envelope.webp", 387, 311),
  },
  { key: "instagram", text: site.social.instagram, href: instagramUrl(), icon: instagramIcon },
];

/**
 * Home page Contact section, as in the design file "mascota 3" (approved exception (v) in
 * diseno.md): what the first talk covers, next to our own booking calendar, and other ways to
 * write to us. The texts are in the server HTML; only the calendar needs JavaScript.
 */
export function Contact() {
  return (
    <Section id="contacto" label={contact.label} tone="lime" padding="giant" width="wide">
      <RevealOnView className={styles.root}>
        <GiantWord text={contact.background} />
        {/* Approved exception (v): Barlow 900 with the highlight in Hilo Bold, as in the design. */}
        <h2 className={styles.title}>
          {contact.title.start} <span className={styles.accent}>{contact.title.highlight}</span>
        </h2>
        <p className={styles.lead}>{contact.lead}</p>
        <div className={styles.grid}>
          <div className={styles.talk}>
            <p className={styles.meta}>{contact.meta}</p>
            <ul className={styles.rows}>
              {contact.rows.map((row) => (
                <li key={row.title} className={styles.row}>
                  <Image
                    src={row.image.src}
                    width={row.image.width}
                    height={row.image.height}
                    alt=""
                    sizes={`${iconWidth}px`}
                    loading="lazy"
                    className={styles.icon}
                  />
                  <span>
                    <b className={styles.rowTitle}>{row.title}</b>
                    <span className={styles.rowText}>{row.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <BookingCard />
        </div>
        <div className={styles.write}>
          <p className={styles.writeTitle}>{contact.write.title}</p>
          {writeLinks.map((link) =>
            link.href ? (
              <a
                key={link.key}
                href={link.href}
                className={styles.writeLink}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
              >
                {link.icon}
                {link.text}
              </a>
            ) : (
              <span key={link.key} className={styles.writeLink}>
                {link.icon}
                {link.text}
              </span>
            ),
          )}
        </div>
      </RevealOnView>
    </Section>
  );
}
