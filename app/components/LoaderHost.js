"use client";

import { useEffect, useRef, useState } from "react";
import "../lib/axiosRetry";
import { getLoaderState, subscribeLoader } from "./loaderStore";

// Two loaders, each a 0 -> 100% clip that plays ONCE; its position follows how
// loaded the site really is (never faster than minMs, parks near the end while
// data/network is pending, reaches 100% only when ready, then fades):
//   "full" - the intro clip, shown once per visit (browser session).
//   "fast" - the short clip for every later page load. Clicking a link does
//            nothing special in the old page; the clip starts in the NEW
//            document from its first paint (frame 0 is black, so the
//            server-rendered cover hands over seamlessly) and plays through
//            exactly once - no restart, no empty API-less shell.
const SEEN_KEY = "sp_loader_seen";
const MODES = {
  full: { src: "/videos/loader.mp4", minMs: 3000, fadeMs: 400 },
  fast: { src: "/videos/loader-fast.mp4", minMs: 1500, fadeMs: 350 },
};

const HOLD = 0.9; // share of the clip reachable on the MIN_MS timeline while not ready
const TAIL = 0.07; // extra slow crawl while waiting, asymptotic
const MAX_RATE = 3;
const MIN_RATE = 0.1;

export default function LoaderHost() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [session, setSession] = useState(0);
  const [mode, setMode] = useState("full");
  const [mounted, setMounted] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const videoRef = useRef(null);
  const wantedRef = useRef(false); // a page is fetching data
  const loadedRef = useRef(false); // window load fired
  const visibleRef = useRef(true);
  const fadingRef = useRef(false);
  const startRef = useRef(0);
  const failedRef = useRef(false);
  const timerRef = useRef(null);
  const seenRef = useRef(false);
  const modeRef = useRef("full");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true); // only now start downloading the clip (not in the SSR HTML)
    startRef.current = performance.now();
    wantedRef.current = getLoaderState().wanted;

    try {
      seenRef.current = !!sessionStorage.getItem(SEEN_KEY);
    } catch {}

    const show = (animate = false) => {
      clearTimeout(timerRef.current);
      fadingRef.current = false;
      visibleRef.current = true;
      failedRef.current = false;
      startRef.current = performance.now();
      modeRef.current = seenRef.current ? "fast" : "full";
      setMode(modeRef.current);
      setFading(false);
      setAnimateIn(animate); // fade in only over a live page (client-side nav)
      setVisible(true);
      setSession((n) => n + 1);
    };

    if (seenRef.current) {
      // Not the first page of this visit: the server-rendered overlay is
      // already a black cover; play the short clip on top of it from 0.
      show(false);
    }

    const onLoad = () => {
      loadedRef.current = true;
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    const unsub = subscribeLoader(({ wanted }) => {
      wantedRef.current = wanted;
      // Client-side navigation to a page that fetches data: cover it again.
      if (wanted && (!visibleRef.current || fadingRef.current)) show(true);
    });

    return () => {
      unsub();
      window.removeEventListener("load", onLoad);
      clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const m = modeRef.current;
    let raf;

    const hideAfter = (fadeMs, markSeen) => {
      if (fadingRef.current) return;
      fadingRef.current = true;
      setFading(true);
      if (markSeen) {
        try {
          sessionStorage.setItem(SEEN_KEY, "1");
        } catch {}
      }
      timerRef.current = setTimeout(() => {
        seenRef.current = true;
        modeRef.current = "fast";
        setMode("fast");
        visibleRef.current = false;
        fadingRef.current = false;
        setVisible(false);
        setFading(false);
      }, fadeMs);
    };

    // ---- drive the clip from the real load progress ----
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
    let lastT = performance.now();
    let lastDesired = 0;
    let positioned = false;
    const { minMs: MIN_MS, fadeMs } = MODES[m];

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (fadingRef.current) return;

      const t = now - startRef.current;
      const ready = !wantedRef.current && loadedRef.current;
      const base = Math.min(t / MIN_MS, 1);

      if (v.error) {
        if (ready && base >= 1) hideAfter(fadeMs, m === "full");
        return;
      }

      const dur = v.duration;
      if (!dur || !isFinite(dur)) return;

      let p;
      if (ready) p = base;
      else p = base * HOLD + (t > MIN_MS ? TAIL * (1 - Math.exp(-(t - MIN_MS) / 8000)) : 0);
      if (ready && base >= 1) p = 1;

      const desired = p * dur;

      if (!positioned) {
        positioned = true;
        lastDesired = desired;
        v.currentTime = Math.min(desired, dur - 0.01);
        return;
      }

      // Autoplay refused by the browser: scrub the frame instead of playing.
      if (failedRef.current) {
        v.currentTime = Math.min(desired, dur - 0.01);
        if (p >= 1) hideAfter(fadeMs, m === "full");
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

      if (p >= 1 && (v.ended || v.currentTime >= dur - 0.05)) hideAfter(fadeMs, m === "full");
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, session]);

  if (!visible) return null;

  const cls = ["loading"];
  if (fading) cls.push("loadingFade");
  else if (animateIn) cls.push("loadingEnter");

  return (
    <div
      className={cls.join(" ")}
      data-mode={mode}
      style={
        fading
          ? { transitionDuration: `${MODES[mode].fadeMs}ms` }
          : undefined
      }
    >
      <video
        key={mode}
        ref={videoRef}
        className="loadingVideo"
        src={mounted ? MODES[mode].src : undefined}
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
