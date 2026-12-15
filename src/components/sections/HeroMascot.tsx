import Image from "next/image";
import styles from "./HeroMascot.module.css";

type Props = {
  alt: string;
};

const image = { src: "/img/mascot-waving.webp", width: 572, height: 640 } as const;

/** Mascot width in the Hero orbit (`--orbit-mascot`). */
const sizes = "(max-width: 900px) 220px, 340px";

/**
 * Hero mascot: a still image, as in sketch v31 (no floating, waving or cuddles).
 * It is the Hero's main image, so it is preloaded.
 */
export function HeroMascot({ alt }: Props) {
  return (
    <div className={styles.stage}>
      <Image
        src={image.src}
        width={image.width}
        height={image.height}
        alt={alt}
        sizes={sizes}
        preload
        className={styles.image}
      />
    </div>
  );
}
