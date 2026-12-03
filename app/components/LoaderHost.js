"use client";

import { useEffect, useRef, useState } from "react";
import "../lib/axiosRetry";
import { getLoaderState, subscribeLoader } from "./loaderStore";

const MIN_VISIBLE_MS = 3000;

// Full-screen loader video, rendered from the very first server HTML so the
// site is never visible before it. It stays up for at least MIN_VISIBLE_MS,
// until no page is waiting on its API data (<Loader /> mounted), and until the
// current play of the clip has ended. If data is still loading when the clip
// ends, the clip replays.
export default function LoaderHost() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const videoRef = useRef(null);
  const wantedRef = useRef(false);
  const visibleRef = useRef(true);
  const clipDoneRef = useRef(false);
  const shownAtRef = useRef(0);
  const timerRef = useRef(null);
  const firstShowRef = useRef(true);

  const tryHide = () => {
    if (!visibleRef.current || wantedRef.current || !clipDoneRef.current) return;
    const wait = MIN_VISIBLE_MS - (Date.now() - shownAtRef.current);
    clearTimeout(timerRef.current);
    if (wait > 0) {
      timerRef.current = setTimeout(tryHide, wait);
      return;
    }
    setFading(true);
    timerRef.current = setTimeout(() => {
      visibleRef.current = false;
      setVisible(false);
      setFading(false);
    }, 400);
  };

  useEffect(() => {
    shownAtRef.current = Date.now();

    const onChange = ({ wanted }) => {
      wantedRef.current = wanted;
      if (wanted) {
        clearTimeout(timerRef.current);
        setFading(false);
        if (!visibleRef.current) {
          visibleRef.current = true;
          clipDoneRef.current = false;
          shownAtRef.current = Date.now();
          setVisible(true);
        }
      } else {
        tryHide();
      }
    };

    wantedRef.current = getLoaderState().wanted;
    const unsub = subscribeLoader(onChange);
    // Initial (server-rendered) overlay: the clip may already be playing/ended.
    const v = videoRef.current;
    if (v && v.ended) clipDoneRef.current = true;
    tryHide();
    return () => {
      unsub();
      clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!visible || !videoRef.current) return;
    if (firstShowRef.current) {
      // First paint: let the autoplaying server-rendered clip continue.
      firstShowRef.current = false;
      videoRef.current.play().catch(() => {
        clipDoneRef.current = true;
        tryHide();
      });
      return;
    }
    videoRef.current.currentTime = 0;
    videoRef.current.play().catch(() => {
      clipDoneRef.current = true;
      tryHide();
    });
  }, [visible]);

  const handleEnded = () => {
    if (wantedRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    } else {
      clipDoneRef.current = true;
      tryHide();
    }
  };

  if (!visible) return null;

  return (
    <div className={`loading${fading ? " loadingFade" : ""}`}>
      <video
        ref={videoRef}
        className="loadingVideo"
        src="/videos/loader.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={handleEnded}
      />
    </div>
  );
}
