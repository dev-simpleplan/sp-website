import { getImageUrl } from "../../../_shared/components/getImageUrl";

// Strapi may send title/description as plain text or as rich-text blocks.
const getText = (value) => {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    return value
      .map((block) => (block?.children || []).map((child) => child?.text || "").join(""))
      .join(" ")
      .trim();
  }
  return "";
};

export default function C4ThreeImageSplit({ data }) {
  const boxes = data?.boxes || [];

  return (
    <section className={`work-c4 ${data?.colour_code_bg ? "fill-bg" : ""}`}
      style={{
        backgroundColor: data?.colour_code_bg,
      }}
    >
      <div className="three-col-img not-full-width">
        {boxes.map((box, index) => {
          const title = getText(box?.title);
          const description = getText(box?.description);
          const image = box?.box_image;
          const hasText = !!(title || description);

          // Image only (no text): plain image, same as before.
          if (image && !hasText) {
            return (
              <img
                key={box.id ?? index}
                src={getImageUrl(image)}
                alt={image.alternativeText || ""}
                className="work-c4__image"
              />
            );
          }

          // Nothing to show for this card.
          if (!hasText && !box?.box_color) return null;

          // Card: image as the background when there is one (it wins over
          // the color), otherwise the color.
          const style = {};
          if (box?.box_color) style.backgroundColor = box.box_color;
          if (image) style.backgroundImage = `url(${getImageUrl(image)})`;
          if (box?.text_color) style.color = box.text_color;

          return (
            <div
              key={box.id ?? index}
              className={`work-c4__card${image ? " has-image" : ""}`}
              style={style}
            >
              {title && <h3 className="work-c4__card-title">{title}</h3>}
              {description && <p className="work-c4__card-text">{description}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
