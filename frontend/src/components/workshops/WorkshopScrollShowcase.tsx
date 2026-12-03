import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { WorkshopsPageContent } from '../../lib/workshopsPageCms';
import type { EnquiryIntent } from '../../lib/trialEnquiry';

gsap.registerPlugin(ScrollTrigger);

type PillarVisual = {
  tag: string;
  metric: string;
  summary: string;
  highlights: string[];
  img: string;
  fallbackImg: string;
  accentBg: string;
};

const PILLAR_VISUALS: PillarVisual[] = [
  {
    tag: 'Stage Choreography',
    metric: 'Beginner Friendly',
    summary:
      'Go from basic warm-up grooves to a complete, camera-ready routine with beat-by-beat breakdowns anyone can follow.',
    highlights: [
      'Body isolation, groove & clean footwork transitions',
      'Live mentor feedback + full HD lifetime replay',
      'Structured choreography counts & audio track pack',
    ],
    img: '/svc-hiphop.webp',
    fallbackImg: '/svc-hiphop.png',
    accentBg: 'linear-gradient(155deg, rgba(64, 48, 168, 0.88) 0%, rgba(18, 14, 46, 0.96) 100%)',
  },
  {
    tag: 'Guided Community',
    metric: '2,500+ Alumni',
    summary:
      'Students join GDP because every batch blends structured technique with warm encouragement — zero judgment on day one.',
    highlights: [
      'Overcome rhythm hesitation in small guided cohorts',
      'Direct WhatsApp feedback from GDP mentors',
      'Supportive community across India & abroad',
    ],
    img: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=900&q=85',
    fallbackImg: '/dance.png',
    accentBg: 'linear-gradient(155deg, rgba(162, 46, 22, 0.86) 0%, rgba(34, 12, 16, 0.96) 100%)',
  },
  {
    tag: 'Hybrid Flexibility',
    metric: 'Zoom + Studio HD',
    summary:
      'Train live over interactive two-way Zoom from anywhere in the world or step onto the studio floor with dual-angle clarity.',
    highlights: [
      'Slow-tempo (0.75x) breakdown before full speed',
      'Front & back mirror demos for effortless clarity',
      'Rewatch every module anytime on any device',
    ],
    img: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=900&q=85',
    fallbackImg: '/svc-stage.png',
    accentBg: 'linear-gradient(155deg, rgba(16, 86, 88, 0.86) 0%, rgba(10, 26, 36, 0.96) 100%)',
  },
  {
    tag: 'Performance & Sangeet',
    metric: 'Audience Ready',
    summary:
      'Built for wedding sangeet stars, college performers, and reel creators — walk in shy, step onto stage fearless.',
    highlights: [
      'High-impact crowd hooks & memorable finale poses',
      'Personal mentor review on your practice video',
      'Live showcase & stage performance opportunities',
    ],
    img: '/svc-wedding.jpg',
    fallbackImg: '/combo.png',
    accentBg: 'linear-gradient(155deg, rgba(102, 34, 152, 0.88) 0%, rgba(22, 10, 44, 0.96) 100%)',
  },
  {
    tag: 'All-Inclusive Pass',
    metric: 'Best Student Value',
    summary:
      'One accessible workshop pass unlocks live choreography coaching, permanent video replays, music edits, and official certification.',
    highlights: [
      'Verified Certificate of Completion signed by GDP',
      'Lifetime recorded library + edited audio mix',
      'WhatsApp doubt clearing & routine notes',
    ],
    img: '/svc-stage.webp',
    fallbackImg: '/svc-stage.png',
    accentBg: 'linear-gradient(155deg, rgba(24, 62, 134, 0.88) 0%, rgba(10, 14, 34, 0.96) 100%)',
  },
];

type Props = {
  content: WorkshopsPageContent;
  featuredIntent: EnquiryIntent | null;
  onOpenEnquiry: (intent: EnquiryIntent) => void;
};

const WorkshopScrollShowcase: React.FC<Props> = ({
  content,
  featuredIntent,
  onOpenEnquiry,
}) => {
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  const cardsData = content.valueBlocks.length ? content.valueBlocks : [];

  useLayoutEffect(() => {
    const wrapper = pinWrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track || cardsData.length === 0) return;

    let refreshTimer = 0;
    const scheduleRefresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 90);
    };

    const imgs = Array.from(wrapper.querySelectorAll<HTMLImageElement>('img'));
    const unbindImgs: Array<() => void> = [];
    imgs.forEach((img) => {
      if (!img.complete) {
        const done = () => scheduleRefresh();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        unbindImgs.push(() => {
          img.removeEventListener('load', done);
          img.removeEventListener('error', done);
        });
      }
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleRefresh).catch(() => { });
    }

    const ctx = gsap.context(() => {
      const cardEls = gsap.utils.toArray<HTMLElement>('.wsh-arc-card', track);
      if (cardEls.length === 0) return;

      const setters = cardEls.map((el) => ({
        x: gsap.quickSetter(el, 'x', 'px'),
        y: gsap.quickSetter(el, 'y', 'px'),
        rot: gsap.quickSetter(el, 'rotation', 'deg'),
        scale: gsap.quickSetter(el, 'scale'),
        opacity: gsap.quickSetter(el, 'opacity'),
        el,
      }));

      const applyArcPositions = (
        progress: number,
        slotSpacing: number,
        arcDrop: number,
        tiltAngle: number,
      ) => {
        const maxIndex = Math.max(0, setters.length - 1);
        const activePos = progress * maxIndex;

        for (let i = 0; i < setters.length; i++) {
          const u = i - activePos;
          const absU = Math.abs(u);
          const x = u * slotSpacing;
          const y = u * u * arcDrop;
          const rot = Math.max(-18, Math.min(18, u * tiltAngle));
          const scale = Math.max(0.84, 1 - absU * 0.055);
          const opacity = absU <= 1.5 ? 1 : Math.max(0, 1 - (absU - 1.5) * 1.15);

          setters[i].x(x);
          setters[i].y(y);
          setters[i].rot(rot);
          setters[i].scale(scale);
          setters[i].opacity(opacity);
          setters[i].el.style.zIndex = String(20 - Math.round(absU * 4));
        }

        if (progressFillRef.current) {
          progressFillRef.current.style.transform = `scaleX(${Math.max(0.04, progress)})`;
        }

        const rounded = Math.min(maxIndex, Math.max(0, Math.round(activePos)));
        setActiveCardIdx((prev) => (prev === rounded ? prev : rounded));
      };

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(cardEls, { clearProps: 'transform,opacity,zIndex' });
      });

      const setupConveyor = (endDistance: string, arcDrop: number, tiltAngle: number, gapPx: number) => {
        gsap.set(cardEls, { xPercent: -50, yPercent: -50, force3D: true });

        const getMetrics = () => {
          const cardWidth = cardEls[0]?.offsetWidth || 360;
          return {
            slotSpacing: cardWidth + gapPx,
            arcDrop,
            tiltAngle,
          };
        };

        let metrics = getMetrics();
        const scrubProxy = { p: 0 };

        applyArcPositions(0, metrics.slotSpacing, metrics.arcDrop, metrics.tiltAngle);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: 'top top',
            end: endDistance,
            pin: true,
            pinSpacing: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              metrics = getMetrics();
              applyArcPositions(self.progress, metrics.slotSpacing, metrics.arcDrop, metrics.tiltAngle);
            },
          },
        });

        tl.to(scrubProxy, {
          p: 1,
          duration: 1,
          ease: 'none',
          onUpdate: () => {
            applyArcPositions(scrubProxy.p, metrics.slotSpacing, metrics.arcDrop, metrics.tiltAngle);
          },
        });
      };

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        setupConveyor('+=270%', 44, 9.2, 34);
      });

      mm.add('(min-width: 640px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        setupConveyor('+=220%', 34, 8.2, 24);
      });

      mm.add('(max-width: 639px) and (prefers-reduced-motion: no-preference)', () => {
        setupConveyor('+=175%', 22, 6.5, 16);
      });
    }, pinWrapperRef);

    return () => {
      window.clearTimeout(refreshTimer);
      unbindImgs.forEach((off) => off());
      ctx.revert();
    };
  }, [cardsData.length]);

  if (cardsData.length === 0) return null;

  return (
    <section className="wsh2-benefits wsh-arc-section" id="why-join">
      {/* Pinned Viewport Stage: Header + Curved Scroll Conveyor */}
      <div ref={pinWrapperRef} className="wsh-arc-pin">
        <div className="wsh-arc-ambient" aria-hidden="true">
          <span className="wsh-arc-ambient__orb wsh-arc-ambient__orb--a" />
          <span className="wsh-arc-ambient__orb wsh-arc-ambient__orb--b" />
        </div>

        {/* Section Header Bar */}
        <div className="container wsh-arc-head">
          <div className="wsh-arc-head__copy">
            <div className="wsh2-eyebrow">
              <span className="wsh2-eyebrow__line" aria-hidden="true" />
              <span>WHY THIS EXPERIENCE</span>
            </div>
            <h2 className="wsh2-section-heading">
              {content.valuesSectionTitle}{' '}
              <span className="gradient-text">{content.valuesSectionHighlight}</span>
            </h2>
            <p className="wsh-arc-head__sub">
              {content.valuesSectionSubtitle ||
                'Scroll to glide through what students learn, build, and walk away with inside every Garima Dance Productions workshop.'}
            </p>
          </div>
        </div>

        {/* Arched Conveyor Cards Track */}
        <div ref={trackRef} className="wsh-arc-stage">
          {cardsData.map((block, i) => {
            const visual = PILLAR_VISUALS[i % PILLAR_VISUALS.length];
            const isActive = activeCardIdx === i;
            const badgeText = block.badge?.trim() || visual.metric;
            const tagText = block.tag?.trim() || visual.tag;
            const summaryText = block.description?.trim() || visual.summary;
            const cleanedHighlights = Array.isArray(block.highlights)
              ? block.highlights.map((h) => h.trim()).filter(Boolean)
              : [];
            const highlightItems =
              cleanedHighlights.length > 0 ? cleanedHighlights : visual.highlights;
            const cardImg = block.image?.trim() || visual.img;

            return (
              <article
                key={`${block.eyebrow}-${block.title}-${i}`}
                className={`wsh-arc-card${isActive ? ' is-focused' : ''}`}
              >
                <div className="wsh-arc-card__bg" style={{ background: visual.accentBg }}>
                  <img
                    src={cardImg}
                    alt={`${block.title} — ${tagText}`}
                    loading="eager"
                    decoding="async"
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallback) return;
                      e.currentTarget.dataset.fallback = '1';
                      e.currentTarget.src = visual.fallbackImg;
                    }}
                  />
                  <div className="wsh-arc-card__tint" style={{ background: visual.accentBg }} />
                  <div className="wsh-arc-card__scrim" />
                </div>

                <div className="wsh-arc-card__content">
                  <div className="wsh-arc-card__top">
                    <span className="wsh-arc-card__num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="wsh-arc-card__pill">{badgeText}</span>
                  </div>

                  <div className="wsh-arc-card__bottom">
                    <span className="wsh-arc-card__eye">{block.eyebrow}</span>
                    <h3>{block.title}</h3>
                    <p className="wsh-arc-card__summary">{summaryText}</p>

                    <ul className="wsh-arc-card__list">
                      {highlightItems.map((point) => (
                        <li key={point}>
                          <i aria-hidden="true">&#10003;</i>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="wsh-arc-card__foot">
                      <span className="wsh-arc-card__tag">{tagText}</span>
                      <button
                        type="button"
                        className="wsh-arc-card__link"
                        onClick={() =>
                          onOpenEnquiry(
                            featuredIntent || {
                              purpose: 'service',
                              topic: block.title,
                            },
                          )
                        }
                      >
                        Book Pass {content.featuredPrice} &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Scrub Bar */}
        <div className="wsh-arc-progress" aria-hidden="true">
          <span className="wsh-arc-progress__label">Scroll to explore benefits</span>
          <div className="wsh-arc-progress__bar">
            <div ref={progressFillRef} className="wsh-arc-progress__fill" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorkshopScrollShowcase;
