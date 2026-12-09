import {
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { useCallback, useState } from "react";
import ParticleText from "@/components/portfolio/ParticleText";
import "./HeroSection.css";

const EASE = [0.16, 1, 0.3, 1] as const;
const FEATURED_SKILLS = ["Python", "Scikit-learn", "Power BI", "SQL", "React"];

function reveal(reduced: boolean, delay: number) {
  return {
    initial: reduced ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: reduced
      ? { duration: 0 }
      : { duration: 0.5, delay, ease: EASE },
  };
}

export function HeroSection() {
  const reduced = useReducedMotion() ?? false;
  const [assembled, setAssembled] = useState(reduced);
  const markAssembled = useCallback(() => setAssembled(true), []);

  return (
    <MotionConfig reducedMotion="user">
      <section className="hk-hero" aria-labelledby="hk-hero-heading">
        <div className="hk-hero__chart" aria-hidden="true" />
        <div className="hk-hero__inner">
          <p className="hk-hero__eyebrow">
            <span>NOISE</span>
            <span className="hk-hero__eyebrow-line" />
            <span>SIGNAL</span>
          </p>

          <div className="hk-hero__name-stage">
            <h1 id="hk-hero-heading" className="sr-only">
              Hiren Keraliya
            </h1>
            <span className="hk-hero__name-ghost" aria-hidden="true">
              HIREN
              <br />
              KERALIYA
            </span>
            <ParticleText
              ariaHidden
              text={"HIREN\nKERALIYA"}
              particleSize={2.2}
              density={4}
              color="#F3F5F9"
              highlightColor="#2F52D0"
              highlightMode="signal"
              intro="gather"
              scatter={150}
              gatherDuration={1800}
              stagger={0}
              clickBurst={false}
              pointerRepel={34}
              repelRadius={116}
              idleDrift={0}
              fontSize="var(--hk-hero-name-size)"
              fontWeight={650}
              fontFamily="Fraunces, Georgia, serif"
              glow={false}
              className="hk-hero__particles"
              onGatherComplete={markAssembled}
            />
            <span
              className={`hk-hero__signal-line ${
                assembled ? "is-drawn" : ""
              }`}
              aria-hidden="true"
            />
          </div>

          <div className="hk-hero__copy">
            <motion.p className="hk-hero__role" {...reveal(reduced, 1.8)}>
              Data Scientist
            </motion.p>
            <motion.p
              className="hk-hero__description"
              {...reveal(reduced, 2.05)}
            >
              I find useful insights in data, build machine learning tools, and
              create web experiences that solve real problems.
            </motion.p>
            <motion.div
              className="hk-hero__actions"
              {...reveal(reduced, 2.3)}
            >
              <a className="hk-hero__button hk-hero__button--primary" href="#work">
                View My Work
              </a>
              <a
                className="hk-hero__button hk-hero__button--outline"
                href="/hiren-keraliya-cv.pdf"
                download
              >
                Download CV
              </a>
            </motion.div>
          </div>
        </div>

        <div className="hk-hero__skills" aria-label="Selected technologies">
          <span className="hk-hero__skills-label">SIGNAL / TOOLKIT</span>
          <ul>
            {FEATURED_SKILLS.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>
      </section>
    </MotionConfig>
  );
}
