import React, { useEffect, useRef, useState } from 'react';
import MediaPlayButton from './MediaPlayButton';
import { usePauseOnScroll } from '../../hooks/usePauseOnScroll';

type Props = {
  src: string;
  isPlaying: boolean;
  onPlay: () => void;
  onStop?: () => void;
  title?: string;
  likes?: string;
  comments?: string;
  views?: string;
};

/** Native MP4 / Cloudinary video card (used when admin uploads a file instead of embed link). */
const DirectVideoCard: React.FC<Props> = ({
  src,
  isPlaying,
  onPlay,
  onStop,
  title,
  likes,
  comments,
  views,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPreloaded, setIsPreloaded] = useState(false);

  usePauseOnScroll(cardRef, isPlaying, () => onStop?.());

  const warmUp = () => {
    if (!isPreloaded) {
      setIsPreloaded(true);
      const video = videoRef.current;
      if (video && video.preload !== 'auto') {
        video.preload = 'auto';
      }
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.preload = 'auto';
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Fallback to muted playback if browser restricts unmuted autoplay
          video.muted = true;
          video.play().catch(() => {});
        });
      }
    } else {
      video.pause();
    }
  }, [isPlaying, src]);

  const handleClick = () => {
    if (isPlaying) return;
    const video = videoRef.current;
    if (video) {
      video.preload = 'auto';
      // Trigger play directly in user event tick
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          video.muted = true;
          video.play().catch(() => {});
        });
      }
    }
    onPlay();
  };

  return (
    <div
      ref={cardRef}
      className="yt-short-card"
      onClick={handleClick}
      onPointerEnter={warmUp}
      onTouchStart={warmUp}
      role={isPlaying ? undefined : 'button'}
      tabIndex={isPlaying ? undefined : 0}
      aria-label={isPlaying ? undefined : `Play ${title || 'video'}`}
      onKeyDown={(e) => {
        if (isPlaying) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <div
        className="yt-short-iframe-wrapper"
        style={{ width: '100%', height: '100%', position: 'relative' }}
      >
        <video
          ref={videoRef}
          src={src}
          className="yt-short-iframe"
          muted={!isPlaying}
          loop
          playsInline
          controls={isPlaying}
          preload={isPreloaded ? 'auto' : 'metadata'}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {!isPlaying && (
          <>
            <div className="yt-short-overlay gdp-video-card-overlay" aria-hidden="true" />
            <MediaPlayButton size="md" />
          </>
        )}
      </div>

      {(title || likes || comments || views) && (
        <div className="yt-shorts-ui">
          <div className="yt-shorts-bottom-info">
            {title && <p className="yt-short-title">{title}</p>}
            {views && <span className="yt-short-views">{views} views</span>}
            {(likes || comments) && (
              <span className="yt-short-views">
                {[likes && `${likes} likes`, comments && `${comments} comments`]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DirectVideoCard;
