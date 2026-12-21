import { PUBLIC_API_CACHE } from "../../_shared/lib/cache-headers";

// app/api/our-work/route.js

export async function GET() {
  try {
    const res = await fetch(
      "http://72.61.235.119:1337/api/our-work?populate[work_banner][populate][featured_work][populate]=*&populate[work_banner][populate]=&populate[seo_details][populate]=*",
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
    console.error("our-work route error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
