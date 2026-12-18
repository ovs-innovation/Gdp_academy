import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import Layout from "../components/layout/Layout";
import SEO from "../components/SEO";
import { useSiteData } from "../contexts/SiteDataContext";
import { useEnquiryPopup } from "../contexts/EnquiryPopupContext";
import { programFromLabel } from "../lib/trialEnquiry";
import {
  buildServiceDetail,
  cmsContentToServiceDetail,
  findCmsServiceBySlug,
  getHardcodedService,
} from "../lib/serviceDetail";
import { getServiceTheme } from "../lib/serviceThemes";
import { buildWhatsAppUrl } from "../utils/whatsapp";
import { getCMSByKey } from "../services/cmsService";
import ServiceVideoSection from "../components/services/ServiceVideoSection";
import ServiceScheduleSection from "../components/services/ServiceScheduleSection";
import ServiceProcessTimeline from "../components/services/ServiceProcessTimeline";
import { usePauseOnScroll } from "../hooks/usePauseOnScroll";
import IframeTouchShield from "../components/common/IframeTouchShield";
import "../styles/services.css";

const ServiceDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { appSettings: settings, servicesCms, ready: siteDataReady } = useSiteData();
  const { openEnquiry } = useEnquiryPopup();
  const [remoteCms, setRemoteCms] = useState<ReturnType<typeof cmsContentToServiceDetail> | null>(
    null,
  );
  const [lookupDone, setLookupDone] = useState(false);

  const cmsFromList = slug ? findCmsServiceBySlug(servicesCms, slug) : undefined;
  const cmsPartial =
    (cmsFromList ? cmsContentToServiceDetail(cmsFromList) : null) || remoteCms;

  const service = useMemo(() => {
    if (!slug || (!cmsPartial && !getHardcodedService(slug))) return null;
    return buildServiceDetail(slug, cmsPartial, getHardcodedService(slug));
  }, [slug, cmsPartial]);

  const theme = useMemo(
    () => getServiceTheme(slug || "dance", service?.theme),
    [slug, service?.theme],
  );

  const themeStyle = {
    "--svcd-accent": theme.accent,
    "--svcd-accent-rgb": theme.accentRgb,
    "--svcd-accent-soft": theme.accentSoft,
  } as React.CSSProperties;

  useEffect(() => {
    setRemoteCms(null);
    setLookupDone(false);
  }, [slug]);

  useEffect(() => {
    if (!slug || cmsFromList || getHardcodedService(slug)) {
      setLookupDone(true);
      return;
    }
    if (!siteDataReady) return;

    let cancelled = false;
    getCMSByKey(slug)
      .then((cms) => {
        if (!cancelled) setRemoteCms(cmsContentToServiceDetail(cms));
      })
      .catch(() => {
        if (!cancelled) setRemoteCms(null);
      })
      .finally(() => {
        if (!cancelled) setLookupDone(true);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, cmsFromList, siteDataReady]);

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const heroShowcaseRef = useRef<HTMLDivElement>(null);

  const stopHeroVideo = useCallback(() => {
    setIsPlayingVideo(false);
  }, []);

  usePauseOnScroll(
    heroShowcaseRef,
    Boolean(service?.youtubeId && isPlayingVideo),
    stopHeroVideo,
  );

  const stopSectionVideo = useCallback((id: string) => {
    setActiveVideoId((curr) => (curr === id ? null : curr));
  }, []);

  useEffect(() => {
    setIsPlayingVideo(false);
    setActiveVideoId(null);
  }, [slug]);

  if (!service && (!siteDataReady || !lookupDone)) {
    return (
      <Layout>
        <div
          className="services-page-wrapper svcd-container"
          style={{ minHeight: "50vh", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <p style={{ color: "rgba(255,255,255,0.5)" }}>Loading…</p>
        </div>
      </Layout>
    );
  }

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  const isFitnessHero =
    theme.id === "fitness" || service.title.toLowerCase().includes("fitness");
  const fitnessTitleLines =
    service.fitnessHeroTitleLines?.filter((line) => line.trim()).length
      ? service.fitnessHeroTitleLines.filter((line) => line.trim())
      : ["MOVE.", "SWEAT.", "TRANSFORM."];

  const gallery =
    service.gallery && service.gallery.length > 1
      ? service.gallery.filter((url) => url !== service.image)
      : [];

  const openServiceEnquiry = (purpose: "trial" | "service" = "service") => {
    openEnquiry({
      purpose,
      program: programFromLabel(slug, service.title),
      topic: service.title,
    });
  };

  const scrollToFitnessPrograms = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target =
      document.getElementById("classes-schedule") || document.getElementById("enquire");
    target?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <Layout>
      <SEO pageTitle={service.title} description={service.description} path={`/services/${slug}`} />
      <div
        className={`services-page-wrapper svcd-container svcd-theme-${theme.id}`}
        style={themeStyle}
      >
        <section
          className={`svcd-hero-section${isFitnessHero ? " svcd-hero-section--fitness" : ""}`}
          aria-labelledby={isFitnessHero ? "fitness-hero-title" : undefined}
        >
          {isFitnessHero ? (
            <>
              <video
                className="svcd-fitness-hero-video"
                autoPlay={!prefersReducedMotion}
                muted
                loop
                playsInline
                preload="metadata"
                poster={service.fitnessHeroPoster || "/svc-stage.webp"}
                aria-hidden="true"
                tabIndex={-1}
              >
                <source
                  src={service.fitnessHeroVideo || "/services.mp4"}
                  type={
                    service.fitnessHeroVideo?.toLowerCase().includes(".webm")
                      ? "video/webm"
                      : "video/mp4"
                  }
                />
              </video>
              <div className="svcd-fitness-hero-overlay" aria-hidden="true" />
              <div className="container svcd-fitness-hero-container">
                <div className="svcd-fitness-hero-content">
                  <motion.p
                    className="svcd-fitness-eyebrow"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.5,
                      delay: prefersReducedMotion ? 0 : 0.05,
                    }}
                  >
                    {service.fitnessHeroEyebrow || "GARIMA DANCE PRODUCTIONS · FITNESS PROGRAMS"}
                  </motion.p>
                  <h1 id="fitness-hero-title" className="svcd-fitness-title">
                    {fitnessTitleLines.map((line, index) => (
                      <motion.span
                        key={`${line}-${index}`}
                        className={index === fitnessTitleLines.length - 1 ? "svcd-fitness-title-gradient" : undefined}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.65,
                          delay: prefersReducedMotion ? 0 : 0.1 + index * 0.12,
                          ease: "easeOut",
                        }}
                      >
                        {line}
                      </motion.span>
                    ))}
                  </h1>
                  <motion.p
                    className="svcd-fitness-description"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.55,
                      delay: prefersReducedMotion ? 0 : 0.48,
                    }}
                  >
                    {service.fitnessHeroDescription ||
                      "Discover a new way to stay active with energetic fitness sessions, expert guidance, and programs designed to help you feel stronger, healthier, and more confident."}
                  </motion.p>
                  <motion.div
                    className="svcd-fitness-actions"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.55,
                      delay: prefersReducedMotion ? 0 : 0.62,
                    }}
                  >
                    <motion.button
                      type="button"
                      className="svcd-fitness-button svcd-fitness-button--primary"
                      onClick={() => openServiceEnquiry("trial")}
                      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                    >
                      {service.fitnessHeroPrimaryCta || "START YOUR FITNESS JOURNEY"}
                      <span className="svcd-fitness-button-arrow" aria-hidden="true">
                        →
                      </span>
                    </motion.button>
                    <motion.a
                      href="#classes-schedule"
                      className="svcd-fitness-button svcd-fitness-button--secondary"
                      onClick={scrollToFitnessPrograms}
                      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                    >
                      {service.fitnessHeroSecondaryCta || "Check Timing"}
                    </motion.a>
                  </motion.div>
                </div>
              </div>
              <a
                href="#classes-schedule"
                className="svcd-fitness-scroll-indicator"
                onClick={scrollToFitnessPrograms}
                aria-label="Scroll to explore fitness programs"
              >
                <span>{service.fitnessHeroScrollText || "SCROLL TO EXPLORE"}</span>
                <svg viewBox="0 0 16 24" fill="none" aria-hidden="true">
                  <path d="M8 1v20m0 0 6-6m-6 6-6-6" />
                </svg>
              </a>
            </>
          ) : (
            <>
          <div className="svcd-hero-theme-bg" style={{ background: theme.heroGradient }} />
          <div className="svcd-hero-overlay-grid" />
          <div className="container">
            <div className="svcd-hero-split-grid">
              <motion.div
                className="svcd-hero-content"
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="svcd-hero-header-group">
                  {service.heroBadge ? (
                    <div className="svcd-hero-badge">
                      <span className="svcd-badge-text">{service.heroBadge}</span>
                    </div>
                  ) : null}
                  <h1 className="svcd-title">
                    {service.title.toLowerCase().includes('fitness')
                      ? service.title.split(/(fitness)/i).map((part, i) =>
                          /^fitness$/i.test(part) ? (
                            <span key={i} style={{ color: '#7c6cff' }}>
                              {part}
                            </span>
                          ) : (
                            part
                          )
                        )
                      : service.title}
                  </h1>
                </div>
                {service.tagline ? <p className="svcd-subtitle">{service.tagline}</p> : null}
                {service.description && (
                  <p
                    className="svcd-hero-desc"
                    style={{
                      color: 'rgba(255, 255, 255, 0.78)',
                      fontSize: '15px',
                      lineHeight: 1.6,
                      margin: '0 0 18px',
                      maxWidth: '560px',
                    }}
                  >
                    {service.description}
                  </p>
                )}
                {service.title.toLowerCase().includes('fitness') && (
                  <div
                    className="svcd-fitness-badges"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                      gap: '10px',
                      marginBottom: '18px',
                    }}
                    aria-label="Fitness focus areas"
                  >
                    {[
                      { label: 'Weight Loss', icon: 'dumbbell' },
                      { label: 'Flexibility & PCOS', icon: 'lotus' },
                      { label: 'Belly Fat Reduction', icon: 'heart' },
                      { label: 'Fun Cardio', icon: 'runner' },
                    ].map((item) => (
                      <div
                        key={item.label}
                        style={{
                          padding: '14px 10px',
                          borderRadius: '14px',
                          background: 'linear-gradient(145deg, rgba(124, 108, 255, 0.12), rgba(15, 18, 32, 0.72))',
                          border: '1px solid rgba(124, 108, 255, 0.28)',
                          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                          backdropFilter: 'blur(8px)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                          gap: '10px',
                        }}
                      >
                        <div
                          style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '10px',
                            background: 'rgba(124, 108, 255, 0.16)',
                            border: '1px solid rgba(124, 108, 255, 0.35)',
                            boxShadow: '0 0 16px rgba(124, 108, 255, 0.22)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a594ff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          {item.icon === 'dumbbell' && (
                            <>
                              <path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11" />
                            </>
                          )}
                          {item.icon === 'lotus' && (
                            <>
                              <circle cx="12" cy="6" r="2" />
                              <path d="M12 10v4M8 18c1.5-2 2.5-4 4-4s2.5 2 4 4M5 19h14" />
                            </>
                          )}
                          {item.icon === 'heart' && (
                            <>
                              <path d="M12 20s-7-4.5-9-8.5C1.5 8.5 3.5 5 7 5c2 0 3.5 1 5 3 1.5-2 3-3 5-3 3.5 0 5.5 3.5 4 6.5-2 4-9 8.5-9 8.5z" />
                              <path d="M7 12h2.5l1.5-2.5 2 5 1.5-2.5H17" />
                            </>
                          )}
                          {item.icon === 'runner' && (
                            <>
                              <circle cx="14" cy="5" r="2" />
                              <path d="M7 13l3-3 3 2 3-2M10 10l-2 7M13 12l2 5 3 1" />
                            </>
                          )}
                        </svg>
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 600, lineHeight: 1.25 }}>
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="svcd-hero-pills-slider" aria-label="Service highlights">
                  <div className="svcd-pills-track">
                    {(service.features.length < 5
                      ? [...service.features, ...service.features]
                      : service.features
                    ).map((feat, index) => (
                      <span key={`f1-${index}`} className="svcd-hero-pill">
                        <span className="svcd-pill-dot" />
                        {feat}
                      </span>
                    ))}
                    {(service.features.length < 5
                      ? [...service.features, ...service.features]
                      : service.features
                    ).map((feat, index) => (
                      <span key={`f2-${index}`} className="svcd-hero-pill" aria-hidden="true">
                        <span className="svcd-pill-dot" />
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="svc-btn-glow svcd-hero-cta"
                  onClick={() => openServiceEnquiry(/trial/i.test(service.ctaLabel || "") ? "trial" : "service")}
                >
                  {service.ctaLabel}
                </button>
              </motion.div>

              <motion.div
                ref={heroShowcaseRef}
                className="svcd-hero-showcase"
                initial={{ opacity: 0, scale: 0.94, x: 40 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="svcd-showcase-glow" />
                <div
                  className={`svcd-showcase-frame${service.youtubeId && isPlayingVideo ? " svcd-showcase-frame--video" : ""
                    }${service.title.toLowerCase().includes('fitness') && !(service.youtubeId && isPlayingVideo) ? " svcd-showcase-frame--fitness" : ""}`}
                >
                  {service.youtubeId && isPlayingVideo ? (
                    <>
                      <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube-nocookie.com/embed/${service.youtubeId}?autoplay=1&mute=${
                          typeof navigator !== 'undefined' &&
                          (/iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
                            (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
                            /^((?!chrome|android).)*safari/i.test(navigator.userAgent || ''))
                            ? 1
                            : 0
                        }&playsinline=1&rel=0&modestbranding=1`}
                        title={service.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="svcd-showcase-iframe"
                      />
                      <IframeTouchShield resetKey={service.youtubeId} />
                    </>
                  ) : (
                    <div
                      className={`svcd-showcase-img-wrap${service.youtubeId ? " is-clickable" : ""}`}
                      onClick={service.youtubeId ? () => setIsPlayingVideo(true) : undefined}
                      role={service.youtubeId ? "button" : undefined}
                      tabIndex={service.youtubeId ? 0 : undefined}
                      onKeyDown={
                        service.youtubeId
                          ? (e) => {
                            if (e.key === "Enter" || e.key === " ") setIsPlayingVideo(true);
                          }
                          : undefined
                      }
                    >
                      <img
                        src={service.title.toLowerCase().includes('fitness') ? '/images/fitness-hero-cutout.png' : service.image}
                        alt={service.title}
                        className={`svcd-showcase-img${service.title.toLowerCase().includes('fitness') ? ' svcd-showcase-img--fitness' : ''}`}
                        decoding="async"
                        fetchPriority="high"
                      />
                      {service.youtubeId ? (
                        <div className="svcd-play-overlay">
                          <div className="svcd-play-btn">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
                            </svg>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
            </>
          )}
        </section>

        {service.stats && service.stats.length > 0 ? (
          <section className="svcd-stats-section">
            <div className="container">
              <div className="svcd-stats-grid">
                {service.stats.map((item, i) => (
                  <div key={i} className="svcd-stat-col">
                    <span className="svcd-stat-number">{item.value}</span>
                    <span className="svcd-stat-label">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* 1. Routine Choreographies With Us */}
        <ServiceVideoSection
          badge={service.routineSectionBadge || "CHOREOGRAPHY"}
          title={service.routineSectionTitle || "Routine Choreographies With Us"}
          subtitle={
            service.routineSectionSubtitle ||
            "Explore signature routine breakdowns and energetic choreography sessions taught at GDP."
          }
          videos={service.routineVideos || []}
          activeVideoId={activeVideoId}
          onPlayVideo={setActiveVideoId}
          onStopVideo={stopSectionVideo}
        />

        {/* 2. Performed by Students */}
        <ServiceVideoSection
          badge={service.studentSectionBadge || "STUDENT SHOWCASES"}
          title={service.studentSectionTitle || "Performed by Students"}
          subtitle={
            service.studentSectionSubtitle ||
            "Watch our talented students shine in live performances, annual recitals, and studio showcases."
          }
          videos={service.studentVideos || []}
          activeVideoId={activeVideoId}
          onPlayVideo={setActiveVideoId}
          onStopVideo={stopSectionVideo}
        />

        {/* 3. Why Students Love GDP */}
        <ServiceVideoSection
          badge={service.testimonialSectionBadge || "STUDENT STORIES & REVIEWS"}
          title={service.testimonialSectionTitle || "Why Students Love GDP"}
          subtitle={
            service.testimonialSectionSubtitle ||
            "Real experiences, transformations, and heartfelt reviews from students across the globe."
          }
          videos={service.testimonialVideos || []}
          activeVideoId={activeVideoId}
          onPlayVideo={setActiveVideoId}
          onStopVideo={stopSectionVideo}
        />

        {/* 4. Classes & Weekly Schedule (Day & Timewise) */}
        <ServiceScheduleSection
          title={service.scheduleTitle || "AVAILABLE BATCH TIMINGS (IST)"}
          subtitle={service.scheduleSubtitle}
          serviceTitle={service.title}
          whatsappNumber={settings?.whatsappNumber || "7838416907"}
          items={service.classSchedule || []}
        />

        {gallery.length > 0 ? (
          <section className="svcd-gallery-strip">
            <div className="container">
              <div className="svcd-gallery-grid">
                {gallery.map((url) => (
                  <div key={url} className="svcd-gallery-item">
                    <img src={url} alt="" loading="lazy" decoding="async" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {service.processSteps && service.processSteps.length > 0 && (
          <ServiceProcessTimeline
            steps={service.processSteps}
            title={service.processTitle}
            subtitle={service.processSubtitle}
            badge={service.processBadge || "HOW IT WORKS"}
            accentColor={theme.accent}
            accentRgb={theme.accentRgb}
          />
        )}

        <section id="enquire" className="svcd-booking-section section-padding">
          <div className="container">
            <div className="svcd-booking-grid">
              <div className="svcd-booking-info">
                <span className="svcd-section-badge">{service.bookingBadge || "GET STARTED"}</span>
                <h2 className="svcd-section-title svcd-booking-title">{service.bookingTitle}</h2>
                <p className="svcd-booking-desc">{service.bookingDesc}</p>
                <a
                  href={buildWhatsAppUrl(settings?.whatsappNumber || "7838416907")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="svcd-whatsapp-btn"
                >
                  {service.bookingWhatsappText || "Chat on WhatsApp"}
                </a>
              </div>

              <motion.div
                className="svcd-form-card"
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="svcd-form-glow" />
                <h3>{service.bookingFormTitle || `Enquire about ${service.title}`}</h3>
                <p>
                  {service.bookingFormDescription ||
                    `Opens the same trial form, with ${service.title} already selected.`}
                </p>
                <button type="button" className="svcd-submit-btn" onClick={() => openServiceEnquiry("trial")}>
                  {service.bookingFormButton || "Book a free trial"}
                </button>
              </motion.div>
            </div>
          </div>
        </section>

        {service.faq && service.faq.length > 0 ? (
          <section className="svcd-faq-section section-padding">
            <div className="container">
              <div className="svcd-center-header">
                <span className="svcd-section-badge">{service.faqBadge || "FAQ"}</span>
                <h2 className="svcd-section-title">
                  {service.faqTitlePrefix || "Questions About"}{" "}
                  <span className="svcd-accent-text">{service.title}</span>
                </h2>
              </div>
              <div className="faq-v3-list svcd-faq-list">
                {service.faq.map((item, i) => (
                  <div key={item.q} className={`faq-v3-item${openFaq === i ? " is-open" : ""}`}>
                    <button
                      type="button"
                      className="faq-v3-question"
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    >
                      <span className="faq-v3-num">{String(i + 1).padStart(2, "0")}</span>
                      <span className="faq-v3-q">{item.q}</span>
                      <span className="faq-v3-icon">{openFaq === i ? "−" : "+"}</span>
                    </button>
                    <div className="faq-v3-answer">
                      <div className="faq-v3-answer-inner">
                        <p>{item.a}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="svc-final-cta">
          <div className="container">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="svc-final-cta-title">{service.finalCtaTitle}</h2>
              <Link to="/services" className="svc-btn-glow svcd-final-cta-btn">
                {service.finalCtaButton || "VIEW ALL SERVICES"}
              </Link>
            </motion.div>
          </div>
        </section>
      </div>

    </Layout>
  );
};

export default ServiceDetail;
