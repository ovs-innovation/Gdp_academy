import React, { useEffect, useRef, useState, useMemo } from "react";
import "../../styles/services.css";

export interface ProcessStep {
  num: string;
  title: string;
  description: string;
  image: string;
}

interface ServiceProcessTimelineProps {
  steps: ProcessStep[];
  title?: string;
  subtitle?: string;
  badge?: string;
  accentColor?: string;
  accentRgb?: string;
}

const STEP_ICONS: Record<number, React.ReactNode> = {
  0: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
    </svg>
  ),
  1: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  ),
  2: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
    </svg>
  ),
  3: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  4: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  ),
  5: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
};

const ServiceProcessTimeline: React.FC<ServiceProcessTimelineProps> = ({
  steps,
  title = "Our Process",
  subtitle = "A step-by-step journey tailored to your goals.",
  badge = "HOW IT WORKS",
  accentColor = "#FF6A00",
  accentRgb = "255, 106, 0",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillLineRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Active step index: 0, 1, 2... or -1 before reaching section
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const activeIndexRef = useRef<number>(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Check prefers-reduced-motion once
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Update activeIndex ref whenever state changes
  useEffect(() => {
    activeIndexRef.current = activeStepIndex;
  }, [activeStepIndex]);

  // High performance scroll listener with requestAnimationFrame
  useEffect(() => {
    if (reducedMotion || !steps || steps.length === 0) return;

    let ticking = false;

    const updateTimeline = () => {
      const container = containerRef.current;
      const track = trackRef.current;
      const fillLine = fillLineRef.current;
      if (!container || !track || !fillLine) return;

      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      // Trigger line sits between 40% and 50% down the viewport for natural scroll feel
      const triggerY = viewportHeight * 0.48;

      const nodes = nodeRefs.current.filter(Boolean) as HTMLDivElement[];
      const rows = rowRefs.current.filter(Boolean) as HTMLDivElement[];
      if (nodes.length === 0 || rows.length === 0) return;

      const trackRect = track.getBoundingClientRect();
      const firstNodeRect = nodes[0].getBoundingClientRect();
      const lastNodeRect = nodes[nodes.length - 1].getBoundingClientRect();

      // Start of track line at center of first node
      const trackStartY = firstNodeRect.top + firstNodeRect.height / 2;
      // End of track line at center of last node
      const trackEndY = lastNodeRect.top + lastNodeRect.height / 2;
      const totalTrackDistance = trackEndY - trackStartY;

      // Calculate where the trigger point is relative to the timeline start
      let progress = 0;
      if (triggerY <= trackStartY) {
        progress = 0;
      } else if (triggerY >= trackEndY) {
        progress = 1;
      } else if (totalTrackDistance > 0) {
        progress = (triggerY - trackStartY) / totalTrackDistance;
      }

      // Smoothly update fill line height directly via DOM (0 react re-renders!)
      const trackStartOffsetFromTrackTop = trackStartY - trackRect.top;
      const targetHeightPx = Math.max(0, progress * totalTrackDistance);
      fillLine.style.top = `${trackStartOffsetFromTrackTop}px`;
      fillLine.style.height = `${targetHeightPx}px`;

      // Determine active card index: whichever card is closest to or just crossed the trigger line
      let calculatedIndex = 0;
      for (let i = 0; i < rows.length; i++) {
        const rowRect = rows[i].getBoundingClientRect();
        const rowMidY = rowRect.top + rowRect.height * 0.35;
        if (rowMidY <= triggerY) {
          calculatedIndex = i;
        } else {
          break;
        }
      }

      // If user has not reached the first card yet, keep 0 as subtle or active
      if (firstNodeRect.top > triggerY + 100) {
        calculatedIndex = 0;
      }

      // Only update state if active step actually changed (supports reverse scroll seamlessly!)
      if (calculatedIndex !== activeIndexRef.current) {
        activeIndexRef.current = calculatedIndex;
        setActiveStepIndex(calculatedIndex);
      }
    };

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateTimeline();
          ticking = false;
        });
        ticking = true;
      }
    };

    // Initial calculation on mount / load
    updateTimeline();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [reducedMotion, steps]);

  const cssVariables = useMemo(
    () =>
      ({
        "--svcd-accent": accentColor,
        "--svcd-accent-rgb": accentRgb,
      }) as React.CSSProperties,
    [accentColor, accentRgb]
  );

  return (
    <section
      className="svcd-process-section svcd-timeline-section section-padding"
      style={cssVariables}
      ref={containerRef}
      id="how-it-works-timeline"
    >
      <div className="container">
        {/* Section Header */}
        <div className="svcd-center-header">
          <span className="svcd-section-badge">{badge}</span>
          <h2 className="svcd-section-title">{title}</h2>
          <p className="svcd-section-desc">{subtitle}</p>
        </div>

        {/* Timeline Container */}
        <div className="svcd-timeline-wrapper">
          {/* Central Vertical Spine / Progress Track */}
          <div className="svcd-timeline-track" ref={trackRef}>
            <div className="svcd-timeline-track-bg" />
            <div className="svcd-timeline-track-fill" ref={fillLineRef}>
              <div className="svcd-timeline-track-glow-head" />
            </div>
          </div>

          {/* Process Rows */}
          <div className="svcd-timeline-rows">
            {steps.map((step, i) => {
              const isEven = i % 2 === 0;
              const isActive = reducedMotion || i === activeStepIndex;
              const isCompleted = !reducedMotion && i < activeStepIndex;

              let cardStatusClass = "svcd-step-upcoming";
              if (isActive) cardStatusClass = "svcd-step-active";
              else if (isCompleted) cardStatusClass = "svcd-step-completed";

              const icon = STEP_ICONS[i] || (
                <span className="svcd-node-num-text">{step.num}</span>
              );

              return (
                <div
                  key={step.num || i}
                  ref={(el) => (rowRefs.current[i] = el)}
                  className={`svcd-timeline-row ${isEven ? "svcd-row-even" : "svcd-row-odd"} ${cardStatusClass}`}
                >
                  {/* Central Timeline Node */}
                  <div
                    ref={(el) => (nodeRefs.current[i] = el)}
                    className={`svcd-timeline-node ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}
                    aria-label={`Step ${step.num}: ${step.title}`}
                  >
                    <div className="svcd-node-pulse-ring" />
                    <div className="svcd-node-inner">
                      {isCompleted ? (
                        <svg className="svcd-node-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        <span className="svcd-node-num">{step.num}</span>
                      )}
                    </div>
                  </div>

                  {/* Card Content Column (Text & Badge) */}
                  <div className="svcd-timeline-text-col">
                    <div className="svcd-timeline-card">
                      <div className="svcd-card-badge-row">
                        <div className="svcd-card-step-pill">
                          <span className="svcd-pill-icon">{icon}</span>
                          <span className="svcd-pill-text">STEP {step.num}</span>
                        </div>
                        {isActive && (
                          <span className="svcd-card-live-indicator">
                            <span className="svcd-live-dot" /> IN PROGRESS
                          </span>
                        )}
                        {isCompleted && (
                          <span className="svcd-card-done-indicator">
                            ✓ COMPLETED
                          </span>
                        )}
                      </div>

                      <h3 className="svcd-card-title">{step.title}</h3>
                      <p className="svcd-card-desc">{step.description}</p>

                      <div className="svcd-card-corner-glow" />
                    </div>
                  </div>

                  {/* Card Visual Column (Image & Glow) */}
                  <div className="svcd-timeline-visual-col">
                    <div className="svcd-timeline-visual-box">
                      <img
                        src={step.image}
                        alt={step.title}
                        className="svcd-timeline-img"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="svcd-visual-overlay" />
                      <div className="svcd-visual-accent-border" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServiceProcessTimeline;
