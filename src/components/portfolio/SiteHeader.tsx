import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import "./SiteHeader.css";

const CV_HREF = "/hiren-keraliya-cv.pdf";
const ACTIVE_PILL_ID = "site-header-active-pill";
const RING_CIRCUMFERENCE = 100.53;

export type HeaderLink = {
  label: string;
  href: string;
};

export type SiteHeaderProps = {
  links: HeaderLink[];
  activeIndex: number;
  className?: string;
};

function ProgressRing({
  progressRef,
}: {
  progressRef: RefObject<SVGCircleElement | null>;
}) {
  return (
    <svg
      className="site-header__progress-ring"
      viewBox="0 0 40 40"
      aria-hidden="true"
    >
      <circle className="site-header__progress-track" cx="20" cy="20" r="16" />
      <circle
        ref={progressRef}
        className="site-header__progress-value"
        cx="20"
        cy="20"
        r="16"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={RING_CIRCUMFERENCE}
      />
    </svg>
  );
}

export function SiteHeader({
  links,
  activeIndex,
  className,
}: SiteHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches,
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const progressRef = useRef<SVGCircleElement>(null);
  const compactTriggerRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
  const restoreMobileFocusRef = useRef(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const suppressFocusRef = useRef(false);
  const desktopLinkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const expanded = !isScrolled || isHovered || isFocused || isPinned;
  const hasDarkHero = links.some((link) => link.href === "#top");
  const currentLabel = links[activeIndex]?.label ?? links[0]?.label ?? "Home";
  const homeHref =
    links.find((link) => link.label.toLowerCase() === "home")?.href ?? "#top";

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (progressRef.current) {
        progressRef.current.style.strokeDashoffset = String(
          RING_CIRCUMFERENCE * (1 - progress),
        );
      }

      const nextScrolled = window.scrollY > 48;
      setIsScrolled((current) =>
        current === nextScrolled ? current : nextScrolled,
      );
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const breakpoint = window.matchMedia("(max-width: 1023px)");
    const onBreakpointChange = (event: MediaQueryListEvent) => {
      const focusWasInNavigation = Boolean(
        document.activeElement?.closest(
          "#site-header-navigation, #site-header-mobile-menu",
        ),
      );
      setIsMobile(event.matches);
      setIsMobileMenuOpen(false);
      setIsHovered(false);
      setIsFocused(false);
      setIsPinned(false);

      if (event.matches && focusWasInNavigation) {
        compactTriggerRef.current?.focus();
      } else if (!event.matches && focusWasInNavigation) {
        desktopLinkRefs.current[activeIndex]?.focus();
      }
    };

    breakpoint.addEventListener("change", onBreakpointChange);
    return () => breakpoint.removeEventListener("change", onBreakpointChange);
  }, [activeIndex]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const { body, documentElement } = document;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    firstMenuLinkRef.current?.focus();

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (
      isMobile ||
      !isScrolled ||
      !isFocused ||
      !document.activeElement?.closest(".site-header__compact")
    ) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      if (document.activeElement === compactTriggerRef.current) {
        desktopLinkRefs.current[activeIndex]?.focus();
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeIndex, isFocused, isMobile, isScrolled]);

  const toggleIsland = () => {
    if (isMobile) {
      setIsMobileMenuOpen((open) => !open);
      return;
    }
    setIsPinned((pinned) => !pinned);
  };

  const closeMobileMenu = (restoreFocus = false) => {
    setIsMobileMenuOpen(false);
    setIsFocused(false);
    restoreMobileFocusRef.current = restoreFocus;
  };

  const handleIslandFocus = () => {
    if (suppressFocusRef.current) {
      suppressFocusRef.current = false;
      return;
    }
    if (!isMobile) setIsFocused(true);
  };

  const handleMobileMenuKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
  ) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMobileMenu(true);
      return;
    }
    if (event.key !== "Tab" || !mobileMenuRef.current) return;

    const focusable = Array.from(
      mobileMenuRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      ),
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <header
        className={[
          "site-header",
          isScrolled ? "is-scrolled" : "",
          expanded ? "is-expanded" : "",
          hasDarkHero ? "" : "site-header--light",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        onBlurCapture={(event) => {
          if (
            !(event.relatedTarget instanceof Node) ||
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            setIsFocused(false);
          }
        }}
      >
        <div
          className="site-header__island"
          onPointerEnter={(event) => {
            const enteredTrigger =
              event.target instanceof Node &&
              compactTriggerRef.current?.contains(event.target);
            if (!isMobile && !enteredTrigger) {
              setIsHovered(true);
            }
          }}
          onPointerLeave={() => !isMobile && setIsHovered(false)}
        >
          <span className="site-header__surface" aria-hidden="true" />

          <div className="site-header__compact">
            <a
              href={homeHref}
              aria-label="Hiren Keraliya — home"
              className="site-header__brand"
              onFocus={handleIslandFocus}
            >
              HK.
            </a>
            <button
              ref={compactTriggerRef}
              type="button"
              className="site-header__compact-trigger"
              onClick={toggleIsland}
              onFocus={handleIslandFocus}
              aria-label={
                isMobile
                  ? isMobileMenuOpen
                    ? "Close navigation"
                    : "Open navigation"
                  : expanded
                    ? "Collapse navigation"
                    : "Expand navigation"
              }
              aria-expanded={isMobile ? isMobileMenuOpen : expanded}
              aria-controls={
                isMobile
                  ? "site-header-mobile-menu"
                  : "site-header-navigation"
              }
            >
              <span className="site-header__current-label">{currentLabel}</span>
              <ProgressRing progressRef={progressRef} />
              {isMobile ? (
                isMobileMenuOpen ? (
                  <X aria-hidden="true" />
                ) : (
                  <Menu aria-hidden="true" />
                )
              ) : (
                <ChevronDown
                  aria-hidden="true"
                  className={expanded ? "is-rotated" : ""}
                />
              )}
            </button>
          </div>

          <div
            id="site-header-navigation"
            className="site-header__expanded"
            aria-hidden={isMobile || !expanded}
          >
            <a
              href={homeHref}
              aria-label="Hiren Keraliya — home"
              className="site-header__brand site-header__brand--expanded"
              onFocus={handleIslandFocus}
            >
              HK.
            </a>

            <nav className="site-header__desktop-nav" aria-label="Primary">
              <ul>
                {links.map((link, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <li key={`${link.href}-${link.label}`}>
                      <a
                        ref={(node) => {
                          desktopLinkRefs.current[index] = node;
                        }}
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        data-active={isActive}
                        className="site-header__nav-link"
                        onFocus={handleIslandFocus}
                      >
                        {isActive && (
                          <motion.span
                            aria-hidden="true"
                            className="site-header__active-pill"
                            layoutId={reduced ? undefined : ACTIVE_PILL_ID}
                            transition={
                              reduced
                                ? { duration: 0 }
                                : {
                                    layout: {
                                      type: "spring",
                                      stiffness: 520,
                                      damping: 42,
                                    },
                                    opacity: { duration: 0.16 },
                                  }
                            }
                          />
                        )}
                        <span className="site-header__nav-label">
                          {link.label}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="site-header__expanded-actions">
              <a
                className="site-header__cv"
                href={CV_HREF}
                download
                onFocus={handleIslandFocus}
              >
                Download CV
              </a>
              {isScrolled && (
                <button
                  type="button"
                  className="site-header__collapse-button"
                  aria-label="Collapse navigation"
                  onFocus={handleIslandFocus}
                  onClick={() => {
                    setIsPinned(false);
                    setIsHovered(false);
                    setIsFocused(false);
                    suppressFocusRef.current = true;
                    window.requestAnimationFrame(() =>
                      compactTriggerRef.current?.focus(),
                    );
                  }}
                >
                  <X aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        <AnimatePresence
          onExitComplete={() => {
            if (restoreMobileFocusRef.current) {
              restoreMobileFocusRef.current = false;
              compactTriggerRef.current?.focus();
            }
          }}
        >
          {isMobileMenuOpen && (
            <motion.div
              ref={mobileMenuRef}
              id="site-header-mobile-menu"
              className="site-header__mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              onKeyDown={handleMobileMenuKeyDown}
            >
              <div className="site-header__mobile-top">
                <span>HK.</span>
                <button
                  type="button"
                  className="site-header__mobile-close"
                  aria-label="Close navigation"
                  onClick={() => closeMobileMenu(true)}
                >
                  <X aria-hidden="true" />
                </button>
              </div>
              <nav className="site-header__mobile-nav" aria-label="Mobile">
                {links.map((link, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <motion.a
                      key={`${link.href}-${link.label}`}
                      ref={index === 0 ? firstMenuLinkRef : undefined}
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      className="site-header__mobile-link"
                      initial={reduced ? false : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduced ? 0 : 0.32,
                        delay: reduced ? 0 : 0.07 + index * 0.075,
                      }}
                      onClick={() => closeMobileMenu()}
                    >
                      <span className="site-header__mobile-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="site-header__mobile-label">
                        {link.label}
                      </span>
                      {isActive && (
                        <span
                          className="site-header__mobile-active-pill"
                          aria-hidden="true"
                        />
                      )}
                    </motion.a>
                  );
                })}
                <a
                  className="site-header__mobile-cv"
                  href={CV_HREF}
                  download
                  onClick={() => closeMobileMenu()}
                >
                  Download CV
                </a>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}

export default SiteHeader;
