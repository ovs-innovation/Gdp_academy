import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/layout/Layout";
import SEO from "../components/SEO";
import { ServiceDetailIcon } from "../components/services/ServiceDetailIcons";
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

  return (
    <Layout>
      <SEO pageTitle={service.title} description={service.description} path={`/services/${slug}`} />
      <div
        className={`services-page-wrapper svcd-container svcd-theme-${theme.id}`}
        style={themeStyle}
      >
        <section className="svcd-hero-section">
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
                  <h1 className="svcd-title">{service.title}</h1>
                </div>
                <p className="svcd-subtitle">{service.tagline}</p>
                {service.title.toLowerCase().includes('fitness') && (
                  <div
                    className="svcd-fitness-badges"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '10px',
                      marginBottom: '16px',
                    }}
                    aria-label="Fitness focus areas"
                  >
                    {['Weight loss', 'Belly fat', 'Flexibility & PCOS', 'Fun cardio'].map((badge) => (
                      <span
                        key={badge}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '999px',
                          background: 'rgba(255, 255, 255, 0.06)',
                          border: '1px solid rgba(255, 255, 255, 0.14)',
                          color: '#f8fafc',
                          fontSize: '13px',
                          fontWeight: 500,
                          lineHeight: 1.2,
                        }}
                      >
                        {badge}
                      </span>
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
                    }`}
                >
                  {service.youtubeId && isPlayingVideo ? (
                    <>
                      <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${service.youtubeId}?autoplay=1&rel=0`}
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
                        src={service.image}
                        alt={service.title}
                        className="svcd-showcase-img"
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
          badge="CHOREOGRAPHY"
          title="Routine Choreographies With Us"
          subtitle="Explore signature routine breakdowns and energetic choreography sessions taught at GDP."
          videos={service.routineVideos || []}
          activeVideoId={activeVideoId}
          onPlayVideo={setActiveVideoId}
          onStopVideo={stopSectionVideo}
        />

        {/* 2. Performed by Students */}
        <ServiceVideoSection
          badge="STUDENT SHOWCASES"
          title="Performed by Students"
          subtitle="Watch our talented students shine in live performances, annual recitals, and studio showcases."
          videos={service.studentVideos || []}
          activeVideoId={activeVideoId}
          onPlayVideo={setActiveVideoId}
          onStopVideo={stopSectionVideo}
        />

        {/* 3. Why Students Love GDP */}
        <ServiceVideoSection
          badge="STUDENT STORIES & REVIEWS"
          title="Why Students Love GDP"
          subtitle="Real experiences, transformations, and heartfelt reviews from students across the globe."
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

        <section className="svcd-overview-section section-padding">
          <div className="container">
            <div className="svcd-overview-grid">
              <div className="svcd-desc-col">
                <span className="svcd-section-badge">ABOUT THIS PROGRAM</span>
                <h2 className="svcd-section-title">
                  Why Choose <span className="svcd-accent-text">{service.title}</span>
                </h2>
                <p className="svcd-desc-text">{service.description}</p>
              </div>

              <div className="svcd-bento-grid">
                {(service.whyUs || []).map((feat, i) => (
                  <motion.div
                    key={`${feat.title}-${i}`}
                    className="svcd-bento-card"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                  >
                    <div className="svcd-bento-card-glow" />
                    <div className="svcd-bento-icon">
                      <ServiceDetailIcon iconKey={feat.iconKey} />
                    </div>
                    <h4>{feat.title}</h4>
                    <p>{feat.description}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {service.processSteps && service.processSteps.length > 0 && (
          <ServiceProcessTimeline
            steps={service.processSteps}
            title={service.processTitle}
            subtitle={service.processSubtitle}
            badge="HOW IT WORKS"
            accentColor={theme.accent}
            accentRgb={theme.accentRgb}
          />
        )}

        <section id="enquire" className="svcd-booking-section section-padding">
          <div className="container">
            <div className="svcd-booking-grid">
              <div className="svcd-booking-info">
                <span className="svcd-section-badge">GET STARTED</span>
                <h2 className="svcd-section-title svcd-booking-title">{service.bookingTitle}</h2>
                <p className="svcd-booking-desc">{service.bookingDesc}</p>
                <a
                  href={buildWhatsAppUrl(settings?.whatsappNumber || "7838416907")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="svcd-whatsapp-btn"
                >
                  Chat on WhatsApp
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
                <h3>Enquire about {service.title}</h3>
                <p>Opens the same trial form, with {service.title} already selected.</p>
                <button type="button" className="svcd-submit-btn" onClick={() => openServiceEnquiry("trial")}>
                  Book a free trial
                </button>
              </motion.div>
            </div>
          </div>
        </section>

        {service.faq && service.faq.length > 0 ? (
          <section className="svcd-faq-section section-padding">
            <div className="container">
              <div className="svcd-center-header">
                <span className="svcd-section-badge">FAQ</span>
                <h2 className="svcd-section-title">
                  Questions About <span className="svcd-accent-text">{service.title}</span>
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
                VIEW ALL SERVICES
              </Link>
            </motion.div>
          </div>
        </section>
      </div>

    </Layout>
  );
};

export default ServiceDetail;
