import { withSiteLinks } from "../../../_shared/lib/siteLinks";
import { fetchProductCollection } from "../../../product/lib/product-collection";

async function handler(request, { params }) {
  const { slug } = await params;

  try {
    return await fetchProductCollection("product-categories", "product_categories", slug);
  } catch (error) {
    console.error(`product category route error for "${slug}":`, error);
    return Response.json(
      { error: "Unable to load product category." },
      { status: 500 }
    );
  }
}

export const GET = withSiteLinks("product", handler);
