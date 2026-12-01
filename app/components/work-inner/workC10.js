// Every piece of text is its own Strapi field and only renders when it has
// a value. The colors come from Strapi too; when empty the CSS default /
// project theme applies.
const text = (value) => (typeof value === "string" ? value.trim() : "");
const color = (value) => (value ? { color: value } : undefined);

export default function C10({ data }) {
  const top = text(data?.top_text);
  const heading = text(data?.heading);
  const bottom = text(data?.bottom_text);
  const description = text(data?.description);

  if (!top && !heading && !bottom && !description) return null;

  const paragraphs = description
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section
      className={`work-c10 ${data?.colour_code_bg ? "fill-bg" : ""}`}
      style={{
        backgroundColor: data?.colour_code_bg || "var(--theme-bg)",
      }}
    >
      <div className="work-c10__content not-full-width">

        {top && (
          <div
            className="work-c10__sub-text work-c10__sub-text--top theme-title-color"
            style={color(data.top_text_color)}
          >
            {top}
          </div>
        )}

        {data?.Quete_color && (
          <div className="work-c10__quote-icon">
            <svg
              width="38"
              height="28"
              viewBox="0 0 38 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ fill: data.Quete_color }}
            >
              <path d="M38 28H21V12.7L29.964 0H35.41L30.078 12H38V28ZM17 28H0V12.7L8.964 0H14.41L9.078 12H17V28Z"/>
            </svg>
          </div>
        )}

        {heading && (
          <h2 className="work-c10__heading" style={color(data.heading_color)}>
            {heading}
          </h2>
        )}

        {bottom && (
          <div
            className="work-c10__sub-text work-c10__sub-text--bottom theme-title-color"
            style={color(data.bottom_text_color)}
          >
            {bottom}
          </div>
        )}

        {paragraphs.map((line, i) => (
          <p
            key={i}
            className="work-c10__paragraph theme-color-para fill-bg-para-color"
            style={color(data.description_color)}
          >
            {line}
          </p>
        ))}

      </div>
    </section>
  );
}
