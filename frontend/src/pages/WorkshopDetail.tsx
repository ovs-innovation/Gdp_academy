import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import Layout from '../components/layout/Layout';
import YouTubeShortsSection from '../components/home/YouTubeShortsSection';
import InstagramReelsSection from '../components/home/InstagramReelsSection';
import SEO from '../components/SEO';
import ShareActions from '../components/common/ShareActions';
import { useEnquiryPopup } from '../contexts/EnquiryPopupContext';
import { useSiteData } from '../contexts/SiteDataContext';
import { fetchWorkshop, type Program } from '../services/programService';
import { defaultWorkshops, type WorkshopItem } from '../components/workshops/WorkshopCard';
import { DEFAULT_ROUTINE_VIDEOS } from '../lib/serviceDetail';
import { normalizeHomeContent } from '../lib/homeCms';
import { DEFAULT_YOUTUBE_CHANNEL_URL, resolveYoutubeChannelUrl } from '../utils/socialLinks';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { usePageContent } from '../hooks/usePageContent';
import { normalizeWorkshopsPageContent } from '../lib/workshopsPageCms';
import '../styles/workshops.css';
import '../styles/home.css';

const IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1540324155974-7523202daa3f?auto=format&fit=crop&w=1200&q=85';

function textOf(val: unknown, fallback = ''): string {
  if (!val) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    const obj = val as Record<string, string>;
    return obj.en || Object.values(obj)[0] || fallback;
  }
  return fallback;
}

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const WorkshopDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { openEnquiry } = useEnquiryPopup();
  const { appSettings, homePage } = useSiteData();
  const { content: workshopsContent } = usePageContent('workshops');
  const workshopsPage = normalizeWorkshopsPageContent(workshopsContent as Record<string, unknown>);

  const [workshop, setWorkshop] = useState<(Program & WorkshopItem) | null>(null);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    fetchWorkshop(slug)
      .then((res) => {
        if (!active) return;
        const found = (res as { program?: Program; Program?: Program })?.program || (res as { Program?: Program })?.Program;
        if (found) {
          setWorkshop(found as Program & WorkshopItem);
          return;
        }
        const fallback = defaultWorkshops.find(
          (w) => w._id === slug || slugifyName(textOf(w.name)) === slug,
        );
        setWorkshop((fallback as (Program & WorkshopItem)) || null);
      })
      .catch(() => {
        if (!active) return;
        const fallback = defaultWorkshops.find(
          (w) => w._id === slug || slugifyName(textOf(w.name)) === slug,
        );
        setWorkshop((fallback as (Program & WorkshopItem)) || null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <Layout>
        <div className="workshops-page-wrapper" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.6)' }}>Loading workshop…</p>
        </div>
      </Layout>
    );
  }

  if (!workshop) {
    return (
      <Layout>
        <div className="workshops-page-wrapper" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: '120px 20px' }}>
          <h1 style={{ fontSize: 28, color: '#fff', textAlign: 'center' }}>Workshop Not Found</h1>
          <Link to="/workshops" className="wsh3-col__btn" style={{ textDecoration: 'none' }}>
            ← Back to Workshops
          </Link>
        </div>
      </Layout>
    );
  }

  const title = textOf(workshop.name, 'Dance Workshop');
  const description = textOf(
    workshop.description,
    'Join this intensive dance workshop with Garima Dance Productions.',
  );
  const style = workshop.category || workshop.danceStyle || workshop.DanceStyle || 'Workshop';
  const banner = workshop.workshopBanner || workshop.image || IMAGE_FALLBACK;
  const parsedDate = workshop.workshopDate ? new Date(workshop.workshopDate) : null;
  const dateLabel =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Dates TBA';
  const timeLabel = [workshop.workshopTime, workshop.workshopEndTime].filter(Boolean).join(' – ') || 'TBA';
  const priceLabel =
    typeof workshop.price === 'number'
      ? new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(workshop.price)
      : workshop.price || 'Free';
  const venueLabel = workshop.venue || 'Live Zoom & GDP Studio';
  const instructorLabel = workshop.instructorName || 'Garima & GDP Mentors';
  const rawHomeContent = homePage?.content || {};
  const homeContent = normalizeHomeContent(rawHomeContent);
  const youtubeShorts = homeContent.youtubeShorts.length
    ? homeContent.youtubeShorts
    : DEFAULT_ROUTINE_VIDEOS.map((video, index) => ({
        vid: '',
        ytId: video.ytId,
        title: video.title,
        views: video.views || '',
        likes: '',
        delay: index * 0.1,
      }));
  const youtubeChannel =
    typeof rawHomeContent.youtubeChannel === 'string'
      ? rawHomeContent.youtubeChannel
      : '@garimadanceproductions1146';
  const youtubeChannelUrl = resolveYoutubeChannelUrl(
    typeof rawHomeContent.youtubeChannelUrl === 'string'
      ? rawHomeContent.youtubeChannelUrl
      : undefined,
    DEFAULT_YOUTUBE_CHANNEL_URL,
  );
  const instagramHandle =
    typeof rawHomeContent.instagramHandle === 'string'
      ? rawHomeContent.instagramHandle
      : '@GarimadanceProductions';

  const highlights: string[] = Array.isArray(workshop.highlights) && workshop.highlights.length > 0
    ? workshop.highlights.map((h) => textOf(h as string | { en?: string })).filter(Boolean)
    : [
        'Step-by-step choreography breakdown suitable for all levels',
        'Live posture, musicality, and expression coaching',
        'Interactive Q&A and personalized feedback',
      ];

  const curriculum = Array.isArray(workshop.curriculum)
    ? workshop.curriculum
        .map((c) => ({
          title: textOf(c.title),
          description: textOf(c.description),
        }))
        .filter((c) => c.title || c.description)
    : [];

  const faqs = Array.isArray(workshop.faqs)
    ? workshop.faqs
        .map((f) => ({
          q: textOf(f.question),
          a: textOf(f.answer),
        }))
        .filter((f) => f.q || f.a)
    : [];

  const openBookEnquiry = () => {
    openEnquiry({
      purpose: 'workshop',
      topic: title,
      workshopId: /^[a-f\d]{24}$/i.test(String(workshop._id))
        ? String(workshop._id)
        : undefined,
    });
  };

  const whatsappHref = buildWhatsAppUrl(
    appSettings?.whatsappNumber || '917838416907',
    `Hi! I would like to join the "${title}" workshop (${dateLabel}).`,
  );

  return (
    <Layout>
      <SEO pageTitle={title} description={description} path={`/workshops/${slug}`} />
      <div className="workshops-page-wrapper wshd-page">
        <div className="container">
          <div style={{ marginBottom: 20 }}>
            <Link
              to="/workshops"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                color: 'rgba(255,255,255,0.7)',
                fontSize: 13,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              ← Back to Workshops
            </Link>
          </div>

          {/* Hero Landing */}
          <div className="wshd-hero-grid">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                <span className="wsh3-col__style">{style}</span>
                {workshop.level ? (
                  <span className="wsh3-col__style" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.14)', color: 'rgba(255,255,255,0.85)' }}>
                    {workshop.level}
                  </span>
                ) : null}
              </div>

              <h1 className="gradient-text" style={{ fontSize: 'clamp(28px, 4.4vw, 48px)', lineHeight: 1.15, marginBottom: 16 }}>
                {title}
              </h1>

              <p style={{ fontSize: 15.5, lineHeight: 1.7, color: 'rgba(255,255,255,0.75)', marginBottom: 24 }}>
                {description}
              </p>

              <div className="wshd-meta-grid">
                {[
                  { label: 'Date', value: dateLabel },
                  { label: 'Timing', value: timeLabel },
                  { label: 'Fee', value: priceLabel },
                  { label: 'Mentor', value: instructorLabel },
                  { label: 'Venue / Mode', value: venueLabel },
                ].map((meta) => (
                  <div key={meta.label} className="wshd-meta-card">
                    <div className="wshd-meta-label">{meta.label}</div>
                    <div className="wshd-meta-value">{meta.value}</div>
                  </div>
                ))}
              </div>

              <div className="wshd-actions-row">
                <button type="button" className="wsh3-col__btn" onClick={openBookEnquiry} style={{ padding: '13px 26px', fontSize: 13 }}>
                  Enquire Now
                </button>
                <ShareActions
                  title={title}
                  text={`Check out this GDP workshop: ${title}`}
                  path={`/workshops/${slug}`}
                  compact
                />
              </div>
            </motion.div>

            <motion.div
              className="wshd-hero-media"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55 }}
            >
              <img
                src={banner}
                alt={title}
                onError={(e) => {
                  e.currentTarget.src = IMAGE_FALLBACK;
                }}
              />
            </motion.div>
          </div>

          <YouTubeShortsSection
            shorts={youtubeShorts}
            channel={youtubeChannel}
            channelUrl={youtubeChannelUrl}
            sectionTitle={workshop.youtubeSectionTitle || workshopsPage.youtubeSectionTitle}
            sectionHighlight={workshop.youtubeSectionHighlight || workshopsPage.youtubeSectionHighlight}
            activeVideoId={activeVideoId}
            setActiveVideoId={setActiveVideoId}
          />

          {homeContent.instagramPosts.length > 0 && (
            <InstagramReelsSection
              reels={homeContent.instagramPosts}
              handle={instagramHandle}
              sectionTitle={workshop.instagramSectionTitle || workshopsPage.instagramSectionTitle}
              sectionHighlight={workshop.instagramSectionHighlight || workshopsPage.instagramSectionHighlight}
              activeVideoId={activeVideoId}
              setActiveVideoId={setActiveVideoId}
            />
          )}

          {/* Highlights */}
          <section className="wshd-section">
            <h2 className="wshd-section-title">
              What You&apos;ll <span className="gradient-text">Experience</span>
            </h2>
            <div className="wshd-cards-grid">
              {highlights.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '18px 20px',
                    borderRadius: 14,
                    background: '#0c0c0f',
                    border: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <span style={{ color: '#69c5f0', fontWeight: 700 }}>✓</span>
                  <span style={{ fontSize: 14, lineHeight: 1.55, color: 'rgba(255,255,255,0.86)' }}>{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Curriculum */}
          {curriculum.length > 0 && (
            <section style={{ marginBottom: 52 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 18, textTransform: 'uppercase' }}>
                Workshop <span className="gradient-text">Curriculum</span>
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                {curriculum.map((mod, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '20px',
                      borderRadius: 14,
                      background: '#0c0c0f',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#69c5f0', marginBottom: 6 }}>
                      SESSION {String(idx + 1).padStart(2, '0')}
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, color: '#fff' }}>{mod.title}</h3>
                    {mod.description ? (
                      <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'rgba(255,255,255,0.68)', margin: 0 }}>
                        {mod.description}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FAQs */}
          {faqs.length > 0 && (
            <section style={{ marginBottom: 52 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 18, textTransform: 'uppercase' }}>
                Frequently Asked <span className="gradient-text">Questions</span>
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={idx}
                      style={{
                        borderRadius: 12,
                        background: '#0c0c0f',
                        border: '1px solid rgba(255,255,255,0.08)',
                        overflow: 'hidden',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '16px 20px',
                          background: 'transparent',
                          border: 0,
                          color: '#fff',
                          fontWeight: 600,
                          fontSize: 14.5,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{faq.q}</span>
                        <span>{isOpen ? '−' : '+'}</span>
                      </button>
                      {isOpen && (
                        <div style={{ padding: '0 20px 16px', fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.72)' }}>
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Final CTA */}
          <section
            style={{
              padding: '36px 24px',
              borderRadius: 20,
              background: '#0c0c0f',
              border: '1px solid rgba(255,255,255,0.1)',
              textAlign: 'center',
            }}
          >
            <h2 style={{ fontSize: 'clamp(20px, 3vw, 28px)', fontWeight: 700, marginBottom: 10, textTransform: 'uppercase' }}>
              Ready to Join <span className="gradient-text">{title}</span>?
            </h2>
            <p style={{ fontSize: 14.5, color: 'rgba(255,255,255,0.68)', maxWidth: 520, margin: '0 auto 22px' }}>
              Reserve your seat now or chat with our team on WhatsApp for quick assistance.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14 }}>
              <button type="button" className="wsh3-col__btn" onClick={openBookEnquiry} style={{ padding: '13px 28px', fontSize: 13 }}>
                Reserve Your Spot
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="wsh3-col__zoom"
                style={{ padding: '12px 22px' }}
              >
                Chat on WhatsApp ↗
              </a>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default WorkshopDetail;
