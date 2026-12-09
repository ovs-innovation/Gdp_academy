import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { prefetchUrl, warmupMediaOrigins } from '../../utils/mediaWarmup';
import { usePauseOnScroll } from '../../hooks/usePauseOnScroll';
import IframeTouchShield from '../common/IframeTouchShield';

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
  onStopVideo?: (id: string) => void;
};

type CardProps = {
  vid: ServiceVideoItem;
  idx: number;
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  onWarmup: (ytId: string) => void;
};

const ServiceVideoCard: React.FC<CardProps> = ({
  vid,
  idx,
  isPlaying,
  onPlay,
  onStop,
  onWarmup,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [posterKind, setPosterKind] = useState<'oar2' | 'maxres' | 'hq'>('oar2');

  useEffect(() => {
    if (!isPlaying) setIsReady(false);
  }, [isPlaying]);

  useEffect(() => {
    setPosterKind('oar2');
  }, [vid.ytId]);

  usePauseOnScroll(cardRef, isPlaying, onStop);

  const poster =
    posterKind === 'oar2'
      ? `https://i.ytimg.com/vi_webp/${vid.ytId}/oar2.webp`
      : posterKind === 'maxres'
        ? `https://i.ytimg.com/vi/${vid.ytId}/maxresdefault.jpg`
        : `https://i.ytimg.com/vi/${vid.ytId}/hqdefault.jpg`;

  return (
    <motion.div
      ref={cardRef}
      className={`svcd-video-card${isPlaying ? ' is-playing' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: idx * 0.06 }}
      onPointerEnter={() => onWarmup(vid.ytId)}
      onTouchStart={() => onWarmup(vid.ytId)}
    >
      <div className="svcd-video-media-wrap">
        {(!isPlaying || !isReady) && (
          <img
            src={poster}
            alt={vid.title}
            className="svcd-video-poster"
            loading="lazy"
            decoding="async"
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth <= 120) {
                setPosterKind((prev) =>
                  prev === 'oar2' ? 'maxres' : prev === 'maxres' ? 'hq' : 'hq',
                );
              }
            }}
            onError={() => {
              setPosterKind((prev) =>
                prev === 'oar2' ? 'maxres' : prev === 'maxres' ? 'hq' : 'hq',
              );
            }}
          />
        )}

        {isPlaying && (
          <>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${vid.ytId}?autoplay=1&mute=${
                typeof navigator !== 'undefined' &&
                (/iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
                  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
                  /^((?!chrome|android).)*safari/i.test(navigator.userAgent || ''))
                  ? 1
                  : 0
              }&playsinline=1&rel=0&modestbranding=1&enablejsapi=1`}
              title={vid.title}
              className="svcd-video-iframe"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              loading="eager"
              onLoad={() => setIsReady(true)}
            />
            <IframeTouchShield resetKey={vid.ytId} />
          </>
        )}

        {isPlaying && !isReady && (
          <div className="svcd-video-spinner-overlay">
            <span className="svcd-video-spinner" />
          </div>
        )}

        {!isPlaying && (
          <button
            type="button"
            className="svcd-video-play-hit"
            onClick={() => {
              onWarmup(vid.ytId);
              onPlay();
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
      </div>
    </motion.div>
  );
};

const ServiceVideoSection: React.FC<Props> = ({
  badge,
  title,
  subtitle,
  videos,
  activeVideoId,
  onPlayVideo,
  onStopVideo,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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
            {videos.map((vid, idx) => (
              <ServiceVideoCard
                key={vid.id || idx}
                vid={vid}
                idx={idx}
                isPlaying={activeVideoId === vid.id}
                onPlay={() => onPlayVideo(vid.id)}
                onStop={() => onStopVideo?.(vid.id)}
                onWarmup={handleWarmup}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServiceVideoSection;
