import React, { useEffect, useRef, useState } from 'react';
import MediaPlayButton from './MediaPlayButton';
import { warmupMediaOrigins } from '../../utils/mediaWarmup';
import { usePauseOnScroll } from '../../hooks/usePauseOnScroll';
import IframeTouchShield from '../common/IframeTouchShield';

type Props = {
  reelId: string;
  isPlaying: boolean;
  onPlay: () => void;
  onStop?: () => void;
};

const InstaReelCard: React.FC<Props> = ({ reelId, isPlaying, onPlay, onStop }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const wasPlayingRef = useRef(false);
  const [embedNonce, setEmbedNonce] = useState(0);

  useEffect(() => {
    if (wasPlayingRef.current && !isPlaying) {
      // Reset the Instagram iframe when stopped/paused so audio/video stops completely
      setEmbedNonce((n) => n + 1);
    }
    wasPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    wasPlayingRef.current = false;
    setEmbedNonce(0);
  }, [reelId]);

  usePauseOnScroll(cardRef, isPlaying, () => onStop?.());

  const warmUp = () => {
    warmupMediaOrigins();
  };

  return (
    <div
      ref={cardRef}
      className={`yt-short-card${isPlaying ? ' is-playing' : ''}`}
      onClick={isPlaying ? undefined : onPlay}
      onPointerEnter={warmUp}
      onTouchStart={warmUp}
      role={isPlaying ? undefined : 'button'}
      tabIndex={isPlaying ? undefined : 0}
      aria-label={isPlaying ? undefined : `Play Instagram reel ${reelId}`}
      onKeyDown={(e) => {
        if (isPlaying) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPlay();
        }
      }}
    >
      <div className="yt-short-iframe-wrapper" style={{ width: '100%', height: '100%', position: 'relative' }}>
        <iframe
          // Keep stable while playing; only reset when stopping a playing reel
          key={`${reelId}-${embedNonce}`}
          src={`https://www.instagram.com/p/${reelId}/embed/`}
          className="yt-short-iframe"
          frameBorder="0"
          scrolling="no"
          loading="lazy"
          allowTransparency={true}
          allow="encrypted-media; autoplay"
          title={`Instagram reel ${reelId}`}
        />
        {isPlaying && <IframeTouchShield resetKey={`${reelId}-${embedNonce}`} />}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            opacity: isPlaying ? 0 : 1,
            pointerEvents: isPlaying ? 'none' : 'auto',
            transition: 'opacity 0.3s ease',
          }}
        >
          <div className="yt-short-overlay gdp-video-card-overlay" aria-hidden="true" />
          <MediaPlayButton size="md" />
        </div>
      </div>
    </div>
  );
};

export default InstaReelCard;
