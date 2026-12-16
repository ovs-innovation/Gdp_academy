import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Layout from '../components/layout/Layout';
import { useEnquiryPopup } from '../contexts/EnquiryPopupContext';
import { AnimatePresence, motion } from 'framer-motion';
import { fetchWorkshops } from '../services/programService';
import WorkshopCard, { defaultWorkshops, type WorkshopItem } from '../components/workshops/WorkshopCard';
import WorkshopsLanding from '../components/workshops/WorkshopsLanding';
import { usePageContent } from '../hooks/usePageContent';
import { normalizeWorkshopsPageContent } from '../lib/workshopsPageCms';
import SEO from '../components/SEO';
import '../styles/workshops.css';

const Workshops: React.FC = () => {
  const { openEnquiry } = useEnquiryPopup();
  const { content } = usePageContent('workshops');
  const page = normalizeWorkshopsPageContent(content as Record<string, unknown>);
  const [workshopsList, setWorkshopsList] = useState<WorkshopItem[]>(defaultWorkshops);
  const [loading, setLoading] = useState(true);
  const [selectedStyle, setSelectedStyle] = useState<string>('All');
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    fetchWorkshops({ status: 'active' })
      .then((data: any) => {
        const list: WorkshopItem[] = data.Programs || data.courses || data.programs || [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const upcoming = list.filter((w) => {
          if (!w.workshopDate) return true;
          const d = new Date(w.workshopDate);
          return Number.isNaN(d.getTime()) || d >= today;
        });
        if (upcoming.length > 0) setWorkshopsList(upcoming);
      })
      .catch((err) => console.error('Error loading workshops:', err))
      .finally(() => setLoading(false));
  }, []);

  const styleFilters = useMemo(() => {
    const styles = Array.from(
      new Set(
        workshopsList
          .map((w) => (w.danceStyle || w.DanceStyle || '').trim())
          .filter(Boolean),
      ),
    );
    return ['All', ...styles];
  }, [workshopsList]);

  useEffect(() => {
    if (!styleFilters.includes(selectedStyle)) {
      setSelectedStyle('All');
    }
  }, [styleFilters, selectedStyle]);

  const filteredWorkshops = useMemo(() => {
    if (selectedStyle === 'All') return workshopsList;
    return workshopsList.filter(
      (w) => (w.danceStyle || w.DanceStyle || '').trim().toLowerCase() === selectedStyle.toLowerCase(),
    );
  }, [workshopsList, selectedStyle]);

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    const id = window.requestAnimationFrame(updateScrollButtons);
    window.addEventListener('resize', updateScrollButtons);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [filteredWorkshops, updateScrollButtons]);

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>('.wsh3-col');
    const step = firstCard ? firstCard.offsetWidth : Math.max(el.clientWidth * 0.5, 280);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <Layout>
      <SEO
        pageTitle="Dance Workshops"
        description={page.featuredDescription || 'Join intensive dance workshops at Garima Dance Productions.'}
        path="/workshops"
      />

      <WorkshopsLanding content={page}>
        <section id="workshop-list" className="wsh3-upcoming section-padding">
          <div className="container wsh3-upcoming__container">
            <header className="wsh3-upcoming__header">
              <div className="wsh3-upcoming__spacer" aria-hidden="true" />

              <motion.h2
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                className="wsh3-upcoming__title"
              >
                {page.listSectionTitle} {page.listSectionHighlight}
              </motion.h2>

              <div className="wsh3-upcoming__nav" aria-label="Scroll workshops">
                <button
                  type="button"
                  className={`wsh3-arrow-btn${canPrev ? ' is-active' : ''}`}
                  onClick={() => scrollTrack(-1)}
                  disabled={!canPrev}
                  aria-label="Previous workshops"
                >
                  &larr;
                </button>
                <button
                  type="button"
                  className={`wsh3-arrow-btn${canNext ? ' is-active' : ''}`}
                  onClick={() => scrollTrack(1)}
                  disabled={!canNext}
                  aria-label="Next workshops"
                >
                  &rarr;
                </button>
              </div>
            </header>

            {styleFilters.length > 2 && (
              <div className="wsh3-filter-row">
                <div className="wsh3-filter-dock" role="tablist" aria-label="Filter workshops by dance style">
                  {styleFilters.map((style) => {
                    const active = selectedStyle === style;
                    return (
                      <button
                        key={style}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`wsh3-filter-pill${active ? ' is-active' : ''}`}
                        onClick={() => setSelectedStyle(style)}
                      >
                        {active && (
                          <motion.span
                            layoutId="wsh3FilterPill"
                            className="wsh3-filter-pill__bg"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          />
                        )}
                        <span className="wsh3-filter-pill__label">{style}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {loading && <div className="wsh3-upcoming__status">Loading live sessions…</div>}

            <div
              ref={trackRef}
              className="wsh3-track"
              onScroll={updateScrollButtons}
            >
              <AnimatePresence mode="popLayout">
                {filteredWorkshops.map((workshop, i) => (
                  <WorkshopCard
                    key={workshop._id || workshop.id || `${workshop.name}-${i}`}
                    workshop={workshop}
                    index={i}
                  />
                ))}
              </AnimatePresence>
            </div>

            {!loading && filteredWorkshops.length === 0 && (
              <div className="wsh3-upcoming__empty">
                <h3>No workshops scheduled right now</h3>
                <p>Contact us to know about the next live session.</p>
                <button
                  type="button"
                  className="wsh3-col__btn"
                  onClick={() => openEnquiry({ purpose: 'service', topic: 'the next workshop' })}
                >
                  Contact GDP Studio
                </button>
              </div>
            )}
          </div>
        </section>
      </WorkshopsLanding>
    </Layout>
  );
};

export default Workshops;
