import Image from "next/image";
import styles from "./HeroMascot.module.css";

type Props = {
  alt: string;
};

const image = { src: "/img/mascot-waving.webp", width: 614, height: 743 } as const;

/** Mascot width in the Hero fan (desktop `--fan-mascot`). */
const sizes = "310px";

/**
 * Hero mascot: a still image, as in the design (no floating, waving or cuddles).
 * It is the Hero's main image, so it is preloaded.
 */
export function HeroMascot({ alt }: Props) {
  return (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt={alt}
      sizes={sizes}
      preload
      className={styles.image}
    />
  );
}
