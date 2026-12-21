import { getImageUrl } from "../../../_shared/components/getImageUrl";

// One marquee track. The list is rendered twice so the CSS animation
// (translateX 0 -> -50%) loops seamlessly on exactly one full set.
function Track({ images, className }) {
  if (!images.length) return null;

  // Keep the pace steady no matter how many images there are.
  const duration = Math.max(images.length * 6, 20);

  return (
    <div className={`work-c6__track ${className}`} style={{ animationDuration: `${duration}s` }}>
      {[...images, ...images].map((image, index) => (
        <div className="work-c6__item" key={`${image.id}-${index}`} aria-hidden={index >= images.length}>
          <img
            src={getImageUrl(image)}
            alt={index < images.length ? image.alternativeText || "" : ""}
            className="work-c6__image"
            draggable="false"
          />
        </div>
      ))}
    </div>
  );
}

export default function C6ImageSlider({ data }) {
  const desktop = (data?.slider_image_for_desktop || []).filter(Boolean);
  const mobile = (data?.slider_image_for_mobile || []).filter(Boolean);

  if (!desktop.length && !mobile.length) return null;

  return (
    <section
      className={`work-c6 ${data?.colour_code_bg ? "fill-bg" : ""}`}
      style={{ backgroundColor: data?.colour_code_bg }}
    >
      <div className="work-c6__viewport">
        {/* Each breakpoint falls back to the other set if one is empty. */}
        <Track images={desktop.length ? desktop : mobile} className="work-c6__track--desktop" />
        <Track images={mobile.length ? mobile : desktop} className="work-c6__track--mobile" />
      </div>
    </section>
  );
}
