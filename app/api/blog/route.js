import { PUBLIC_API_CACHE } from "../../_shared/lib/cache-headers";

// app/api/blog/route.js
// Proxies the "blog" single-type — its featured_blogs and our_newsletter
// sections — same pattern as the other page routes (home-page, company,
// team, etc).

export async function GET() {
  try {
    const res = await fetch(
      "http://72.61.235.119:1337/api/blog?populate[featured_blogs][populate][blog_posts][populate][featured_image][populate]=*&populate[featured_blogs][populate][blog_posts][populate][categories][populate]=*&populate[featured_blogs][populate][blog_posts][populate][blog_inner_page_contents][populate]=*&populate[our_newsletter][populate]=*&populate[seo_details][populate]=*",
      {
        headers: {
          Authorization: `Bearer ${process.env.STRAPI_TOKEN}`,
        },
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
    console.error("blog route error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
