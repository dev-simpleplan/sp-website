import { withSiteLinks } from "../../_shared/lib/siteLinks";
import { PUBLIC_API_CACHE } from "../../_shared/lib/cache-headers";
const PRODUCTS_API = "http://72.61.235.119:1337/api/products";

async function handler() {
  try {
    const response = await fetch(
      `${PRODUCTS_API}?pagination[pageSize]=100&populate=*`,
      { cache: "no-store" }
    );
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return Response.json(
        { error: payload?.error?.message || "Failed to fetch products." },
        { status: response.status }
      );
    }

    return Response.json(payload, { headers: PUBLIC_API_CACHE });
  } catch (error) {
    console.error("products route error:", error);
    return Response.json({ error: "Unable to load products." }, { status: 500 });
  }
}

export const GET = withSiteLinks("product", handler);
