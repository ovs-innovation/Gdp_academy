import React from 'react';
import MediaPlayButton from './MediaPlayButton';
import { warmupMediaOrigins } from '../../utils/mediaWarmup';

type Props = {
  reelId: string;
  isPlaying: boolean;
  onPlay: () => void;
};

const InstaReelCard: React.FC<Props> = ({ reelId, isPlaying, onPlay }) => {
  const warmUp = () => {
    warmupMediaOrigins();
  };

  return (
    <div
      className="yt-short-card"
      onClick={onPlay}
      onPointerEnter={warmUp}
      onTouchStart={warmUp}
      role="button"
      tabIndex={0}
      aria-label={`Play Instagram reel ${reelId}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPlay();
        }
      }}
    >
      <div className="yt-short-iframe-wrapper" style={{ width: '100%', height: '100%', position: 'relative' }}>
        <iframe
          // Stable key so the iframe is never destroyed/reloaded on click!
          key={reelId}
          src={`https://www.instagram.com/p/${reelId}/embed/`}
          className="yt-short-iframe"
          frameBorder="0"
          scrolling="no"
          loading="lazy"
          allowTransparency={true}
          allow="encrypted-media; autoplay"
          title={`Instagram reel ${reelId}`}
        />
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
