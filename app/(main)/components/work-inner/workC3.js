import { getImageUrl } from "../../../_shared/components/getImageUrl";

// Strapi may send the caption as plain text or as a rich-text blocks array.
const getCaption = (value) => {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    return value
      .map((block) => (block?.children || []).map((child) => child?.text || "").join(""))
      .join(" ")
      .trim();
  }
  return "";
};

export default function C3TwoImageSplit({ data }) {
  const items = [
    { image: data?.left_image_for_desktop, text: getCaption(data?.left_text) },
    { image: data?.right_image_for_desktop, text: getCaption(data?.right_text) },
  ];

  return (
    <section className={`work-c3 ${data?.colour_code_bg ? "fill-bg" : ""}`}
      style={{
        backgroundColor: data?.colour_code_bg,
        ...(data?.text_color && { "--c3-text-color": data.text_color }),
      }}
    >
      <div className="two-col-img not-full-width">
        {items.map(({ image, text }, index) =>
          image ? (
            <div className="work-c3__item" key={index}>
              <img src={getImageUrl(image)} alt={image.alternativeText || ""} className="work-c3__image" />
              {text && <p className="work-c3__text">{text}</p>}
            </div>
          ) : null
        )}
      </div>
    </section>
  );
}
