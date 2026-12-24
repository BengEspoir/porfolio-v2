import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import styles from "./foundation.module.css";

/** Temporary technical check, deliberately not a reconstruction of the approved homepage. */
export default function FoundationPage() {
  return (
    <main className={styles.main}>
      <p className={styles.meta}>BE / DEVELOPMENT FOUNDATION</p>
      <h1>Portfolio v2</h1>
      <p>The public portfolio design has not been assembled yet. This page verifies the build, design tokens, typography and initial motion utilities.</p>
      <section aria-label="Foundation color tokens" className={styles.colors}>
        {["brand", "action", "paper", "ink", "white", "muted", "soft-blue", "availability", "light-on-dark"].map((token) => (
          <div className={styles.swatch} key={token}>
            <span aria-hidden="true" style={{ backgroundColor: "var(--be-" + token + ")" }} />
            <span>{token}</span>
          </div>
        ))}
      </section>
      <Reveal>
        <p>Motion utility check: <CountUp value={4} /> reference viewport widths.</p>
      </Reveal>
      <p className={styles.meta}>Development preview only. No client assets or private content.</p>
    </main>
  );
}
