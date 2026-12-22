import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { WorkshopsPageContent } from '../../lib/workshopsPageCms';
import type { EnquiryIntent } from '../../lib/trialEnquiry';

const PILLAR_VISUALS = [
  {
    tag: 'Stage Choreography',
    metric: 'Beginner Friendly',
    summary: 'Learn a complete, camera-ready routine with clear, beat-by-beat guidance.',
    img: '/svc-hiphop.webp',
    fallbackImg: '/svc-hiphop.png',
    accent: 'rgba(64, 48, 168, 0.3)',
  },
  {
    tag: 'Guided Community',
    metric: '2,500+ Alumni',
    summary: 'Build confidence with structured technique and supportive mentors.',
    img: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=900&q=85',
    fallbackImg: '/dance.png',
    accent: 'rgba(162, 46, 22, 0.3)',
  },
  {
    tag: 'Hybrid Flexibility',
    metric: 'Zoom + Studio HD',
    summary: 'Train live from anywhere or join a studio session with clear demonstrations.',
    img: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=900&q=85',
    fallbackImg: '/svc-stage.png',
    accent: 'rgba(16, 86, 88, 0.3)',
  },
  {
    tag: 'Performance & Sangeet',
    metric: 'Audience Ready',
    summary: 'Prepare for wedding sangeet, college performances, and your next reel.',
    img: '/svc-wedding.jpg',
    fallbackImg: '/combo.png',
    accent: 'rgba(102, 34, 152, 0.3)',
  },
  {
    tag: 'All-Inclusive Pass',
    metric: 'Best Student Value',
    summary: 'Get choreography coaching, video replays, music edits, and certification.',
    img: '/svc-stage.webp',
    fallbackImg: '/svc-stage.png',
    accent: 'rgba(24, 62, 134, 0.3)',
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
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const cardsData = content.valueBlocks;

  const updateControls = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.querySelector<HTMLElement>('.wsh-arc-card');
    const gap = parseFloat(window.getComputedStyle(track).columnGap) || 24;
    const step = (firstCard?.getBoundingClientRect().width || track.clientWidth) + gap;
    setActiveCardIdx(Math.max(0, Math.round(track.scrollLeft / step)));
    setCanPrev(track.scrollLeft > 2);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateControls();
    track.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', updateControls);
    return () => {
      track.removeEventListener('scroll', updateControls);
      window.removeEventListener('resize', updateControls);
    };
  }, [cardsData.length, updateControls]);

  const slideCards = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.querySelector<HTMLElement>('.wsh-arc-card');
    const gap = parseFloat(window.getComputedStyle(track).columnGap) || 24;
    const step = (firstCard?.getBoundingClientRect().width || track.clientWidth) + gap;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (cardsData.length === 0) return null;

  return (
    <section className="wsh2-benefits wsh-arc-section" id="why-join">
      <div className="wsh-arc-shell">
        <div className="wsh-arc-ambient" aria-hidden="true">
          <span className="wsh-arc-ambient__orb wsh-arc-ambient__orb--a" />
          <span className="wsh-arc-ambient__orb wsh-arc-ambient__orb--b" />
        </div>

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
                'Explore what students learn, build, and take away from every Garima Dance Productions workshop.'}
            </p>
          </div>

          {cardsData.length > 1 && (
            <div className="wsh-arc-controls" aria-label="Workshop benefits slider controls">
              <span className="wsh-arc-controls__count" aria-live="polite">
                {String(Math.min(activeCardIdx + 1, cardsData.length)).padStart(2, '0')}
                <span> / {String(cardsData.length).padStart(2, '0')}</span>
              </span>
              <button
                type="button"
                className="wsh-arc-control"
                onClick={() => slideCards(-1)}
                disabled={!canPrev}
                aria-label="Previous workshop benefit"
              >
                ‹
              </button>
              <button
                type="button"
                className="wsh-arc-control"
                onClick={() => slideCards(1)}
                disabled={!canNext}
                aria-label="Next workshop benefit"
              >
                ›
              </button>
            </div>
          )}
        </div>

        <div className="container">
          <div
            ref={trackRef}
            className="wsh-arc-stage"
            role="region"
            aria-label="Workshop benefits"
            tabIndex={0}
          >
            {cardsData.map((block, index) => {
              const visual = PILLAR_VISUALS[index % PILLAR_VISUALS.length];
              const badgeText = block.badge?.trim() || visual.metric;
              const tagText = block.tag?.trim() || visual.tag;
              const cleanedHighlights = Array.isArray(block.highlights)
                ? block.highlights.map((highlight) => highlight.trim()).filter(Boolean)
                : [];
              const summaryText = block.description?.trim() || cleanedHighlights[0] || visual.summary;
              const imageUrl = block.image?.trim() || visual.img;
              const openCardEnquiry = () =>
                onOpenEnquiry(
                  featuredIntent || {
                    purpose: 'service',
                    topic: block.title,
                  },
                );

              return (
                <article
                  key={`${block.eyebrow}-${block.title}-${index}`}
                  className={`wsh-arc-card${activeCardIdx === index ? ' is-focused' : ''}`}
                  onClick={openCardEnquiry}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openCardEnquiry();
                    }
                  }}
                  aria-label={`${block.title} — ${badgeText}`}
                >
                  <div className="wsh-arc-card__bg">
                    <img
                      src={imageUrl}
                      alt={`${block.title} — ${tagText}`}
                      loading="lazy"
                      onError={(event) => {
                        if (event.currentTarget.dataset.fallback) return;
                        event.currentTarget.dataset.fallback = '1';
                        event.currentTarget.src = visual.fallbackImg;
                      }}
                    />
                    <div className="wsh-arc-card__tint" style={{ backgroundColor: visual.accent }} />
                    <div className="wsh-arc-card__scrim" />
                  </div>

                  <div className="wsh-arc-card__content">
                    <div className="wsh-arc-card__top">
                      <span className="wsh-arc-card__pill">{badgeText}</span>
                      <span className="wsh-arc-card__num">{String(index + 1).padStart(2, '0')}</span>
                    </div>

                    <div className="wsh-arc-card__bottom">
                      {block.eyebrow && <span className="wsh-arc-card__eye">{block.eyebrow}</span>}
                      <h3>{block.title}</h3>
                      {summaryText && <p className="wsh-arc-card__summary">{summaryText}</p>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorkshopScrollShowcase;
