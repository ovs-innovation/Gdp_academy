import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import LazyImage from '../common/LazyImage';
import { useEnquiryPopup } from '../../contexts/EnquiryPopupContext';
import { intentFromContactUrl } from '../../lib/trialEnquiry';
import type { WorkshopsPageContent } from '../../lib/workshopsPageCms';

type Props = {
  content: WorkshopsPageContent;
  children?: React.ReactNode;
};

type CountdownParts = {
  active: boolean;
  ended: boolean;
  days: string;
  hours: string;
  mins: string;
  secs: string;
};

const pad2 = (n: number) => String(Math.max(0, n)).padStart(2, '0');

function useOfferCountdown(endIso: string, enabled: boolean): CountdownParts {
  const [parts, setParts] = useState<CountdownParts>({
    active: false,
    ended: false,
    days: '00',
    hours: '00',
    mins: '00',
    secs: '00',
  });

  useEffect(() => {
    if (!enabled) {
      setParts((prev) => ({ ...prev, active: false }));
      return;
    }

    const end = endIso
      ? new Date(endIso).getTime()
      : Date.now() + 3 * 24 * 60 * 60 * 1000;
    if (Number.isNaN(end)) return;

    const tick = () => {
      const diff = Math.max(0, end - Date.now());
      if (diff <= 0) {
        setParts({
          active: true,
          ended: true,
          days: '00',
          hours: '00',
          mins: '00',
          secs: '00',
        });
        return;
      }
      setParts({
        active: true,
        ended: false,
        days: pad2(Math.floor(diff / 86400000)),
        hours: pad2(Math.floor((diff % 86400000) / 3600000)),
        mins: pad2(Math.floor((diff % 3600000) / 60000)),
        secs: pad2(Math.floor((diff % 60000) / 1000)),
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endIso, enabled]);

  return parts;
}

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
  const [descOpen, setDescOpen] = useState(false);
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);
  const [activeValueIdx, setActiveValueIdx] = useState(0);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [reviewPaused, setReviewPaused] = useState(false);
  const [showStickyMobile, setShowStickyMobile] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const countdown = useOfferCountdown(content.countdownEnd, content.showCountdown);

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

  const showReadMore = content.featuredDescription.length > 155;
  const shortDesc =
    showReadMore && !descOpen
      ? `${content.featuredDescription.slice(0, 155).trim()}…`
      : content.featuredDescription;

  const scrollToUpcoming = () => {
    const el = document.getElementById('workshop-list');
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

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

  return (
    <div className="wsh2-root">
      {/* ── 1. FULL-BLEED CINEMATIC STAGE HERO ── */}
      <section className="wsh2-hero" id="featured" ref={heroRef}>
        <div className="wsh2-hero__backdrop" aria-hidden="true">
          <img
            src={content.featuredImage}
            alt=""
            className="wsh2-hero__bg-img"
            decoding="async"
          />
          <div className="wsh2-hero__bg-mask" />
          <div className="wsh2-hero__beam wsh2-hero__beam--left" />
          <div className="wsh2-hero__beam wsh2-hero__beam--right" />
          <div className="wsh2-hero__grid" />
        </div>

        <div className="container wsh2-hero__container">
          <div className="wsh2-hero__grid-layout">
            {/* Editorial Copy (uses display:contents on mobile for image-first ordering) */}
            <motion.div
              className="wsh2-hero__copy"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Header Group: Offer Capsule + Eyebrow + Title */}
              <div className="wsh2-hero__header-group">
                {(content.offerBannerText || countdown.active) && (
                  <div className="wsh2-offer-capsule" id="offer">
                    <div className="wsh2-offer-capsule__lead">
                      <span className="wsh2-offer-capsule__pulse" aria-hidden="true" />
                      {content.offerBannerText && (
                        <span className="wsh2-offer-capsule__text">{content.offerBannerText}</span>
                      )}
                    </div>
                    {countdown.active && !countdown.ended && (
                      <span className="wsh2-offer-capsule__timer" aria-live="polite">
                        <span>{countdown.days}d</span>
                        <i>:</i>
                        <span>{countdown.hours}h</span>
                        <i>:</i>
                        <span>{countdown.mins}m</span>
                        <i>:</i>
                        <span>{countdown.secs}s</span>
                      </span>
                    )}
                  </div>
                )}

                <div className="wsh2-eyebrow">
                  <span className="wsh2-eyebrow__line" aria-hidden="true" />
                  <span>{content.featuredLabel}</span>
                </div>

                <h1 className="wsh2-hero__title">{content.featuredTitle}</h1>
              </div>

              {/* Compact Trust Strip */}
              <div className="wsh2-trust-row">
                <span className="wsh2-trust-pill">
                  <span className="wsh2-trust-stars" aria-hidden="true">{stars}</span>
                  <strong>{content.socialProofReviews}</strong>
                </span>
                <span className="wsh2-trust-pill wsh2-trust-pill--muted">
                  {content.trustedByText}
                </span>
              </div>

              {/* Mobile Expand Toggle (keeps mobile first-screen super clean!) */}
              <div className="wsh2-hero__details-wrap">
                <button
                  type="button"
                  className="wsh2-mobile-syllabus-btn"
                  onClick={() => setMobileDetailsOpen((v) => !v)}
                  aria-expanded={mobileDetailsOpen}
                >
                  <span>
                    {mobileDetailsOpen ? 'Hide Workshop Details' : `View Syllabus & ${content.featuredPerks.length} Perks`}
                  </span>
                  <span className="wsh2-mobile-syllabus-chevron" aria-hidden="true">
                    {mobileDetailsOpen ? '▴' : '▾'}
                  </span>
                </button>

                <div className={`wsh2-hero__details-body${mobileDetailsOpen ? ' is-open' : ''}`}>
                  <p className="wsh2-hero__desc">{shortDesc}</p>
                  {showReadMore && (
                    <button
                      type="button"
                      className="wsh2-readmore"
                      onClick={() => setDescOpen((v) => !v)}
                    >
                      {descOpen ? 'Show less' : 'Read full syllabus'}
                    </button>
                  )}

                  <ul className="wsh2-perks-rail">
                    {content.featuredPerks.slice(0, 6).map((perk) => (
                      <li key={perk}>
                        <span className="wsh2-perks-rail__check" aria-hidden="true">✓</span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Integrated Glass Price + CTA Dock */}
              <div className="wsh2-action-dock">
                <div className="wsh2-action-dock__price">
                  <span className="wsh2-action-dock__label">Masterclass Pass</span>
                  <div className="wsh2-action-dock__nums">
                    <strong>{content.featuredPrice}</strong>
                    {content.featuredOriginalPrice && (
                      <del>{content.featuredOriginalPrice}</del>
                    )}
                    {content.featuredDiscount && (
                      <em>{content.featuredDiscount} OFF</em>
                    )}
                  </div>
                </div>

                <div className="wsh2-action-dock__btns">
                  {featuredIntent ? (
                    <button
                      type="button"
                      className="wsh2-primary-btn"
                      onClick={() => openEnquiry(featuredIntent)}
                    >
                      <span>{content.ctaText}</span>
                      <span className="wsh2-btn-icon" aria-hidden="true">→</span>
                    </button>
                  ) : (
                    <Link to={content.ctaLink} className="wsh2-primary-btn">
                      <span>{content.ctaText}</span>
                      <span className="wsh2-btn-icon" aria-hidden="true">→</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    className="wsh2-ghost-btn"
                    onClick={scrollToUpcoming}
                  >
                    Upcoming Dates ↓
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Right Column (Moves above copy details on mobile): 3D Floating VIP Stage Pass */}
            <motion.div
              className="wsh2-hero__stage-wrap"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="wsh2-stage-pass">
                <div className="wsh2-stage-pass__header">
                  <span className="wsh2-stage-pass__code">GDP // LIVE PASS</span>
                  <span className="wsh2-stage-pass__eq" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                </div>

                <div className="wsh2-stage-pass__media">
                  <LazyImage src={content.featuredImage} alt={content.featuredTitle} />
                  <div className="wsh2-stage-pass__shade" aria-hidden="true" />
                  {content.featuredDiscount && (
                    <span className="wsh2-stage-pass__ribbon">
                      SAVE {content.featuredDiscount}
                    </span>
                  )}
                </div>

                <div className="wsh2-stage-pass__badges">
                  {content.featuredBadges.map((badge) => (
                    <span key={badge}>{badge}</span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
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
