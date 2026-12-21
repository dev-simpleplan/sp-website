"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { getImageUrl } from "../../_shared/components/getImageUrl";
import { getPointer, refreshCursorSoon } from "../../_shared/lib/pointerOnScroll";

const getText = (blocks) =>
  (blocks || [])
    .map((block) => (block.children || []).map((child) => child.text).join(""))
    .join(" ")
    .trim();

// "1.2x" -> { value: "1.2", suffix: "x" }; anything without a leading
// number is shown as-is with no suffix.
const splitStat = (raw) => {
  const text = raw || ""; // empty fields arrive from the CMS as null
  const match = text.trim().match(/^([\d.,]+)\s*(.*)$/);
  return match ? { value: match[1], suffix: match[2] } : { value: text, suffix: "" };
};

// Where the image / "View Case Study" circle navigates, from the CMS
// `redirection_link` field: a bare slug ("invogue") becomes /work/invogue, a
// path or full URL is used as-is. "#" means "no destination" (click does
// nothing).
const getWorkHref = (item) => {
  const url = item.redirection_link?.trim();
  if (!url) return "#";
  if (/^(https?:)?\/\//.test(url) || url.startsWith("/")) return url;
  return `/work/${url}`;
};

// Maps the CMS featured_work entries to the shape this banner renders.
// The first `we_did` paragraph is the "WHAT WE DID" label, the rest are the
// points.
const toWorkItem = (item) => ({
  id: String(item.documentId || item.id),
  href: getWorkHref(item),
  tag: item.image_tag,
  title: item.title,
  subtitle: getText(item.description),
  stat: { ...splitStat(item.subtitle), label: item.subtext },
  whatWeDid: (item.we_did || [])
    .slice(1)
    .map((block) => getText([block]))
    .filter(Boolean),
  image: getImageUrl(item.image),
});

// "Our Featured Work": the section stays pinned while the projects move up
// through it, one per stage height, with the title fixed along the bottom.
// While scrolling each project is a compact card (image, title, stats); once
// scrolling stops the image grows to fill the stage. After the last project
// the whole section scrolls away. Layout and sizes live in custom.css.

const SCROLL_PAUSE_MS = 350; // stillness before the image grows
const FOLLOW = 0.14; // how quickly the cards catch up with the scroll

export default function OurWorkBanner({ id, data }) {
  const workItems = useMemo(
    () => (data?.featured_work || []).map(toWorkItem),
    [data]
  );
  const count = workItems.length;

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const ctaRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const cta = ctaRef.current;
    if (!count || !section || !stage || !viewport || !track || !cta) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- cards follow the page scroll ----
    // How far into the pinned stretch the page is = how far the cards moved.
    const getTarget = () => {
      const max = (count - 1) * viewport.clientHeight;
      return Math.min(Math.max(-section.getBoundingClientRect().top, 0), max);
    };

    let target = getTarget();
    let current = target;
    let raf = null;

    const paint = () => {
      track.style.transform = `translate3d(0, ${-current}px, 0)`;
    };
    paint();

    const follow = () => {
      current += (target - current) * (reduceMotion ? 1 : FOLLOW);
      if (Math.abs(target - current) < 0.5) current = target;
      paint();
      raf = current === target ? null : requestAnimationFrame(follow);
    };

    const moveCards = () => {
      target = getTarget();
      if (raf === null) raf = requestAnimationFrame(follow);
    };

    // ---- "View Case Study" circle, only over a grown image ----
    gsap.set(cta, { xPercent: -50, yPercent: -50 });
    const xTo = gsap.quickTo(cta, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(cta, "y", { duration: 0.5, ease: "power3" });
    let ctaShown = false;

    const updateCta = () => {
      const pointer = getPointer();
      const hit =
        pointer && stage.classList.contains("is-grown")
          ? document.elementFromPoint(pointer.x, pointer.y)
          : null;
      const over = !!hit && stage.contains(hit) && !!hit.closest("a.owf-media");

      if (over && !ctaShown) {
        gsap.set(cta, { x: pointer.x, y: pointer.y });
        gsap.to(cta, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(1.7)", overwrite: "auto" });
        refreshCursorSoon();
      } else if (over) {
        xTo(pointer.x);
        yTo(pointer.y);
      } else if (ctaShown) {
        gsap.to(cta, { scale: 0.4, opacity: 0, duration: 0.25, ease: "power2.in", overwrite: "auto" });
        refreshCursorSoon();
      }
      ctaShown = over;
    };

    // ---- grow when still, shrink while scrolling ----
    let growTimer = null;
    let ctaTimer = null;

    const grow = () => {
      stage.classList.add("is-grown");
      // The image takes a moment to reach the pointer.
      ctaTimer = setTimeout(updateCta, 700);
    };

    const growSoon = (delay) => {
      clearTimeout(growTimer);
      clearTimeout(ctaTimer);
      growTimer = setTimeout(grow, delay);
    };

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
        updateCta();
        return;
      }
      stage.classList.remove("is-grown");
      moveCards();
      updateCta();
      growSoon(SCROLL_PAUSE_MS);
    };

    // First visit: show the card once the site loader is gone, then grow it.
    const waitForLoader = setInterval(() => {
      if (document.querySelector(".loading")) return;
      clearInterval(waitForLoader);
      growSoon(900);
    }, 150);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", moveCards);
    window.addEventListener("pointermove", updateCta, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", moveCards);
      window.removeEventListener("pointermove", updateCta);
      clearInterval(waitForLoader);
      clearTimeout(growTimer);
      clearTimeout(ctaTimer);
      if (raf !== null) cancelAnimationFrame(raf);
      gsap.killTweensOf(cta);
    };
  }, [count]);

  return (
    <section
      className="our-work-banner"
      id={id}
      ref={sectionRef}
      style={{ "--owf-count": Math.max(count, 1) }}
    >
      <div className="owf-stage" ref={stageRef}>
        <div className="owf-viewport" ref={viewportRef}>
          <div className="owf-track" ref={trackRef}>
            {workItems.map((item) => {
              const hasLink = !!item.href && item.href !== "#";
              const Media = hasLink ? Link : "div";
              return (
                <article className="owf-slide" key={item.id}>
                  <Media
                    className="owf-media"
                    {...(hasLink
                      ? { href: item.href, "aria-label": `View case study: ${item.title}`, draggable: false }
                      : {})}
                  >
                    <img src={item.image} alt={item.title} />
                    {item.tag && <span className="owf-tag">{item.tag}</span>}
                  </Media>

                  <div className="owf-details">
                    <div className="owf-caption">
                      <h3>{item.title}</h3>
                      <p>{item.subtitle}</p>
                    </div>

                    <div className="owf-stats">
                      {(item.stat.value || item.stat.label) && (
                        <div className="owf-stat">
                          <h4>
                            {item.stat.value}
                            <span>{item.stat.suffix}</span>
                          </h4>
                          <p>{item.stat.label}</p>
                        </div>
                      )}
                      {item.whatWeDid.length > 0 && (
                        <div className="owf-did">
                          <p className="owf-eyebrow">WHAT WE DID</p>
                          {item.whatWeDid.map((point) => (
                            <p key={point}>{point}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="owf-head">
          <h1>{data?.bottom_title}</h1>
        </div>
      </div>

      {/* Cursor-follow circle; hidden by default (see CSS). */}
      <span className="ow-banner-cursor-cta" ref={ctaRef} aria-hidden="true">
        <span>View Case</span>
        <span>Study</span>
      </span>
    </section>
  );
}
