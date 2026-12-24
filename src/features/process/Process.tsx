import { home } from "@/content/home";
import { projectProcess } from "@/content/process";
import { GiantWord } from "@/shared/ui/GiantWord";
import { RevealOnView } from "@/shared/ui/RevealOnView";
import { Section } from "@/shared/ui/Section";
import { SectionTitle } from "@/shared/ui/SectionTitle";
import styles from "./Process.module.css";
import { ProcessPhone } from "./ProcessPhone";
import { ProcessSteps } from "./ProcessSteps";

const { title } = projectProcess;

/**
 * Home page Process section, as in sketch v31: the steps as an accordion (one always open)
 * next to a phone whose screen follows the open step. All the text is in the server HTML;
 * without JavaScript every step shows its text and the phone shows the first screen.
 */
export function Process() {
  return (
    <Section id="proceso" label={home.sections.process} tone="sand" padding="giant" width="wide">
      <RevealOnView className={styles.root}>
        <GiantWord text={projectProcess.background} />
        {/* Approved exception (l) in diseno.md: Barlow 900, with the last word in Hilo violet. */}
        <SectionTitle
          start={title.start}
          accent={title.highlight}
          accentColor="violet"
          bar="violet"
          oneLine={false}
          className={styles.title}
        />
        <ProcessSteps steps={projectProcess.steps} phone={<ProcessPhone />} />
      </RevealOnView>
    </Section>
  );
}
