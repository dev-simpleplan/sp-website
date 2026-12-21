import { withSiteLinks } from "../../../_shared/lib/siteLinks";
import { fetchProductCollection } from "../../../product/lib/product-collection";

async function handler(request, { params }) {
  const { slug } = await params;

  try {
    return await fetchProductCollection("product-tags", "product_tags", slug);
  } catch (error) {
    console.error(`product tag route error for "${slug}":`, error);
    return Response.json(
      { error: "Unable to load product tag." },
      { status: 500 }
    );
  }
}

export const GET = withSiteLinks("product", handler);
