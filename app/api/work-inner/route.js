// app/api/work-inner/route.js
import { STRAPI_BASE_URL, WORK_INNER_POPULATE_QUERY } from "../../(main)/lib/work";
import { PUBLIC_API_CACHE } from "../../_shared/lib/cache-headers";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id"); // Strapi documentId

  if (!id) {
    return Response.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `${STRAPI_BASE_URL}/api/works/${id}?${WORK_INNER_POPULATE_QUERY}`,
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
    console.error("work-inner route error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}