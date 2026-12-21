import { withSiteLinks } from "../../_shared/lib/siteLinks";
import { PUBLIC_API_CACHE } from "../../_shared/lib/cache-headers";
// Product tabs for the homepage: the tabs are the product categories, and
// each tab lists the products (with their tags) that belong to that category.
const STRAPI_API = "http://72.61.235.119:1337/api";

async function handler() {
  try {
    const [categoriesResponse, productsResponse] = await Promise.all([
      fetch(`${STRAPI_API}/product-categories`, { cache: "no-store" }),
      fetch(`${STRAPI_API}/products?pagination[pageSize]=100&populate=*`, {
        cache: "no-store",
      }),
    ]);

    if (!categoriesResponse.ok || !productsResponse.ok) {
      return Response.json(
        { error: "Failed to fetch home products." },
        { status: 502 }
      );
    }

    const categories = (await categoriesResponse.json()).data || [];
    const products = (await productsResponse.json()).data || [];

    // The card components read image / cta_link.
    const toCardProduct = (product) => ({
      ...product,
      image: product.thumbnail,
      cta_link: product.redirection_link,
    });

    const productsType = categories.map((category) => ({
      id: category.id,
      name: category.name,
      products: products
        .filter((product) =>
          product.product_categories?.some((c) => c.slug === category.slug)
        )
        .map(toCardProduct),
    }));

    return Response.json({ products_type: productsType }, { headers: PUBLIC_API_CACHE });
  } catch (error) {
    console.error("home products route error:", error);
    return Response.json({ error: "Unable to load home products." }, { status: 500 });
  }
}

export const GET = withSiteLinks("product", handler);
