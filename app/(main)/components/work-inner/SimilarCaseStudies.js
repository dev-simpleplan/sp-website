import Link from "next/link";
import { getImageUrl } from "../../../_shared/components/getImageUrl";

/**
 * SimilarCaseStudies
 *
 * Shows 2 random works from the same category as the work being viewed
 * (topped up from other categories if there are fewer than 2). The picking
 * happens on the server in lib/work.js → getSimilarWorks(), so the links are
 * in the HTML for crawlers; with ISR (revalidate 60) the pair rotates.
 *
 * @param {Array} items - works with { slug, title, short_description, featured_image, tag }
 */
export default function SimilarCaseStudies({ items = [] }) {
  if (!items.length) return null;

  return (
    <section className="similar-cases">
      <div className="similar-cases-in">
        <h2 className="similar-cases__heading">Similar Case Studies</h2>

        <div className="similar-cases__grid">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`/work/${item.slug}`}
              className="similar-cases__card"
            >
              <div className="similar-cases__image-wrap">
                <img
                  src={getImageUrl(item.featured_image, "large", 1400)}
                  alt={item.featured_image?.alternativeText || item.title}
                  className="similar-cases__image"
                  loading="lazy"
                />

                {/* Category tag — top-right */}
                {item.tag && <span className="similar-cases__tag">{item.tag}</span>}
              </div>

              <div className="similar-cases__info">
                <h3 className="similar-cases__title">{item.title}</h3>
                {item.short_description && (
                  <p className="similar-cases__desc">{item.short_description}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
