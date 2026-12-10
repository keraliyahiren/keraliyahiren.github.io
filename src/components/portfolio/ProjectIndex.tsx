import { coverSrc } from "@/lib/project-media";
import {
  imageForProject,
  type PortfolioProject,
} from "@/lib/sample-projects";
import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import "./project-index.css";

const PIXELS_PER_SECOND = 40;
const pad = (value: number) => String(value).padStart(2, "0");

type ProjectCardProps = {
  project: PortfolioProject;
  index: number;
  clone?: boolean;
  onOpen: (project: PortfolioProject, trigger: HTMLButtonElement) => void;
};

function ProjectCard({ project, index, clone = false, onOpen }: ProjectCardProps) {
  const number = pad(index + 1);
  const titleId = `project-${number}-title${clone ? "-copy" : ""}`;

  return (
    <article
      id={clone ? undefined : `project-${number}`}
      className="pj-card"
      aria-labelledby={clone ? undefined : titleId}
      aria-hidden={clone || undefined}
      data-project-clone={clone ? "true" : undefined}
    >
      <div className="pj-card__image-wrap" aria-hidden="true">
        <img
          src={coverSrc(imageForProject(project))}
          alt=""
          className="pj-card__image"
          loading="lazy"
          draggable={false}
        />
      </div>

      <div className="pj-card__content">
        <div className="pj-card__top">
          <span className="pj-card__number">{number}</span>
          <div className="pj-card__top-actions">
            <span className="pj-card__category">
              {project.category ?? "Project"}
            </span>
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pj-card__repository"
                aria-label={`View GitHub repository for ${project.title} (opens in a new tab)`}
                tabIndex={clone ? -1 : undefined}
                onPointerDown={(event) => {
                  if (clone) event.preventDefault();
                }}
              >
                <ArrowUpRight aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div className="pj-card__bottom">
          <div className="pj-card__copy">
            <h3 id={titleId} className="pj-card__title">
              {project.title}
            </h3>
            <p className="pj-card__description">{project.summary}</p>
            {project.tags.length > 0 && (
              <ul className="pj-card__tags" aria-label="Technologies">
                {project.tags.slice(0, 3).map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            className="pj-card__explore"
            onClick={(event) => {
              const originalTrigger = clone
                ? document
                  .getElementById(`project-${number}`)
                  ?.querySelector<HTMLButtonElement>(".pj-card__explore")
                : null;
              onOpen(project, originalTrigger ?? event.currentTarget);
            }}
            aria-label={`Explore project: ${project.title}`}
            tabIndex={clone ? -1 : undefined}
            onPointerDown={(event) => {
              if (clone) event.preventDefault();
            }}
          >
            Explore Project
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProjectIndex({
  projects,
  onOpen,
  header,
  dialogOpen,
}: {
  projects: PortfolioProject[];
  onOpen: (project: PortfolioProject, trigger: HTMLButtonElement) => void;
  header: ReactNode;
  dialogOpen: boolean;
}) {
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);
  const cycleWidthRef = useRef(0);
  const offsetRef = useRef(0);
  const pointerGestureRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    horizontal: boolean;
    moved: boolean;
  } | null>(null);
  const pointerCleanupRef = useRef<(() => void) | null>(null);
  const suppressClickRef = useRef(false);

  const applyOffset = useCallback((value: number) => {
    const cycleWidth = cycleWidthRef.current;
    if (cycleWidth <= 0) return;

    const offset = ((value % cycleWidth) + cycleWidth) % cycleWidth;
    offsetRef.current = offset;
    if (trackRef.current) {
      trackRef.current.style.transform =
        `translate3d(${-offset.toFixed(3)}px, 0, 0)`;
    }
  }, []);

  const revealFocusedCard = useCallback((card: HTMLElement) => {
    const viewport = viewportRef.current;
    const cycleWidth = cycleWidthRef.current;
    if (!viewport || cycleWidth <= 0) return;

    const viewportRect = viewport.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const sideInset = Math.min(24, Math.max(0, (viewportRect.width - cardRect.width) / 2));
    const leftEdge = viewportRect.left + sideInset;
    const rightEdge = viewportRect.right - sideInset;

    if (cardRect.left < leftEdge) {
      applyOffset(offsetRef.current + cardRect.left - leftEdge);
    } else if (cardRect.right > rightEdge) {
      applyOffset(offsetRef.current + cardRect.right - rightEdge);
    }
  }, [applyOffset]);

  useEffect(() => {
    const preference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const updatePreference = () => setReducedMotion(preference.matches);

    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const updateVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", updateVisibility);
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;
    const track = trackRef.current;
    if (!viewport || !group || !track) return;

    const measure = () => {
      const width = group.getBoundingClientRect().width;
      if (width <= 0) return;
      cycleWidthRef.current = width;
      applyOffset(offsetRef.current);
    };

    measure();
    window.addEventListener("resize", measure);

    if (typeof ResizeObserver === "undefined") {
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(group);
    observer.observe(viewport);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [applyOffset, projects.length]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  const shouldMove =
    !manuallyPaused &&
    !hovered &&
    !focusWithin &&
    !dragging &&
    !dialogOpen &&
    inView &&
    tabVisible &&
    !reducedMotion;

  useEffect(() => {
    const track = trackRef.current;
    if (!shouldMove || !track) return;

    let frame = 0;
    let previousTime = 0;
    const tick = (time: number) => {
      if (previousTime > 0) {
        const elapsed = Math.min((time - previousTime) / 1000, 0.1);
        applyOffset(
          offsetRef.current + PIXELS_PER_SECOND * elapsed,
        );
      }
      previousTime = time;
      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [applyOffset, shouldMove]);

  useEffect(
    () => () => {
      pointerCleanupRef.current?.();
    },
    [],
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || pointerGestureRef.current) return;

    const gesture = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      horizontal: false,
      moved: false,
    };
    pointerGestureRef.current = gesture;
    setDragging(true);

    const move = (pointerEvent: PointerEvent) => {
      if (pointerEvent.pointerId !== gesture.pointerId) return;

      const deltaX = pointerEvent.clientX - gesture.lastX;
      const totalX = pointerEvent.clientX - gesture.startX;
      const totalY = pointerEvent.clientY - gesture.startY;
      if (
        !gesture.horizontal &&
        Math.hypot(totalX, totalY) > 6 &&
        Math.abs(totalX) > Math.abs(totalY)
      ) {
        gesture.horizontal = true;
        gesture.moved = true;
      }

      if (gesture.horizontal) {
        applyOffset(offsetRef.current - deltaX);
        if (pointerEvent.cancelable) pointerEvent.preventDefault();
      }
      gesture.lastX = pointerEvent.clientX;
    };

    const finish = (pointerEvent: PointerEvent) => {
      if (pointerEvent.pointerId !== gesture.pointerId) return;
      pointerCleanupRef.current?.();
      pointerGestureRef.current = null;
      setDragging(false);

      if (gesture.moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      pointerCleanupRef.current = null;
    };

    pointerCleanupRef.current = cleanup;
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };

  const handleFocusCapture = (event: ReactFocusEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const card = target.closest<HTMLElement>(".pj-card");
    if (!card || card.dataset.projectClone === "true") return;

    setFocusWithin(true);
    window.requestAnimationFrame(() => revealFocusedCard(card));
  };

  const handleBlurCapture = (event: ReactFocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget;
    if (
      !(nextTarget instanceof Node) ||
      !event.currentTarget.contains(nextTarget)
    ) {
      setFocusWithin(false);
    }
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  };

  return (
    <div className="pj-track">
      <div className="pj-stage">
        <div className="pj-stage__header">
          <div className="pj-stage__title">{header}</div>
          {/* <button
            type="button"
            className="pj-marquee__toggle"
            onClick={() => setManuallyPaused((paused) => !paused)}
            aria-label={
              reducedMotion
                ? "Automatic movement disabled by reduced-motion preference"
                : `${manuallyPaused ? "Play" : "Pause"} project marquee`
            }
            aria-pressed={manuallyPaused || reducedMotion}
            disabled={reducedMotion}
          >
            {manuallyPaused || reducedMotion
              ? <Play aria-hidden="true" />
              : <Pause aria-hidden="true" />}
            <span>
              {reducedMotion ? "Paused" : manuallyPaused ? "Play" : "Pause"}
            </span>
          </button> */}
        </div>

        <div className="pj-marquee">
          <div
            ref={viewportRef}
            className="pj-marquee__viewport"
            role="region"
            aria-label="Projects marquee"
            onPointerDown={handlePointerDown}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setHovered(true);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setHovered(false);
            }}
            onFocusCapture={handleFocusCapture}
            onBlurCapture={handleBlurCapture}
            onClickCapture={handleClickCapture}
          >
            <div ref={trackRef} className="pj-marquee__track">
              <div ref={groupRef} className="pj-marquee__group">
                {projects.map((project, index) => (
                  <ProjectCard
                    key={`original-${project.id}`}
                    project={project}
                    index={index}
                    onOpen={onOpen}
                  />
                ))}
              </div>
              <div className="pj-marquee__group" aria-hidden="true">
                {projects.map((project, index) => (
                  <ProjectCard
                    key={`clone-${project.id}`}
                    project={project}
                    index={index}
                    clone
                    onOpen={onOpen}
                  />
                ))}
              </div>
            </div>
            <span
              className="pj-marquee__fade pj-marquee__fade--left"
              aria-hidden="true"
            />
            <span
              className="pj-marquee__fade pj-marquee__fade--right"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
