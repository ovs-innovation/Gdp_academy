import React, { useEffect, useState } from "react";

type Props = {
  /** Changing this value (e.g. when playback stops/restarts) resets the shield to scroll-safe mode */
  resetKey?: string | boolean | number;
};

/**
 * On touch devices (`pointer: coarse`), cross-origin iframes (YouTube / Instagram)
 * capture touch drags and block vertical page scrolling. This transparent overlay
 * preserves native pan-x / pan-y scrolling over playing iframes; tapping it once
 * unlocks direct iframe controls until playback stops or the user taps Pause/Scroll.
 * Hidden on desktop mouse pointers via `.gdp-iframe-touch-shield`.
 */
const IframeTouchShield: React.FC<Props> = ({ resetKey }) => {
  const [controlsUnlocked, setControlsUnlocked] = useState(false);

  useEffect(() => {
    setControlsUnlocked(false);
  }, [resetKey]);

  if (controlsUnlocked) {
    return (
      <button
        type="button"
        className="gdp-iframe-lock-scroll-btn"
        onClick={(e) => {
          e.stopPropagation();
          setControlsUnlocked(false);
        }}
        aria-label="Re-enable page scrolling over video"
      >
        Scroll Mode
      </button>
    );
  }

  return (
    <div
      className="gdp-iframe-touch-shield"
      role="button"
      tabIndex={-1}
      aria-label="Tap for video controls, drag to scroll"
      onClick={(e) => {
        e.stopPropagation();
        setControlsUnlocked(true);
      }}
    />
  );
};

export default IframeTouchShield;
