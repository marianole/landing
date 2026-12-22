import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { site } from "@/config/site";
import { header } from "@/content/header";
import styles from "./Header.module.css";
import { HideOnScrollHeader } from "./HideOnScrollHeader";

export function Header() {
  return (
    <HideOnScrollHeader className={styles.header}>
      <div className={styles.bar}>
        <a href={header.home.href} className={styles.logo}>
          <Image
            src="/img/logo-wowi.webp"
            alt={`${site.name}, ${header.home.label}`}
            width={943}
            height={458}
            sizes="108px"
            className={styles.logoImage}
            loading="eager"
          />
        </a>
        <nav aria-label={header.navigation} className={styles.nav}>
          {header.links.map((link) => (
            <a key={link.href} href={link.href} className={styles.link}>
              {link.text}
            </a>
          ))}
        </nav>
        <Button href={header.button.href} size="small">
          {header.button.text}
        </Button>
      </div>
    </HideOnScrollHeader>
  );
}
