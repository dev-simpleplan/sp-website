"use client";

import { useEffect, useRef, useState } from "react";
import "../lib/axiosRetry";
import { getLoaderState, subscribeLoader } from "./loaderStore";

// ONE loader: the intro clip, shown once per visit (browser session) on the
// first page load.
//
// The clip (3.03s) has two parts:
//   0.0s -> LOAD_END_S  "loading… 0% -> 100%"
//   LOAD_END_S -> end   "simpleplan" zoom-in outro (plays only at the very end)
// The 0-100% part is synced with how loaded the site really is:
//   - never faster than the clip's natural pace (1x)
//   - while data/network is still pending it crawls and parks at ~90-97%
//   - the moment everything is ready it runs up to 100%, then the outro plays
//     at normal speed and the overlay fades out.
//
// Later page loads / navigations get nothing at all (no video, no cover).
const SEEN_KEY = "sp_loader_seen";
const SRC = "/videos/loader.mp4";
const LOAD_END_S = 2.0; // clip time at which "loading…" reads 100%
const FADE_MS = 400;

const HOLD = 0.9; // share of the 0-100% part reachable while not ready
const TAIL = 0.07; // extra slow crawl while waiting (asymptotic) -> ~97%
const MAX_RATE = 3;
const MIN_RATE = 0.1;

export default function LoaderHost() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [session, setSession] = useState(0);
  const videoRef = useRef(null);
  const wantedRef = useRef(false); // a page is fetching data
  const loadedRef = useRef(false); // window load fired
  const visibleRef = useRef(true);
  const fadingRef = useRef(false);
  const startRef = useRef(0);
  const failedRef = useRef(false);
  const timerRef = useRef(null);
  const seenRef = useRef(false);

  useEffect(() => {
    startRef.current = performance.now();
    wantedRef.current = getLoaderState().wanted;

    try {
      seenRef.current = !!sessionStorage.getItem(SEEN_KEY);
    } catch {}

    if (seenRef.current) {
      // Not the first page of this visit: the intro already played. (CSS has
      // already hidden the server-rendered overlay from first paint.)
      visibleRef.current = false;
      setVisible(false);
      return;
    }

    const onLoad = () => {
      loadedRef.current = true;
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    const unsub = subscribeLoader(({ wanted }) => {
      wantedRef.current = wanted;
    });

    return () => {
      unsub();
      window.removeEventListener("load", onLoad);
      clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    let raf;

    const hideAfter = (fadeMs) => {
      if (fadingRef.current) return;
      fadingRef.current = true;
      setFading(true);
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      timerRef.current = setTimeout(() => {
        seenRef.current = true;
        visibleRef.current = false;
        fadingRef.current = false;
        setVisible(false);
        setFading(false);
      }, fadeMs);
    };

    // ---- intro clip ----
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
    let lastT = performance.now();
    let lastDesired = 0;
    let positioned = false;
    let outroStart = null; // wall-clock when the outro began
    const LOAD_MS = LOAD_END_S * 1000;

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (fadingRef.current) return;

      const t = now - startRef.current;
      const ready = !wantedRef.current && loadedRef.current;
      const base = Math.min(t / LOAD_MS, 1); // natural 1x pace for the 0-100% part

      if (v.error) {
        if (ready && t >= LOAD_MS + 1000) hideAfter(FADE_MS);
        return;
      }

      const dur = v.duration;
      if (!dur || !isFinite(dur)) return;

      // Where the clip should be right now.
      let desired;
      if (outroStart !== null) {
        // outro: plain 1x playback to the end
        desired = Math.min(LOAD_END_S + (now - outroStart) / 1000, dur);
      } else {
        let p; // 0..1 of the "loading" part
        if (ready) p = base;
        else p = base * HOLD + (t > LOAD_MS ? TAIL * (1 - Math.exp(-(t - LOAD_MS) / 8000)) : 0);
        desired = p * LOAD_END_S;
        // Ready, minimum time passed and the 0-100% part is on screen: go.
        if (ready && base >= 1 && v.currentTime >= LOAD_END_S - 0.04) {
          outroStart = now - Math.max(0, (v.currentTime - LOAD_END_S) * 1000);
        }
      }

      if (!positioned) {
        positioned = true;
        lastDesired = desired;
        v.currentTime = Math.min(desired, dur - 0.01);
        return;
      }

      // Autoplay refused by the browser: scrub the frame instead of playing.
      if (failedRef.current) {
        v.currentTime = Math.min(desired, dur - 0.01);
        if (outroStart !== null && v.currentTime >= dur - 0.05) hideAfter(FADE_MS);
        return;
      }

      const dt = Math.max((now - lastT) / 1000, 0.001);
      const feedForward = (desired - lastDesired) / dt;
      lastT = now;
      lastDesired = desired;

      const diff = desired - v.currentTime;
      if (diff > 0.01) {
        const rate = Math.min(Math.max(feedForward + diff * 4, MIN_RATE), MAX_RATE);
        v.playbackRate = rate;
        if (v.paused) {
          v.play().catch((err) => {
            // AbortError = our own pause() interrupted the play(); not a failure.
            if (err?.name === "NotAllowedError") failedRef.current = true;
          });
        }
      } else if (!v.paused) {
        v.pause();
      }

      if (outroStart !== null && (v.ended || v.currentTime >= dur - 0.05)) {
        hideAfter(FADE_MS);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, session]);

  if (!visible) return null;

  return (
    <div
      className={`loading${fading ? " loadingFade" : ""}`}
      data-mode="full"
      style={fading ? { transitionDuration: `${FADE_MS}ms` } : undefined}
    >
      <video
        ref={videoRef}
        className="loadingVideo"
        src={SRC}
        muted
        playsInline
        preload="auto"
        onError={() => {
          failedRef.current = true;
        }}
      />
    </div>
  );
}
