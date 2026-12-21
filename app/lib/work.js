// lib/works.js
export const STRAPI_BASE_URL = "http://72.61.235.119:1337";

// work_inner is a dynamic zone, so nested components (C4's `boxes`) can only
// be populated per component type with `on`. Every other component keeps
// the old one-level populate=*.
const WORK_INNER_COMPONENTS = [
  "c1", "c2", "c3", "c5", "c6", "c7", "c8", "c10", "c11", "c13", "c14", "c16",
];

export const WORK_INNER_POPULATE_QUERY = [
  ...WORK_INNER_COMPONENTS.map(
    (c) => `populate[work_inner][on][shared.${c}][populate]=*`
  ),
  "populate[work_inner][on][shared.c4][populate][boxes][populate]=*",
  "populate[own_story][populate]=*",
  "populate[pre_footer][populate]=*",
  "populate[seo_details][populate]=*",
  "populate[work_categories]=true",
].join("&");

// Fetches slug + title for every published Work — used by
// generateStaticParams() (to know which pages to build) and
// generateMetadata() (to set the <title> per page).
export async function getAllWorkSlugs() {
  try {
    const res = await fetch(
      `${STRAPI_BASE_URL}/api/works?fields[0]=slug&fields[1]=title`,
      { next: { revalidate: 300 } } // ISR: static at build, refreshed every 5 min
    );

    if (!res.ok) return [];

    const payload = await res.json();
    return payload?.data || [];
  } catch (error) {
    console.error("Failed to fetch work slugs:", error);
    return [];
  }
}

// Fetches the full work-inner data for a single Work by its slug.
// Note: filtering hits the collection endpoint (/api/works?filters=...),
// which always returns data as an ARRAY, even for one match —
// unlike /api/works/:documentId which returns a single object.
export async function getWorkBySlug(slug) {
  try {
    const res = await fetch(
      `${STRAPI_BASE_URL}/api/works?filters[slug][$eq]=${encodeURIComponent(
        slug
      )}&${WORK_INNER_POPULATE_QUERY}`,
      { next: { revalidate: 300 } }
    );

    if (!res.ok) return null;

    const payload = await res.json();
    return payload?.data?.[0] || null;
  } catch (error) {
    console.error("Failed to fetch work by slug:", error);
    return null;
  }
}

// Picks `count` random works for the "Similar Case Studies" section.
// Works that share at least one category with the current work come first
// (random order); if there are fewer than `count` of those, the rest is
// topped up with random works from other categories so the section is never
// half-empty. The current work is always excluded.
export async function getSimilarWorks(currentSlug, currentCategories = [], count = 2) {
  try {
    const res = await fetch(
      `${STRAPI_BASE_URL}/api/works?pagination[pageSize]=100` +
        "&fields[0]=slug&fields[1]=title&fields[2]=short_description" +
        "&populate[work_categories]=true&populate[featured_image]=true",
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return [];

    const all = ((await res.json())?.data || []).filter(
      (w) => w.slug && w.slug !== currentSlug && w.featured_image?.url
    );

    const myIds = new Set(
      (currentCategories || []).map((c) => c.documentId || c.id)
    );
    const shuffle = (list) => {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    const shares = (w) =>
      (w.work_categories || []).some((c) => myIds.has(c.documentId || c.id));

    const sameCategory = shuffle(all.filter(shares));
    const others = shuffle(all.filter((w) => !shares(w)));

    return [...sameCategory, ...others].slice(0, count).map((w) => ({
      ...w,
      // Tag shown on the card: the category shared with the current work if
      // there is one, otherwise the work's own first category.
      tag:
        (w.work_categories || []).find((c) => myIds.has(c.documentId || c.id))?.name ||
        w.work_categories?.[0]?.name ||
        "",
    }));
  } catch (error) {
    console.error("Failed to fetch similar works:", error);
    return [];
  }
}
