import Image from "next/image";
import { site } from "@/config/site";
import { footer } from "@/content/footer";
import styles from "./Footer.module.css";

/** Logo width shown in the footer (`--footer-logo-height` times the image's ratio). */
const logoWidth = 169;

/** Page footer, as in the design "wowi-web": logo and line, section links and ©. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.brand}>
          <a href={footer.home.href} className={styles.logo}>
            <Image
              src="/img/logo-wowi-light.webp"
              alt={`${site.name}, ${footer.home.label}`}
              width={938}
              height={444}
              sizes={`${logoWidth}px`}
              className={styles.logoImage}
            />
          </a>
          <p className={styles.tagline}>{footer.tagline}</p>
        </div>
        <nav aria-label={footer.navigation} className={styles.nav}>
          {footer.links.map((link) => (
            <a key={link.href} href={link.href} className={styles.link}>
              {link.text}
            </a>
          ))}
        </nav>
        <p className={styles.copyright}>
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
