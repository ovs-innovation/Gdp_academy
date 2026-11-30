import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { prefetchUrl, warmupMediaOrigins } from '../../utils/mediaWarmup';

export type ServiceVideoItem = {
  id: string;
  ytId: string;
  title: string;
  tag?: string;
  duration?: string;
  views?: string;
};

type Props = {
  badge: string;
  title: string;
  subtitle?: string;
  videos: ServiceVideoItem[];
  activeVideoId: string | null;
  onPlayVideo: (id: string) => void;
};

const ServiceVideoSection: React.FC<Props> = ({
  badge,
  title,
  subtitle,
  videos,
  activeVideoId,
  onPlayVideo,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [readyFrames, setReadyFrames] = useState<Record<string, boolean>>({});

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const offset = direction === 'left' ? -320 : 320;
    scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleWarmup = (ytId: string) => {
    warmupMediaOrigins();
    prefetchUrl(`https://www.youtube-nocookie.com/embed/${ytId}`);
  };

  if (!videos || videos.length === 0) return null;

  return (
    <section className="svcd-video-section section-padding">
      <div className="container">
        <div className="svcd-video-section-header">
          <div className="svcd-video-header-text">
            <span className="svcd-section-badge">{badge}</span>
            <h2 className="svcd-section-title">{title}</h2>
            {subtitle ? <p className="svcd-video-section-desc">{subtitle}</p> : null}
          </div>

          <div className="svcd-video-nav-arrows">
            <button
              type="button"
              className="svcd-video-arrow svcd-video-arrow--left"
              onClick={() => scroll('left')}
              aria-label="Previous videos"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="svcd-video-arrow svcd-video-arrow--right"
              onClick={() => scroll('right')}
              aria-label="Next videos"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        <div className="svcd-video-carousel-wrapper">
          <div className="svcd-video-track" ref={scrollContainerRef}>
            {videos.map((vid, idx) => {
              const isPlaying = activeVideoId === vid.id;
              const isReady = Boolean(readyFrames[vid.id]);
              const poster = `https://i.ytimg.com/vi/${vid.ytId}/hqdefault.jpg`;

              return (
                <motion.div
                  key={vid.id || idx}
                  className={`svcd-video-card${isPlaying ? ' is-playing' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  onPointerEnter={() => handleWarmup(vid.ytId)}
                  onTouchStart={() => handleWarmup(vid.ytId)}
                >
                  <div className="svcd-video-media-wrap">
                    {/* Poster Thumbnail Image */}
                    {(!isPlaying || !isReady) && (
                      <img
                        src={poster}
                        alt={vid.title}
                        className="svcd-video-poster"
                        loading="lazy"
                        decoding="async"
                      />
                    )}

                    {/* Playing YouTube Iframe */}
                    {isPlaying && (
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${vid.ytId}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1`}
                        title={vid.title}
                        className="svcd-video-iframe"
                        allow="autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                        loading="eager"
                        onLoad={() =>
                          setReadyFrames((prev) => ({ ...prev, [vid.id]: true }))
                        }
                      />
                    )}

                    {/* Loading Spinner */}
                    {isPlaying && !isReady && (
                      <div className="svcd-video-spinner-overlay">
                        <span className="svcd-video-spinner" />
                      </div>
                    )}

                    {/* Overlay with Play Button & Tag */}
                    {!isPlaying && (
                      <button
                        type="button"
                        className="svcd-video-play-hit"
                        onClick={() => {
                          handleWarmup(vid.ytId);
                          onPlayVideo(vid.id);
                        }}
                        aria-label={`Play ${vid.title}`}
                      >
                        <div className="svcd-video-overlay-gradient" />
                        <span className="svcd-video-play-circle">
                          <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
                            <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11.04-6.86a1 1 0 0 0 0-1.72L9.5 4.28A1 1 0 0 0 8 5.14z" />
                          </svg>
                        </span>
                      </button>
                    )}

                    {vid.tag ? <span className="svcd-video-tag">{vid.tag}</span> : null}
                    {vid.duration ? <span className="svcd-video-duration">{vid.duration}</span> : null}
                  </div>

                  <div className="svcd-video-info">
                    <h3 className="svcd-video-title">{vid.title}</h3>
                    {vid.views ? <span className="svcd-video-views">{vid.views}</span> : null}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServiceVideoSection;
