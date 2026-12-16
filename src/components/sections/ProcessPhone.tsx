import Image from "next/image";
import { projectProcess } from "@/content/process";
import styles from "./ProcessPhone.module.css";

const { call, budget, design, build, publish, support } = projectProcess.phone;

type PhoneImage = { src: string; width: number; height: number };

/** A decorative mascot inside the phone: lazy, with `alt=""`. `height` is its CSS height in px. */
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
        <div className={[styles.screen, styles.call].join(" ")}>
          <div className={styles.status}>{call.status}</div>
          <div className={styles.video}>
            {mascot(call.image, 140, styles.videoImage)}
            <span className={styles.videoName}>{call.name}</span>
            <div className={styles.self}>
              <span className={styles.avatar}>{call.you}</span>
              <span className={styles.selfName}>{call.you}</span>
            </div>
          </div>
          <p className={[styles.bubble, styles.theirs, styles.first].join(" ")}>{call.question}</p>
          <p className={[styles.bubble, styles.mine, styles.second].join(" ")}>{call.answer}</p>
          <div className={styles.controls}>
            <span />
            <span />
            <span className={styles.end} />
          </div>
        </div>

        <div className={[styles.screen, styles.budget].join(" ")}>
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

        <div className={[styles.screen, styles.design].join(" ")}>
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

        <div className={[styles.screen, styles.build].join(" ")}>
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

        <div className={[styles.screen, styles.publish].join(" ")}>
          <div className={styles.address}>{publish.address}</div>
          <div className={styles.online}>
            <b>{publish.title}</b>
            <span />
          </div>
          <div className={[styles.placeholder, styles.rocket].join(" ")}>{publish.placeholder}</div>
        </div>

        <div className={[styles.screen, styles.support].join(" ")}>
          <div className={styles.screenTitle}>{support.title}</div>
          <p className={[styles.bubble, styles.mine, styles.first].join(" ")}>{support.question}</p>
          <p className={[styles.bubble, styles.theirs, styles.second].join(" ")}>
            {support.answer}
          </p>
          {support.checks.map((check) => (
            <div key={check} className={styles.check}>
              <span />
              {check}
            </div>
          ))}
          <div className={[styles.placeholder, styles.heart].join(" ")}>{support.placeholder}</div>
        </div>
      </div>
    </div>
  );
}
