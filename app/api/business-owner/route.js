import { withSiteLinks } from "../../_shared/lib/siteLinks";
import { PUBLIC_API_CACHE } from "../../_shared/lib/cache-headers";
const BUSINESS_OWNER_API =
  "http://72.61.235.119:1337/api/business-owner?populate[founder_banner][populate]=*&populate[stats][populate]=*&populate[trending_this_week][populate][most_popular_videos][populate]=*&populate[brand_scales][populate]=*&populate[where_to_start][populate][most_popular_videos][populate]=*&populate[paid_course][populate]=*&populate[testimonials_section][populate]=*&populate[faq_section][populate]=*&populate[pre_footer][populate]=*&populate[seo_details][populate]=*";

async function handler() {
  try {
    const response = await fetch(BUSINESS_OWNER_API, { cache: "no-store" });

    if (!response.ok) {
      return Response.json(
        { error: "Failed to fetch business owners data" },
        { status: response.status }
      );
    }
 
    return Response.json(await response.json(), { headers: PUBLIC_API_CACHE });
  } catch (error) {
    console.error("business-owner route error:", error);
    return Response.json(
      { error: "Unable to load business owners data" },
      { status: 500 }
    );
  }
}

export const GET = withSiteLinks("content", handler);
