import Image from "next/image";
import { projectProcess } from "@/content/process";
import { cx } from "@/shared/lib/cx";
import styles from "./ProcessPhone.module.css";

const { call, budget, design, build, publish, support } = projectProcess.phone;

type PhoneImage = { src: string; width: number; height: number };

/** A decorative image (mascot or felt object) inside the phone: lazy, with `alt=""`. `height` is its CSS height in px. */
function mascot(image: PhoneImage, height: number, className?: string) {
  return (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt=""
      sizes={`${Math.ceil((height * image.width) / image.height)}px`}
      className={className}
    />
  );
}

/**
 * Approved exception (k) in diseno.md: the Process phone, as in sketch v31. It has one screen
 * per step; the one shown follows `data-step` on its parent (ProcessSteps). Decorative: the
 * parent hides it from screen readers. Without JavaScript it shows the first screen.
 */
export function ProcessPhone() {
  return (
    <div className={styles.frame}>
      <div className={styles.phone}>
        <div className={cx(styles.screen, styles.call)}>
          <div className={styles.status}>
            <span className={styles.recording} />
            {call.status}
          </div>
          <div className={styles.video}>
            {mascot(call.image, 140, styles.videoImage)}
            <span className={styles.videoName}>{call.name}</span>
            <div className={styles.self}>
              <span className={styles.avatar}>{call.you}</span>
              <span className={styles.selfName}>{call.you}</span>
            </div>
          </div>
          <p className={cx(styles.bubble, styles.theirs, styles.first)}>{call.question}</p>
          <p className={cx(styles.bubble, styles.mine, styles.second)}>{call.answer}</p>
          <div className={styles.controls}>
            <span />
            <span />
            <span className={styles.end} />
          </div>
        </div>

        <div className={cx(styles.screen, styles.budget)}>
          <div className={styles.screenTitle}>{budget.title}</div>
          {budget.rows.map((row) => (
            <div key={row.item} className={styles.row}>
              <span>{row.item}</span>
              <b>{row.price}</b>
              <span className={styles.when}>{row.when}</span>
            </div>
          ))}
          <div className={styles.total}>
            <span>{budget.total.label}</span>
            <b>{budget.total.price}</b>
          </div>
          {mascot(budget.image, 150, styles.mascot)}
          <div className={styles.note}>{budget.note}</div>
        </div>

        <div className={cx(styles.screen, styles.design)}>
          <div className={styles.palette}>
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className={styles.sketchHero}>
            <span className={styles.lineLong} />
            <span className={styles.lineShort} />
            <span className={styles.pill} />
          </div>
          <div className={styles.cards}>
            <span />
            <span />
          </div>
          {mascot(design.image, 170, styles.mascotBig)}
        </div>

        <div className={cx(styles.screen, styles.build)}>
          <div className={styles.blocks}>
            <span className={styles.block} />
            <span className={styles.blockPair}>
              <span />
              <span />
            </span>
            <span className={styles.block} />
          </div>
          {mascot(build.image, 150, styles.mascot)}
          <div className={styles.progress}>
            <span />
          </div>
          <b className={styles.buildStatus}>{build.status}</b>
        </div>

        <div className={cx(styles.screen, styles.publish)}>
          <div className={styles.address}>{publish.address}</div>
          <div className={styles.online}>
            <b>{publish.title}</b>
            <span />
          </div>
          {mascot(publish.image, 150, cx(styles.mascot, styles.rocket))}
        </div>

        <div className={cx(styles.screen, styles.support)}>
          <div className={styles.screenTitle}>{support.title}</div>
          <p className={cx(styles.bubble, styles.mine, styles.first)}>{support.question}</p>
          <p className={cx(styles.bubble, styles.theirs, styles.second)}>{support.answer}</p>
          {support.checks.map((check) => (
            <div key={check} className={styles.check}>
              <span />
              {check}
            </div>
          ))}
          {mascot(support.image, 113, cx(styles.mascot, styles.heart))}
        </div>
      </div>
    </div>
  );
}
