import { GiantWord } from "@/components/ui/GiantWord";
import { Section } from "@/components/ui/Section";
import { about } from "@/content/about";
import styles from "./About.module.css";
import { AboutManifesto } from "./AboutManifesto";
import { RevealOnView } from "./RevealOnView";

const headingId = "about-heading";

/** Home page About section: one sentence whose words fall into place. Complete in the server HTML. */
export function About() {
  return (
    <Section id="conocenos" labelledBy={headingId} tone="violet" stripe="lime" padding="giant">
      <RevealOnView className={styles.root}>
        <div className={styles.top}>
          <GiantWord text={about.background} tone="white" />
        </div>
        <h2 id={headingId} className="sr-only">
          {about.heading}
        </h2>
        <AboutManifesto parts={about.sentence} />
      </RevealOnView>
    </Section>
  );
}
