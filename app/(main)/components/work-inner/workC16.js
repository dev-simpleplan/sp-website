import { getImageUrl } from "../../../_shared/components/getImageUrl";

// Strapi may send title / description as plain text or as rich-text blocks.
const getText = (value) => {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    return value
      .map((block) => (block?.children || []).map((child) => child?.text || "").join(""))
      .join("\n")
      .trim();
  }
  return "";
};

const color = (value) => (value ? { color: value } : undefined);

export default function C16TitleImageText({ data }) {
  const title = getText(data?.title);
  const paragraphs = getText(data?.description)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const desktopImage = data?.image_for_desktop || data?.image;
  const mobileImage = data?.image_for_mobile || desktopImage;

  if (!title && !desktopImage && !paragraphs.length) return null;

  return (
    <section
      className={`work-c16 ${data?.colour_code_bg ? "fill-bg" : ""}`}
      style={{ backgroundColor: data?.colour_code_bg || "var(--theme-bg)" }}
    >
      <div className="work-c16__content not-full-width">
        {title && (
          <h2 className="work-c16__title theme-color-title" style={color(data?.title_color)}>
            {title}
          </h2>
        )}

        {desktopImage && (
          <div className="work-c16__image">
            <picture>
              {mobileImage && (
                <source media="(max-width: 767px)" srcSet={getImageUrl(mobileImage)} />
              )}
              <img
                src={getImageUrl(desktopImage)}
                alt={desktopImage.alternativeText || title || ""}
              />
            </picture>
          </div>
        )}

        {paragraphs.map((line, index) => (
          <p
            key={index}
            className="work-c16__description theme-color-para"
            style={color(data?.description_color)}
          >
            {line}
          </p>
        ))}
      </div>
    </section>
  );
}
