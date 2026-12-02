import React, { useEffect, useMemo, useState } from 'react';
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

  useEffect(() => {
    fetchWorkshops({ status: 'active' })
      .then((data: any) => {
        const list = data.Programs || data.courses || data.programs || [];
        if (list?.length > 0) setWorkshopsList(list);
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

  return (
    <Layout>
      <SEO
        pageTitle="Dance Workshops"
        description={page.featuredDescription || 'Join intensive dance workshops at Garima Dance Productions.'}
        path="/workshops"
      />

      <WorkshopsLanding content={page}>
        <section id="workshop-list" className="wsh2-schedule section-padding">
          <div className="container">
            <header className="wsh2-schedule__header">
              <div className="wsh2-schedule__title-col">
                <div className="wsh2-eyebrow">
                  <span className="wsh2-eyebrow__line" aria-hidden="true" />
                  <span>EVENT PASSES &amp; SCHEDULE</span>
                </div>
                <motion.h2
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="wsh2-section-heading"
                >
                  {page.listSectionTitle}{' '}
                  <span className="gradient-text">{page.listSectionHighlight}</span>
                </motion.h2>
                <p className="wsh2-schedule__sub">{page.listSectionSubtitle}</p>
              </div>

              {styleFilters.length > 2 && (
                <div className="wsh2-filter-dock" role="tablist" aria-label="Filter workshops by dance style">
                  {styleFilters.map((style) => {
                    const active = selectedStyle === style;
                    return (
                      <button
                        key={style}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`wsh2-filter-pill${active ? ' is-active' : ''}`}
                        onClick={() => setSelectedStyle(style)}
                      >
                        {active && (
                          <motion.span
                            layoutId="wsh2FilterPill"
                            className="wsh2-filter-pill__bg"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          />
                        )}
                        <span className="wsh2-filter-pill__label">{style}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </header>

            {loading && <div className="wsh2-schedule__status">Loading live sessions…</div>}

            <motion.div layout className="wsh2-tickets-list">
              <AnimatePresence mode="popLayout">
                {filteredWorkshops.map((workshop, i) => (
                  <WorkshopCard
                    key={workshop._id || workshop.id || `${workshop.name}-${i}`}
                    workshop={workshop}
                    index={i}
                  />
                ))}
              </AnimatePresence>
            </motion.div>

            {!loading && filteredWorkshops.length === 0 && (
              <div className="wsh2-schedule__empty">
                <h3>No workshops scheduled right now</h3>
                <p>Contact us to know about the next live session.</p>
                <button
                  type="button"
                  className="wsh2-primary-btn"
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
