
import { getImageUrl } from "../../../_shared/components/getImageUrl";

export default function C7({ data }) {
  if (!data) return null;

  const {
    title,
    description,
    image_for_desktop,
    image_for_mobile,
    title_vector,
  } = data;

  // Colors come from Strapi; when empty the theme colors apply (CSS).
  const titleStyle = data?.title_color ? { color: data.title_color } : undefined;
  const textStyle = data?.description_color ? { color: data.description_color } : undefined;

  const getText = (children = []) =>
    children.map((child) => child.text || "").join("");

  // Keep inline bold/italic from the CMS so a paragraph with some bold
  // words stays one inline paragraph.
  const renderText = (item) =>
    item?.children?.map((child, index) => {
      if (!child.text) return null;
      const classes = [child.bold && "is-bold", child.italic && "is-italic"]
        .filter(Boolean)
        .join(" ");
      return (
        <span key={index} className={classes || undefined}>
          {child.text}
        </span>
      );
    });

  const hasText = (item) => {
    return getText(item?.children).trim() !== "";
  };

  /*
   * Split description into:
   * - intro paragraphs
   * - content blocks starting with level 3 heading
   */
  const intro = [];
  const blocks = [];

  let currentBlock = null;

  description?.forEach((item) => {
    if (!hasText(item)) return;

    // Block title
    if (item.type === "heading" && item.level === 3) {
      currentBlock = {
        title: item,
        paragraphs: [],
      };

      blocks.push(currentBlock);
      return;
    }

    // Content before first block
    if (!currentBlock) {
      if (item.type === "paragraph") {
        intro.push(item);
      }

      return;
    }

    // Content inside current block
    if (item.type === "paragraph") {
      currentBlock.paragraphs.push(item);
    }
  });

  const hasBlocks = blocks.length > 0;

  return (
    <section
      className={`work-c7 ${data?.colour_code_bg ? "fill-bg" : ""} ${data?.image_on_left === true ? "work-c7--image-left" : ""}`}
      style={{
        backgroundColor: data?.colour_code_bg,
      }}
    >
      <div className="work-c7__container not-full-width">
        <div className="work-c7__content">
          <div className="work-c7_top-head">
            {title && (
              <h2 className="work-c7__title theme-color-title" style={titleStyle}>
                {title}
              </h2>
            )}

            {intro.length > 0 && (
              <div className="work-c7__intro">
                {intro.map((item, index) => (
                  <p
                    key={index}
                    className="theme-color-para"
                    style={textStyle}
                  >
                    {renderText(item)}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Content Blocks */}
          {hasBlocks && (
            <div className="work-c7__blocks">
              {blocks.map((block, index) => (
                <div className="work-c7__block" key={index}>
                  {/* Block Title */}
                  <h3 className="work-c7__block-title" style={textStyle}>
                    {title_vector && (
                      <img
                        src={getImageUrl(title_vector)}
                        alt=""
                        className="work-c7__block-icon"
                        aria-hidden="true"
                      />
                    )}

                    {getText(block.title.children)}
                  </h3>

                  {/* Block Paragraphs */}
                  <div className="work-c7__block-content">
                    {block.paragraphs.map(
                      (paragraph, paragraphIndex) => (
                        <p key={paragraphIndex} style={textStyle}>
                          {renderText(paragraph)}
                        </p>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {image_for_desktop && (
          <div className="work-c7__image">
            <picture>
              {image_for_mobile && (
                <source
                  media="(max-width: 767px)"
                  srcSet={getImageUrl(image_for_mobile)}
                />
              )}

              <img
                src={getImageUrl(image_for_desktop)}
                alt={
                  image_for_desktop.alternativeText ||
                  title ||
                  ""
                }
              />
            </picture>
          </div>
        )}
      </div>
    </section>
  );
}