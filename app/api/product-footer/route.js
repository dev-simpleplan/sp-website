import { withSiteLinks } from "../../_shared/lib/siteLinks";
import { PUBLIC_API_CACHE } from "../../_shared/lib/cache-headers";
// app/api/product-footer/route.js

async function handler() {
  try {
    const res = await fetch(
      "http://72.61.235.119:1337/api/product-footer?populate[pages_menu]=true&populate[social_link_menu]=true&populate[contact_us_menu]=true&populate[rigth_bottom_image]=true",
      {
        // Only send the header when a token is configured — "Bearer undefined"
        // makes Strapi reject the call with 401 even for public content.
        headers: process.env.STRAPI_TOKEN
          ? { Authorization: `Bearer ${process.env.STRAPI_TOKEN}` }
          : {},
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return Response.json(
        { error: "Failed to fetch from external API" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return Response.json(data, { headers: PUBLIC_API_CACHE });
  } catch (error) {
    console.error("product-footer route error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export const GET = withSiteLinks("product", handler);
