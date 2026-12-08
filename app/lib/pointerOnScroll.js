// Custom cursors are shown on mouseenter/mousemove. When the page scrolls
// under a mouse that isn't moving (a wheel mouse on Windows), those events
// may never arrive. Wheel events do carry the pointer position, so remember
// it and re-check what is under the pointer after every scroll.

let pointer = null; // last known viewport position of a mouse pointer

function track(e) {
  // A finger scrolling a touch screen is not a cursor.
  pointer = e.pointerType === "touch" ? null : { x: e.clientX, y: e.clientY };
}

if (typeof window !== "undefined") {
  ["pointermove", "pointerdown", "pointerover", "wheel"].forEach((type) =>
    window.addEventListener(type, track, { capture: true, passive: true })
  );
}

export function getPointer() {
  return pointer;
}

// Calls onChange(inside, position) after a scroll/wheel, where `inside` says
// whether the resting pointer is now over `area` (and not over an element
// matching `ignore`, or covered by something else such as the header).
// Returns a cleanup function.
export function watchPointerOnScroll(area, onChange, { ignore } = {}) {
  let frame = null;

  const check = () => {
    frame = null;
    if (!pointer) return;
    const hit = document.elementFromPoint(pointer.x, pointer.y);
    const inside =
      !!hit && area.contains(hit) && !(ignore && hit.closest(ignore));
    onChange(inside, pointer);
  };

  const schedule = () => {
    if (frame === null) frame = requestAnimationFrame(check);
  };

  window.addEventListener("scroll", schedule, { capture: true, passive: true });
  window.addEventListener("wheel", schedule, { passive: true });

  return () => {
    window.removeEventListener("scroll", schedule, { capture: true });
    window.removeEventListener("wheel", schedule);
    if (frame !== null) cancelAnimationFrame(frame);
  };
}
