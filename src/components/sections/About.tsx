import { BarTitle } from "@/components/ui/BarTitle";
import { GiantWord } from "@/components/ui/GiantWord";
import { Section } from "@/components/ui/Section";
import { Stitched } from "@/components/ui/Stitched";
import { about } from "@/content/about";
import { home } from "@/content/home";
import styles from "./About.module.css";
import { AboutStory } from "./AboutStory";
import { RevealOnView } from "./RevealOnView";

const { title, subtitle } = about;

/** Home page About section. Title and copy are complete in the server HTML. */
export function About() {
  const labels = about.scenes.map((scene, i) => about.sceneLabel(i + 1, scene.title));

  return (
    <Section id="conocenos" label={home.sections.about} tone="violet" stripe="lime" padding="giant">
      <RevealOnView className={styles.root}>
        <GiantWord text={about.background} tone="white" />
        <div className={styles.grid}>
          <div>
            <BarTitle className={[styles.title, styles.reveal].join(" ")}>
              <Stitched text={title.stitched} thread="lime" /> {title.rest}
            </BarTitle>
            <p className={[styles.subtitle, styles.reveal, styles.delay1].join(" ")}>
              {subtitle.start}{" "}
              <span className={styles.noWrap}>
                <em className={styles.highlight}>
                  {subtitle.highlight}
                  <svg
                    className={styles.underline}
                    viewBox="0 0 300 30"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M4 20 C 60 6, 120 26, 180 12 S 270 8, 296 18" />
                  </svg>
                </em>
                ,
              </span>{" "}
              {subtitle.end}
            </p>
            <p className={[styles.lead, styles.reveal, styles.delay2].join(" ")}>{about.lead}</p>
          </div>
          <div className={[styles.story, styles.reveal, styles.delay1].join(" ")}>
            <AboutStory scenes={about.scenes} labels={labels} />
          </div>
        </div>
      </RevealOnView>
    </Section>
  );
}
