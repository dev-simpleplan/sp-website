import { getImageUrl } from "../../../_shared/components/getImageUrl";

// One image per block; falls back to the desktop image when no mobile one
// was uploaded.
function C5Image({ desktop, mobile }) {
  if (!desktop) return null;

  return (
    <picture>
      {mobile && (
        <source media="(max-width: 767px)" srcSet={getImageUrl(mobile)} />
      )}
      <img
        src={getImageUrl(desktop)}
        alt={desktop.alternativeText || ""}
        className="work-c5__image"
      />
    </picture>
  );
}

export default function C5({ data }) {
  if (!data) return null;

  const leftImage = data.left_image_for_desktop;
  const rightImage = data.right_image_for_desktop;

  // Don't render if there are no images
  if (!leftImage && !rightImage) return null;

  return (
    <section
      className="work-c5"
      style={{
        "--component-bg": data.colour_code_bg || "var(--theme-bg)",
      }}
    >
      <div className="work-c5__grid not-full-width">
        {leftImage && (
          <div className="work-c5__left">
            <C5Image desktop={leftImage} mobile={data.left_image_for_mobile} />
          </div>
        )}

        {rightImage && (
          <div className="work-c5__right">
            <C5Image desktop={rightImage} mobile={data.right_image_for_mobile} />
          </div>
        )}
      </div>
    </section>
  );
}
