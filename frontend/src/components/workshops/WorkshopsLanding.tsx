import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useEnquiryPopup } from '../../contexts/EnquiryPopupContext';
import { intentFromContactUrl } from '../../lib/trialEnquiry';
import type { WorkshopsPageContent } from '../../lib/workshopsPageCms';

type Props = {
  content: WorkshopsPageContent;
  children?: React.ReactNode;
};

const VALUE_ICONS = [
  (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  ),
  (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  ),
  (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
    </svg>
  ),
];

const AnimatedStatValue: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const parsed = useMemo(() => {
    const match = value.trim().match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return null;
    return {
      prefix: match[1] || '',
      target: parseFloat(match[2]),
      decimals: match[2].includes('.') ? match[2].split('.')[1].length : 0,
      suffix: match[3] || '',
    };
  }, [value]);

  const [display, setDisplay] = useState(value);
  const startedRef = useRef(false);

  useEffect(() => {
    setDisplay(value);
    startedRef.current = false;
  }, [value]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !parsed) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || startedRef.current) return;
        startedRef.current = true;
        observer.disconnect();

        const duration = 1100;
        const start = performance.now();

        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = parsed.target * eased;
          const formatted = parsed.decimals
            ? current.toFixed(parsed.decimals)
            : String(Math.round(current));
          setDisplay(`${parsed.prefix}${formatted}${parsed.suffix}`);
          if (t < 1) {
            rafId = window.requestAnimationFrame(step);
          } else {
            setDisplay(value);
          }
        };

        rafId = window.requestAnimationFrame(step);
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [parsed, value]);

  return (
    <span ref={ref} className="wsh2-legacy-num gradient-text">
      {display}
    </span>
  );
};

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

const WorkshopsLanding: React.FC<Props> = ({ content, children }) => {
  const { openEnquiry } = useEnquiryPopup();
  const featuredIntent = intentFromContactUrl(content.ctaLink, content.featuredTitle);
  const [activeValueIdx, setActiveValueIdx] = useState(0);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [reviewPaused, setReviewPaused] = useState(false);
  const [showStickyMobile, setShowStickyMobile] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  const stars = useMemo(
    () =>
      '★'.repeat(
        Math.min(5, Math.max(1, Math.round(parseFloat(content.socialProofStars) || 5))),
      ),
    [content.socialProofStars],
  );

  // Only reveal sticky mobile bottom bar after scrolling past the hero CTA
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyMobile(!entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reviewPaused || content.testimonials.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      setActiveReviewIdx((i) => (i + 1) % content.testimonials.length);
    }, 5200);
    return () => clearInterval(id);
  }, [reviewPaused, content.testimonials.length]);

  useEffect(() => {
    if (activeValueIdx >= content.valueBlocks.length) setActiveValueIdx(0);
  }, [content.valueBlocks.length, activeValueIdx]);

  useEffect(() => {
    if (activeReviewIdx >= content.testimonials.length) setActiveReviewIdx(0);
  }, [content.testimonials.length, activeReviewIdx]);

  const tickerItems = useMemo(() => {
    const base = [
      ...content.featuredBadges,
      ...content.instituteTags,
      content.trustedByText,
      content.socialProofReviews,
    ].filter(Boolean);
    return base.length ? base : ['Live Choreography', 'Beginner Friendly', 'Global Zoom Batches'];
  }, [content.featuredBadges, content.instituteTags, content.trustedByText, content.socialProofReviews]);

  const activeValue = content.valueBlocks[activeValueIdx] || content.valueBlocks[0];
  const activeReview = content.testimonials[activeReviewIdx] || content.testimonials[0];

  const briefDescription = (() => {
    const text = content.featuredDescription.trim();
    if (text.length <= 140) return text;
    const firstSentence = text.match(/^[^.!?]+[.!?]/)?.[0];
    if (firstSentence && firstSentence.length >= 60 && firstSentence.length <= 155) {
      return firstSentence;
    }
    const cut = text.slice(0, 130).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '');
    return `${cut}…`;
  })();

  return (
    <div className="wsh2-root">
      {/* ── 1. EDITORIAL "DANCE STUDIO" LAYERED POSTER HERO ── */}
      <section className="wsh2-poster-hero" id="featured" ref={heroRef}>
        {/* Atmospheric Purple Spotlight Clouds */}
        <div className="wsh2-poster-hero__sky" aria-hidden="true">
          <div className="wsh2-poster-hero__cloud wsh2-poster-hero__cloud--1" />
          <div className="wsh2-poster-hero__cloud wsh2-poster-hero__cloud--2" />
          <div className="wsh2-poster-hero__cloud wsh2-poster-hero__cloud--3" />
          <div className="wsh2-poster-hero__bottom-fade" />
        </div>

        {/* Main Poster Stage Canvas: Huge Display Typography + Floating Charms + Centered Dancer Cutout */}
        <div className="wsh2-poster-stage">
          {/* Layer 1: Towering Condensed Display Letters Behind Subject */}
          <div className="wsh2-poster-stage__type" aria-hidden="true">
            <span className="wsh2-poster-word">DANCE</span>
            <span className="wsh2-poster-word">STUDIO</span>
          </div>

          {/* Layer 2: Floating Graphic Charms & Sketch Loops */}
          <div className="wsh2-poster-charms" aria-hidden="true">
            {/* Sparkle Star (Top Left) */}
            <svg className="wsh2-charm wsh2-charm--spark" viewBox="0 0 32 32" fill="currentColor">
              <path d="M16 0L19.8 12.2L32 16L19.8 19.8L16 32L12.2 19.8L0 16L12.2 12.2L16 0Z" />
            </svg>
            {/* Lightning Bolt (Upper Left) */}
            <svg className="wsh2-charm wsh2-charm--bolt-left" viewBox="0 0 24 32" fill="currentColor">
              <path d="M14 0L2 18H11L9 32L22 13H13L14 0Z" />
            </svg>
            {/* Crescent Moon (Lower Left) */}
            <svg className="wsh2-charm wsh2-charm--moon" viewBox="0 0 28 28" fill="currentColor">
              <path d="M21.5 18.6A11.5 11.5 0 0 1 11.4 3.5a11.5 11.5 0 1 0 13.1 15.1c-1 0-2 .1-3 0Z" />
            </svg>
            {/* Heart (Center Left) */}
            <svg className="wsh2-charm wsh2-charm--heart-mid" viewBox="0 0 24 22" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            {/* Lightning Bolt (Upper Right) */}
            <svg className="wsh2-charm wsh2-charm--bolt-right" viewBox="0 0 24 32" fill="currentColor">
              <path d="M14 0L2 18H11L9 32L22 13H13L14 0Z" />
            </svg>
            {/* Heart (Middle Right) */}
            <svg className="wsh2-charm wsh2-charm--heart-right" viewBox="0 0 24 22" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            {/* Delicate Wave Squiggle */}
            <svg className="wsh2-charm wsh2-charm--wave" viewBox="0 0 60 28" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M2 6C16 2 44 10 56 6C42 14 14 12 4 18C18 16 44 20 58 24" strokeLinecap="round" />
            </svg>
          </div>

          {/* Layer 3: Foreground Expressive Dancer Cutout */}
          <motion.div
            className="wsh2-poster-stage__dancer"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <img
              src="/workshop-dancer.png"
              alt="Garima Dance Productions Workshop Dancer"
              decoding="async"
              fetchPriority="high"
            />
          </motion.div>

          {/* Layer 4: Editorial Corner Copy Matching Reference Poster */}
          <div className="container wsh2-poster-corners">
            <motion.div
              className="wsh2-poster-corner wsh2-poster-corner--left"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.2 }}
            >
              <span className="wsh2-poster-corner__tag">{content.featuredLabel}</span>
              <h1 className="wsh2-poster-corner__title">{content.featuredTitle}</h1>
            </motion.div>

            <motion.div
              className="wsh2-poster-corner wsh2-poster-corner--right"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.25 }}
            >
              <p>{briefDescription}</p>
              <div className="wsh2-poster-corner__proof">
                <span className="wsh2-trust-stars" aria-hidden="true">{stars}</span>
                <span>{content.socialProofReviews}</span>
                <span>·</span>
                <span>{content.trustedByText}</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Lower Stage Deck: Glass Pass Action Dock + Included Perks */}

      </section>

      {/* Dual Kinetic Strip */}
      <div className="wsh2-ticker" aria-hidden="true">
        <div className="wsh2-ticker__track">
          {[...tickerItems, ...tickerItems, ...tickerItems].map((item, idx) => (
            <span key={`${item}-${idx}`} className="wsh2-ticker__item">
              <b>✦</b>
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* ── 2. UPCOMING LIVE SESSIONS (VIP EVENT PASSES) ── */}
      {children}

      {/* ── 3. INTERACTIVE SPOTLIGHT BENEFITS ("WHY JOIN GDP WORKSHOPS") ── */}
      {content.valueBlocks.length > 0 && (
        <section className="wsh2-benefits section-padding" id="why-join">
          <div className="container">
            <div className="wsh2-benefits__split">
              <div className="wsh2-benefits__left">
                <div className="wsh2-eyebrow">
                  <span className="wsh2-eyebrow__line" aria-hidden="true" />
                  <span>WHY THIS EXPERIENCE</span>
                </div>
                <h2 className="wsh2-section-heading">
                  {content.valuesSectionTitle}{' '}
                  <span className="gradient-text">{content.valuesSectionHighlight}</span>
                </h2>

                {activeValue && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeValueIdx}
                      className="wsh2-spotlight-box"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28 }}
                    >
                      <span className="wsh2-spotlight-box__watermark" aria-hidden="true">
                        {String(activeValueIdx + 1).padStart(2, '0')}
                      </span>
                      <div className="wsh2-spotlight-box__icon" aria-hidden="true">
                        {VALUE_ICONS[activeValueIdx % VALUE_ICONS.length]}
                      </div>
                      <span className="wsh2-spotlight-box__eye">{activeValue.eyebrow}</span>
                      <h3>{activeValue.title}</h3>
                      <p>
                        Built for fast progress — learn expressive choreography, clean rhythm, and
                        confident stage presence step-by-step with GDP mentors.
                      </p>
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>

              <div className="wsh2-benefits__list" role="tablist" aria-label="Workshop highlights">
                {content.valueBlocks.map((block, i) => {
                  const isActive = i === activeValueIdx;
                  return (
                    <button
                      key={`${block.eyebrow}-${block.title}-${i}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`wsh2-benefit-rail${isActive ? ' is-active' : ''}`}
                      onClick={() => setActiveValueIdx(i)}
                      onMouseEnter={() => setActiveValueIdx(i)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="wsh2BenefitActive"
                          className="wsh2-benefit-rail__active-bg"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="wsh2-benefit-rail__num">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div className="wsh2-benefit-rail__text">
                        <span>{block.eyebrow}</span>
                        <strong>{block.title}</strong>
                      </div>
                      <span className="wsh2-benefit-rail__arrow" aria-hidden="true">↗</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── 4. EDITORIAL SPOTLIGHT REVIEWS ── */}
      {content.testimonials.length > 0 && (
        <section
          className="wsh2-reviews section-padding"
          id="reviews"
          onMouseEnter={() => setReviewPaused(true)}
          onMouseLeave={() => setReviewPaused(false)}
        >
          <div className="container">
            <header className="wsh2-reviews__head">
              <div className="wsh2-eyebrow wsh2-eyebrow--center">
                <span className="wsh2-eyebrow__line" aria-hidden="true" />
                <span>{content.testimonialsSubheading}</span>
                <span className="wsh2-eyebrow__line" aria-hidden="true" />
              </div>
              <h2 className="wsh2-section-heading">{content.testimonialsHeading}</h2>
              <p className="wsh2-reviews__sub">{content.trustTitle}</p>
            </header>

            {activeReview && (
              <div className="wsh2-review-stage">
                <AnimatePresence mode="wait">
                  <motion.blockquote
                    key={activeReviewIdx}
                    className="wsh2-review-stage__quote"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className="wsh2-review-stage__stars" aria-hidden="true">{stars}</span>
                    <p>&ldquo;{activeReview.quote}&rdquo;</p>
                    <footer>
                      <span className="wsh2-review-avatar">{getInitials(activeReview.name)}</span>
                      <div>
                        <strong>{activeReview.name}</strong>
                        <span>{activeReview.role}</span>
                      </div>
                    </footer>
                  </motion.blockquote>
                </AnimatePresence>

                <div className="wsh2-review-tabs" role="tablist" aria-label="Select dancer review">
                  {content.testimonials.map((t, i) => {
                    const isCurrent = i === activeReviewIdx;
                    return (
                      <button
                        key={`${t.name}-${i}`}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        className={`wsh2-review-tab${isCurrent ? ' is-active' : ''}`}
                        onClick={() => setActiveReviewIdx(i)}
                      >
                        <span className="wsh2-review-avatar wsh2-review-avatar--sm">
                          {getInitials(t.name)}
                        </span>
                        <div className="wsh2-review-tab__meta">
                          <strong>{t.name}</strong>
                          <span>{t.role}</span>
                        </div>
                        {isCurrent && (
                          <motion.span
                            layoutId="wsh2ReviewBar"
                            className="wsh2-review-tab__bar"
                            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── 5. STUDIO LEGACY ARCHITECTURAL METRIC BAND ── */}
      <section className="wsh2-legacy section-padding" id="about-studio">
        <div className="container">
          <div className="wsh2-legacy__top">
            <motion.div
              className="wsh2-legacy__story"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="wsh2-eyebrow">
                <span className="wsh2-eyebrow__line" aria-hidden="true" />
                <span>{content.aboutLabel}</span>
              </div>
              <h2 className="wsh2-section-heading">{content.aboutTitle}</h2>
              <p className="wsh2-legacy__desc">{content.aboutText}</p>
            </motion.div>

            <motion.ul
              className="wsh2-legacy__tags"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {content.instituteTags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </motion.ul>
          </div>

          <div className="wsh2-legacy__band">
            {content.aboutStats.map((stat, i) => (
              <motion.div
                key={stat.label}
                className="wsh2-legacy__metric"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.45 }}
              >
                <AnimatedStatValue value={stat.value} />
                <span className="wsh2-legacy-label">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mobile Sticky Bottom CTA — only visible after scrolling past Hero */}
      {showStickyMobile && (
        <div className="wsh2-sticky-cta">
          <div className="container wsh2-sticky-cta__inner">
            <div className="wsh2-sticky-cta__price">
              <strong>{content.featuredPrice}</strong>
              {content.featuredOriginalPrice && <span>{content.featuredOriginalPrice}</span>}
            </div>
            {featuredIntent ? (
              <button
                type="button"
                className="wsh2-primary-btn wsh2-primary-btn--sm"
                onClick={() => openEnquiry(featuredIntent)}
              >
                {content.ctaText}
              </button>
            ) : (
              <Link to={content.ctaLink} className="wsh2-primary-btn wsh2-primary-btn--sm">
                {content.ctaText}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkshopsLanding;
