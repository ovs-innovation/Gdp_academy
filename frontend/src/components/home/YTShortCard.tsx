import React, { useEffect, useRef, useState } from 'react';
import MediaPlayButton from './MediaPlayButton';
import { prefetchUrl, warmupMediaOrigins } from '../../utils/mediaWarmup';
import { usePauseOnScroll } from '../../hooks/usePauseOnScroll';
import IframeTouchShield from '../common/IframeTouchShield';

type Props = {
  ytId: string;
  title: string;
  views?: string;
  isPlaying: boolean;
  onPlay: () => void;
  onStop?: () => void;
};

const posterFill: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

function shouldMuteForSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /^((?!chrome|android).)*safari/i.test(ua);
  return isIOS || isSafari;
}

function buildEmbedUrl(ytId: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const params = new URLSearchParams({
    autoplay: '1',
    mute: shouldMuteForSafari() ? '1' : '0',
    loop: '1',
    playlist: ytId,
    controls: '1',
    modestbranding: '1',
    rel: '0',
    playsinline: '1',
    enablejsapi: '1',
    origin,
  });
  return `https://www.youtube-nocookie.com/embed/${ytId}?${params.toString()}`;
}

function posterUrl(ytId: string, kind: 'webp' | 'jpg'): string {
  if (kind === 'webp') return `https://i.ytimg.com/vi_webp/${ytId}/oar2.webp`;
  return `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
}

const YTShortCard: React.FC<Props> = ({ ytId, title, views, isPlaying, onPlay, onStop }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [thumbKind, setThumbKind] = useState<'webp' | 'jpg'>('webp');
  const [frameReady, setFrameReady] = useState(false);

  usePauseOnScroll(cardRef, isPlaying, () => onStop?.());

  useEffect(() => {
    setFrameReady(false);
    setThumbKind('webp');
  }, [ytId]);

  useEffect(() => {
    if (!isPlaying) setFrameReady(false);
  }, [isPlaying]);

  const warmUp = () => {
    warmupMediaOrigins();
    prefetchUrl(buildEmbedUrl(ytId));
  };

  const play = () => {
    warmUp();
    onPlay();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isPlaying) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    play();
  };

  return (
    <div
      ref={cardRef}
      className={`yt-short-card${isPlaying ? ' is-playing' : ''}`}
      role={isPlaying ? undefined : 'button'}
      tabIndex={isPlaying ? undefined : 0}
      aria-label={isPlaying ? undefined : `Play ${title || 'YouTube short'}`}
      onClick={isPlaying ? undefined : play}
      onKeyDown={onKeyDown}
      onPointerEnter={warmUp}
      onTouchStart={warmUp}
    >
      <div className="yt-short-iframe-wrapper" style={{ width: '100%', height: '100%', position: 'relative' }}>
        {(!isPlaying || !frameReady) && (
          <img
            src={posterUrl(ytId, thumbKind)}
            alt=""
            className="yt-short-iframe"
            loading="lazy"
            decoding="async"
            draggable={false}
            style={posterFill}
            onError={() => {
              if (thumbKind !== 'jpg') setThumbKind('jpg');
            }}
          />
        )}
        {isPlaying && (
          <>
            <iframe
              src={buildEmbedUrl(ytId)}
              className="yt-short-iframe"
              frameBorder="0"
              loading="eager"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              title={title}
              onLoad={() => setFrameReady(true)}
              style={{
                opacity: frameReady ? 1 : 0,
                transition: 'opacity 0.25s ease',
              }}
            />
            <IframeTouchShield resetKey={ytId} />
          </>
        )}
        {!isPlaying && (
          <>
            <div className="yt-short-overlay gdp-video-card-overlay" aria-hidden="true" />
            <MediaPlayButton size="md" />
          </>
        )}
        {isPlaying && !frameReady && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(109, 77, 255, 0.85)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(109, 77, 255, 0.6)',
              zIndex: 3,
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                border: '2px solid rgba(255,255,255,0.3)',
                borderTopColor: '#fff',
                borderRadius: '50%',
                animation: 'spin 0.6s linear infinite',
              }}
            />
          </div>
        )}
      </div>

      <div className="yt-shorts-ui">
        <div className="yt-shorts-bottom-info">
          <p className="yt-short-title">{title}</p>
          {views && <span className="yt-short-views">{views} views</span>}
        </div>
      </div>
    </div>
  );
};

export default YTShortCard;
