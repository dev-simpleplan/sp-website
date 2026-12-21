import { withSiteLinks } from "../../_shared/lib/siteLinks";
import { PUBLIC_API_CACHE } from "../../_shared/lib/cache-headers";
const PRODUCTS_HOME_API =
  "http://72.61.235.119:1337/api/products-homepage?populate[product_home_banner][populate]=*&populate[stats][populate]=*&populate[bestselling_products][populate][products_type][populate][products][populate]=*&populate[testimonials_section][populate]=*&populate[popular_categories][populate][categories][populate]=*&populate[expert_tools][populate]=*&populate[trusted_brands][populate]=*&populate[brand_strategy_product][populate]=*&populate[selling_bundles][populate][bundles][populate]=*&populate[about_section][populate]=*&populate[free_guide][populate]=*&populate[seo_details][populate]=*";

async function handler() {
  try {
    const response = await fetch(PRODUCTS_HOME_API, { cache: "no-store" });

    if (!response.ok) {
      return Response.json(
        { error: "Failed to fetch product home content" },
        { status: response.status }
      );
    }

    return Response.json(await response.json(), { headers: PUBLIC_API_CACHE });
  } catch (error) {
    console.error("products-homepage route error:", error);
    return Response.json(
      { error: "Unable to load product home banner" },
      { status: 500 }
    );
  }
}

export const GET = withSiteLinks("product", handler);
