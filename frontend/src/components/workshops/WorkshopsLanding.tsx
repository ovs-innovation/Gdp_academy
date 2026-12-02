import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setParts({
        active: true,
        ended: false,
        days: pad2(d),
        hours: pad2(h),
        mins: pad2(m),
        secs: pad2(s),
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endIso, enabled]);

  return parts;
}

const VALUE_ICONS = [
  // Spark / Stage Star
  (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  // Community / Users
  (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  // Compass / Roadmap
  (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  ),
  // Music / Rhythm
  (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  ),
  // Flame / Energy
  (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  ),
  // Award / Certificate
  (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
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
          // Ease out cubic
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
    <span ref={ref} className="wsh-stat-value gradient-text">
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

const containerStagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const fadeUpItem = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  },
};

const WorkshopsLanding: React.FC<Props> = ({ content, children }) => {
  const { openEnquiry } = useEnquiryPopup();
  const featuredIntent = intentFromContactUrl(content.ctaLink, content.featuredTitle);
  const [descOpen, setDescOpen] = useState(false);
  const countdown = useOfferCountdown(content.countdownEnd, content.showCountdown);

  const stars = useMemo(
    () =>
      '★'.repeat(
        Math.min(5, Math.max(1, Math.round(parseFloat(content.socialProofStars) || 5))),
      ),
    [content.socialProofStars],
  );

  const showReadMore = content.featuredDescription.length > 165;
  const shortDesc =
    showReadMore && !descOpen
      ? `${content.featuredDescription.slice(0, 165).trim()}…`
      : content.featuredDescription;

  const scrollToUpcoming = () => {
    const el = document.getElementById('workshop-list');
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 96;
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

  return (
    <div className="wsh-landing">
      {content.offerBannerText && (
        <div className="wsh-offer-bar" id="offer">
          <div className="wsh-offer-bar__shine" aria-hidden="true" />
          <span className="wsh-offer-bar__dot" aria-hidden="true" />
          <span className="wsh-offer-bar__text">{content.offerBannerText}</span>
          {countdown.active && (
            <span className="wsh-offer-timer" aria-live="polite">
              {countdown.ended ? (
                'Offer ended'
              ) : (
                <>
                  <span className="wsh-timer-chip">{countdown.days}d</span>
                  <span className="wsh-timer-sep">:</span>
                  <span className="wsh-timer-chip">{countdown.hours}h</span>
                  <span className="wsh-timer-sep">:</span>
                  <span className="wsh-timer-chip">{countdown.mins}m</span>
                  <span className="wsh-timer-sep">:</span>
                  <span className="wsh-timer-chip">{countdown.secs}s</span>
                </>
              )}
            </span>
          )}
        </div>
      )}

      {/* Stage Spotlight Featured Hero */}
      <section className="wsh-featured section-padding" id="featured">
        <div className="wsh-stage-bg" aria-hidden="true">
          <div className="wsh-stage-grid" />
          <div className="wsh-stage-orb wsh-stage-orb--purple" />
          <div className="wsh-stage-orb wsh-stage-orb--cyan" />
        </div>

        <div className="container wsh-featured-container">
          <motion.div
            className="wsh-featured-card"
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="wsh-featured-card__glow" aria-hidden="true" />

            <div className="wsh-featured-media">
              <LazyImage src={content.featuredImage} alt={content.featuredTitle} />
              <div className="wsh-featured-media__vignette" aria-hidden="true" />

              {content.featuredDiscount && (
                <motion.span
                  className="wsh-discount-tag"
                  initial={{ opacity: 0, scale: 0.85, x: -10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  transition={{ delay: 0.25, duration: 0.45 }}
                >
                  <span className="wsh-discount-tag__spark" aria-hidden="true" />
                  {content.featuredDiscount} OFF
                </motion.span>
              )}

              <motion.div
                className="wsh-media-floating-proof"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.5 }}
              >
                <span className="wsh-stars" aria-hidden="true">{stars}</span>
                <span>{content.socialProofReviews}</span>
              </motion.div>
            </div>

            <motion.div
              className="wsh-featured-body"
              variants={containerStagger}
              initial="hidden"
              animate="visible"
            >
              <motion.div variants={fadeUpItem} className="prog-cyber-label wsh-label">
                <span className="prog-cyber-label__dot" />
                {content.featuredLabel}
              </motion.div>

              <motion.h1 variants={fadeUpItem} className="wsh-featured-title">
                {content.featuredTitle}
              </motion.h1>

              <motion.div variants={fadeUpItem} className="wsh-badges">
                {content.featuredBadges.map((badge) => (
                  <span key={badge} className="wsh-badge-chip">
                    <span className="wsh-badge-chip__dot" aria-hidden="true" />
                    {badge}
                  </span>
                ))}
              </motion.div>

              <motion.p variants={fadeUpItem} className="wsh-featured-desc">
                {shortDesc}
              </motion.p>
              {showReadMore && (
                <motion.button
                  variants={fadeUpItem}
                  type="button"
                  className="wsh-readmore"
                  onClick={() => setDescOpen((v) => !v)}
                >
                  {descOpen ? 'Show less' : 'Read full details'}
                </motion.button>
              )}

              <motion.ul variants={fadeUpItem} className="wsh-perks">
                {content.featuredPerks.slice(0, 6).map((perk) => (
                  <li key={perk}>
                    <span className="wsh-perk-check" aria-hidden="true">✓</span>
                    <span>{perk}</span>
                  </li>
                ))}
              </motion.ul>

              <motion.div variants={fadeUpItem} className="wsh-price-block">
                <div className="wsh-prices">
                  <span className="wsh-price-caption">Masterclass Pass</span>
                  <div className="wsh-price-row">
                    <span className="wsh-price-sale">{content.featuredPrice}</span>
                    {content.featuredOriginalPrice && (
                      <span className="wsh-price-old">{content.featuredOriginalPrice}</span>
                    )}
                  </div>
                </div>

                <div className="wsh-cta-group">
                  {featuredIntent ? (
                    <button
                      type="button"
                      className="prog-btn-glow wsh-cta"
                      onClick={() => openEnquiry(featuredIntent)}
                    >
                      <span>{content.ctaText}</span>
                      <span className="wsh-cta-arrow" aria-hidden="true">→</span>
                    </button>
                  ) : (
                    <Link to={content.ctaLink} className="prog-btn-glow wsh-cta">
                      <span>{content.ctaText}</span>
                      <span className="wsh-cta-arrow" aria-hidden="true">→</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    className="wsh-secondary-jump"
                    onClick={scrollToUpcoming}
                  >
                    Schedule ↓
                  </button>
                </div>
              </motion.div>

              <motion.div variants={fadeUpItem} className="wsh-proof">
                <span className="wsh-proof-dot-live" aria-hidden="true" />
                <span>{content.trustedByText}</span>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Kinetic Ticker Strip */}
      <div className="wsh-marquee-strip" aria-hidden="true">
        <div className="wsh-marquee-track">
          {[...tickerItems, ...tickerItems, ...tickerItems].map((item, idx) => (
            <span key={`${item}-${idx}`} className="wsh-marquee-item">
              <span className="wsh-marquee-star">✦</span>
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Upcoming Live Workshops Slot */}
      {children}

      {/* Why Join GDP Workshops */}
      <section className="wsh-values section-padding" id="why-join">
        <div className="container">
          <header className="wsh-section-head">
            <motion.div
              className="prog-cyber-label wsh-label"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="prog-cyber-label__dot" />
              WORKSHOP EXPERIENCE
            </motion.div>
            <motion.h2
              className="section-title"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 }}
            >
              {content.valuesSectionTitle}{' '}
              <span className="gradient-text">{content.valuesSectionHighlight}</span>
            </motion.h2>
          </header>

          <div className="wsh-values-grid">
            {content.valueBlocks.map((block, i) => (
              <motion.article
                key={`${block.eyebrow}-${block.title}-${i}`}
                className="wsh-value-card"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: Math.min(i * 0.07, 0.3), ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="wsh-value-card__glow" aria-hidden="true" />
                <div className="wsh-value-card__top">
                  <span className="wsh-value-icon" aria-hidden="true">
                    {VALUE_ICONS[i % VALUE_ICONS.length]}
                  </span>
                  <span className="wsh-value-num">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <p className="wsh-value-eye">{block.eyebrow}</p>
                <h3 className="wsh-value-title">{block.title}</h3>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="wsh-reviews section-padding" id="reviews">
        <div className="container">
          <header className="wsh-section-head">
            <motion.div
              className="prog-cyber-label wsh-label"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="prog-cyber-label__dot" />
              {content.testimonialsSubheading}
            </motion.div>
            <motion.h2
              className="section-title"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 }}
            >
              {content.testimonialsHeading}
            </motion.h2>
            <p className="section-desc">{content.trustTitle}</p>
          </header>

          <div className="wsh-reviews-grid">
            {content.testimonials.map((t, i) => (
              <motion.article
                key={`${t.name}-${i}`}
                className="wsh-review-card"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: Math.min(i * 0.08, 0.28), ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="wsh-review-quote-mark" aria-hidden="true">&ldquo;</span>
                <span className="wsh-stars" aria-hidden="true">{stars}</span>
                <p className="wsh-review-quote">&ldquo;{t.quote}&rdquo;</p>
                <footer className="wsh-review-footer">
                  <span className="wsh-review-avatar" aria-hidden="true">
                    {getInitials(t.name)}
                  </span>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </footer>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* About Studio Showcase */}
      <section className="wsh-about section-padding" id="about-studio">
        <div className="container wsh-about-grid">
          <motion.div
            className="wsh-about-copy"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="prog-cyber-label wsh-label">
              <span className="prog-cyber-label__dot" />
              {content.aboutLabel}
            </div>
            <h2 className="section-title">{content.aboutTitle}</h2>
            <p className="section-desc wsh-about-text">{content.aboutText}</p>
            <ul className="wsh-institute-tags">
              {content.instituteTags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            className="wsh-about-stats"
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            {content.aboutStats.map((stat, i) => (
              <motion.div
                key={stat.label}
                className="wsh-stat"
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
              >
                <AnimatedStatValue value={stat.value} />
                <span className="wsh-stat-label">{stat.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Mobile Sticky Bottom CTA */}
      <div className="wsh-sticky-cta">
        <div className="container wsh-sticky-inner">
          <div className="wsh-sticky-price">
            <strong>{content.featuredPrice}</strong>
            {content.featuredOriginalPrice && (
              <span>{content.featuredOriginalPrice}</span>
            )}
          </div>
          {featuredIntent ? (
            <button
              type="button"
              className="prog-btn-glow"
              onClick={() => openEnquiry(featuredIntent)}
            >
              {content.ctaText}
            </button>
          ) : (
            <Link to={content.ctaLink} className="prog-btn-glow">
              {content.ctaText}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkshopsLanding;
