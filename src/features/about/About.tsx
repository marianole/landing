import { about } from "@/content/about";
import { GiantWord } from "@/shared/ui/GiantWord";
import { RevealOnView } from "@/shared/ui/RevealOnView";
import { Section } from "@/shared/ui/Section";
import styles from "./About.module.css";
import { AboutManifesto } from "./AboutManifesto";

const headingId = "about-heading";

/** Home page About section: one sentence whose words fall into place. Complete in the server HTML. */
export function About() {
  return (
    <Section id="conocenos" labelledBy={headingId} tone="violet" padding="giant">
      <RevealOnView className={styles.root}>
        <div className={styles.top}>
          <GiantWord text={about.background} />
        </div>
        <h2 id={headingId} className="sr-only">
          {about.heading}
        </h2>
        <AboutManifesto parts={about.sentence} />
      </RevealOnView>
    </Section>
  );
}
