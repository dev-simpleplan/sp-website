import { PUBLIC_API_CACHE } from "../../_shared/lib/cache-headers";
// Server-side loader shared by the category and tag API routes — both Strapi
// collections have the same shape (banner, bestsellers, testimonials, FAQ,
// free guide), so the page template can render either one.
const STRAPI_API = "http://72.61.235.119:1337/api";

// Every product that belongs to this category / tag (filterKey is the product
// relation name), for the "All Products" section. A failure here shouldn't
// take the whole page down, so it falls back to an empty list.
async function fetchAllProducts(filterKey, slug) {
  const query = new URLSearchParams({
    [`filters[${filterKey}][slug][$eq]`]: slug,
    "populate[thumbnail]": "true",
    "populate[product_tags]": "true",
    "pagination[pageSize]": "100",
  });

  try {
    const response = await fetch(`${STRAPI_API}/products?${query}`, { cache: "no-store" });
    const payload = await response.json().catch(() => null);
    return response.ok && Array.isArray(payload?.data) ? payload.data : [];
  } catch (error) {
    console.error(`all products fetch error for "${slug}":`, error);
    return [];
  }
}

export async function fetchProductCollection(endpoint, filterKey, slug) {
  const query = new URLSearchParams({
    "filters[slug][$eq]": slug,
    "populate[product_category_banner][populate][steps][populate]": "*",
    "populate[our_bestselller][populate][select_bestseller_products][populate]": "*",
    "populate[testimonials][populate]": "*",
    "populate[faq_section][populate]": "*",
    "populate[free_guide][populate]": "*",
    "populate[seo_details][populate]": "*",
  });

  const [response, allProducts] = await Promise.all([
    fetch(`${STRAPI_API}/${endpoint}?${query}`, { cache: "no-store" }),
    fetchAllProducts(filterKey, slug),
  ]);
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    return Response.json(
      { error: payload?.error?.message || "Failed to fetch product collection." },
      { status: response.status }
    );
  }

  const entry = payload?.data?.[0];
  if (!entry) {
    return Response.json({ error: "Not found." }, { status: 404 });
  }

  return Response.json({ data: { ...entry, all_products: allProducts } }, { headers: PUBLIC_API_CACHE });
}
