import { BarTitle } from "@/components/ui/BarTitle";
import { GiantWord } from "@/components/ui/GiantWord";
import { Section } from "@/components/ui/Section";
import { home } from "@/content/home";
import { projectProcess } from "@/content/process";
import styles from "./Process.module.css";
import { ProcessPhone } from "./ProcessPhone";
import { ProcessSteps } from "./ProcessSteps";
import { RevealOnView } from "./RevealOnView";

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
        <BarTitle bar="violet" className={styles.title}>
          {title.start} <span className={styles.highlight}>{title.highlight}</span>
        </BarTitle>
        <ProcessSteps steps={projectProcess.steps} phone={<ProcessPhone />} />
      </RevealOnView>
    </Section>
  );
}
