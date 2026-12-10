/**
 * ExperienceSection — pinned "Career Rail" on desktop (1024px+ when stage fits
 * the viewport height) and a scroll-filled vertical stage list on tablet,
 * mobile, short viewports, or reduced-motion preferences.
 */

import { education, experiences } from "@/lib/experience-data";
import { SectionSnowDecoration } from "@/components/portfolio/ChristmasSeasonal";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import "./experience.css";

const EASE = [0.16, 1, 0.3, 1] as const;
const MIN_PIN_HEIGHT = 620;
const HEADLINE_LINES = ["Experience that shaped", "how I work with data."];

const pad = (value: number) => String(value).padStart(2, "0");

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return reduced;
}

function useDesktopWidth() {
  const [desktop, setDesktop] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 64rem)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 64rem)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return desktop;
}

/* ------------------------------------------------------------------ list */

function CareerListItem({
  stage,
  index,
  total,
  still,
}: {
  stage: CareerStage;
  index: number;
  total: number;
  still: boolean;
}) {
  const itemRef = useRef<HTMLLIElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: itemRef,
    offset: ["start 85%", "end 55%"],
  });
  const fillScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <li
      ref={itemRef}
      className="experience-list__item"
      data-theme={stage.theme}
    >
      <div className="experience-list__rail" aria-hidden="true">
        <span className="experience-list__track" />
        <motion.span
          className="experience-list__fill"
          style={still ? undefined : { scaleY: fillScaleY }}
        />
      </div>

      <article className="experience-list__card">
        <div className="experience-list__top">
          <span className="experience-list__counter">
            {pad(index + 1)} / {pad(total)}
          </span>
          <span className="experience-list__category">{stage.category}</span>
        </div>

        <p className="experience-list__year">{stage.year}</p>
        <h3 className="experience-list__title">{stage.title}</h3>

        <div className="experience-list__details">
          <h4 className="experience-list__role">{stage.roleOrDegree}</h4>
          <p className="experience-list__meta">
            <span>{stage.org}</span>
            <span aria-hidden="true"> · </span>
            <span>{stage.dates}</span>
          </p>
          <p className="experience-list__desc">{stage.description}</p>

          {stage.points.length > 0 && (
            <ul className="experience-list__points">
              {stage.points.map((point) => (
                <li key={point} className="experience-list__point">
                  {point}
                </li>
              ))}
            </ul>
          )}

          {stage.link && (
            <a href={stage.link.to} className="experience-list__link">
              <span>Final-year project: {stage.link.label}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

/* ----------------------------------------------------------- pinned rail */

function PinnedCareerRail({
  onHeightInsufficient,
}: {
  onHeightInsufficient: (neededHeight: number) => void;
}) {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const lastScrollProgressRef = useRef(0);

  const [scrollStageIndex, setScrollStageIndex] = useState(0);
  const [keyboardStageIndex, setKeyboardStageIndex] = useState<number | null>(
    null,
  );

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  const railScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const markerX = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const delta = Math.abs(latest - lastScrollProgressRef.current);
    lastScrollProgressRef.current = latest;
    if (delta > 0.002) {
      setKeyboardStageIndex(null);
    }

    const next = Math.min(
      careerStages.length - 1,
      Math.max(0, Math.floor(latest * careerStages.length)),
    );
    setScrollStageIndex((prev) => (prev === next ? prev : next));
  });

  useEffect(() => {
    const stickyEl = stickyRef.current;
    if (!stickyEl) return;

    const checkFit = () => {
      if (stickyEl.scrollHeight > window.innerHeight + 2) {
        onHeightInsufficient(stickyEl.scrollHeight + 16);
      }
    };

    const frame = window.requestAnimationFrame(checkFit);
    if (typeof ResizeObserver === "undefined") {
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new ResizeObserver(checkFit);
    observer.observe(stickyEl);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [onHeightInsufficient]);

  const activeIndex = keyboardStageIndex ?? scrollStageIndex;
  const activeStage = careerStages[activeIndex];

  const scrollToTick = useCallback((tickIndex: number) => {
    setKeyboardStageIndex(null);
    const runway = runwayRef.current;
    if (!runway) return;

    const rect = runway.getBoundingClientRect();
    const runwayTop = rect.top + window.scrollY;
    const scrollable = Math.max(0, runway.offsetHeight - window.innerHeight);
    const fraction = tickIndex / (CAREER_TICKS.length - 1);
    const targetY = runwayTop + fraction * scrollable;

    window.scrollTo({ top: targetY, behavior: "smooth" });
  }, []);

  return (
    <div ref={runwayRef} className="experience-rail__runway">
      <div
        ref={stickyRef}
        className="experience-rail__sticky"
        data-theme={activeStage.theme}
      >
        <div className="page-container experience-rail__inner">
          <div className="experience-rail__topbar">
            <span className="experience-rail__category">
              {activeStage.category}
            </span>
            <span className="experience-rail__counter" aria-live="polite">
              {pad(activeIndex + 1)} / {pad(careerStages.length)}
            </span>
          </div>

          <ol className="experience-rail__stages">
            {careerStages.map((stage, index) => {
              const isActive = index === activeIndex;
              return (
                <motion.li
                  key={stage.id}
                  className="experience-rail__stage"
                  data-active={isActive ? "true" : "false"}
                  tabIndex={0}
                  onFocus={() => setKeyboardStageIndex(index)}
                  initial={false}
                  animate={
                    isActive
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 18 }
                  }
                  transition={{ duration: 0.42, ease: EASE }}
                >
                  <div className="experience-rail__left">
                    <p className="experience-rail__year">{stage.year}</p>
                    <h3 className="experience-rail__title">{stage.title}</h3>
                  </div>

                  <div className="experience-rail__right">
                    <h4 className="experience-rail__role">
                      {stage.roleOrDegree}
                    </h4>
                    <p className="experience-rail__meta">
                      <span>{stage.org}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{stage.dates}</span>
                    </p>
                    <p className="experience-rail__desc">{stage.description}</p>

                    {stage.points.length > 0 && (
                      <ul className="experience-rail__points">
                        {stage.points.map((point) => (
                          <li key={point} className="experience-rail__point">
                            {point}
                          </li>
                        ))}
                      </ul>
                    )}

                    {stage.link && (
                      <a
                        href={stage.link.to}
                        className="experience-rail__link"
                        onFocus={() => setKeyboardStageIndex(index)}
                      >
                        <span>Final-year project: {stage.link.label}</span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </ol>

          <nav
            className="experience-rail__bar"
            aria-label="Career timeline years"
          >
            <div className="experience-rail__track-wrap" aria-hidden="true">
              <span className="experience-rail__track" />
              <motion.span
                className="experience-rail__progress"
                style={{ scaleX: railScaleX }}
              />
              <motion.span
                className="experience-rail__marker-mover"
                style={{ x: markerX }}
              >
                <span className="experience-rail__marker-dot" />
              </motion.span>
            </div>

            <div className="experience-rail__ticks">
              {CAREER_TICKS.map((tick, tickIndex) => {
                const isCurrent = tickIndex === activeIndex;
                return (
                  <button
                    key={tick}
                    type="button"
                    className="experience-rail__tick"
                    data-current={isCurrent ? "true" : undefined}
                    aria-current={isCurrent ? "step" : undefined}
                    aria-label={`Jump to ${tick} on career rail`}
                    onClick={() => scrollToTick(tickIndex)}
                  >
                    <span className="experience-rail__tick-dot" aria-hidden="true" />
                    <span className="experience-rail__tick-label">{tick}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- section */

export function ExperienceSection() {
  const desktop = useDesktopWidth();
  const still = usePrefersReducedMotion();
  const requiredHeightRef = useRef(MIN_PIN_HEIGHT);
  const [fitsHeight, setFitsHeight] = useState(
    () => typeof window === "undefined" || window.innerHeight >= MIN_PIN_HEIGHT,
  );

  useEffect(() => {
    const syncHeight = () => {
      setFitsHeight(window.innerHeight >= requiredHeightRef.current);
    };
    syncHeight();
    window.addEventListener("resize", syncHeight);
    return () => window.removeEventListener("resize", syncHeight);
  }, []);

  const handleHeightInsufficient = useCallback((neededHeight: number) => {
    requiredHeightRef.current = Math.max(requiredHeightRef.current, neededHeight);
    setFitsHeight(false);
  }, []);

  const usePinned = desktop && !still && fitsHeight;

  return (
    <section
      className="experience-section"
      aria-labelledby="experience-heading"
    >
      <header className="page-container experience-header">
        <div className="experience-marker">
          <span className="experience-marker__index">04</span>
          <span className="experience-marker__rule" />
          <span className="experience-label">Experience</span>
        </div>

        <motion.h2
          id="experience-heading"
          className="experience-headline xmas-heading"
          {...rise(0.06, still, 22)}
        >
          <SectionSnowDecoration />
          {HEADLINE_LINES.map((line, i) => (
            <span key={line} className="experience-headline__line">
              {i === 1 ? (
                <span className="experience-headline__accent">{line}</span>
              ) : (
                line
              )}
            </span>
          ))}
        </h2>
      </header>

      {usePinned ? (
        <PinnedCareerRail onHeightInsufficient={handleHeightInsufficient} />
      ) : (
        <div className="page-container experience-list-wrap">
          <ol className="experience-list">
            {careerStages.map((stage, index) => (
              <CareerListItem
                key={stage.id}
                stage={stage}
                index={index}
                total={careerStages.length}
                still={still}
              />
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
