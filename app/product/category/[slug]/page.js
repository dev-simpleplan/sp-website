import { notFound } from "next/navigation";
import ProductCategoryTemplate from "../../components/templates/ProductCategoryTemplate";
import { getSeoMetadata } from "../../../_shared/lib/seo";

export const dynamicParams = true;

const STRAPI_CATEGORIES_URL = "http://72.61.235.119:1337/api/product-categories";

// Returns true / false when the CMS answers, and null when it can't be
// reached — so a Strapi outage never turns a valid category into a 404.
async function categoryExists(slug) {
  try {
    const res = await fetch(
      `${STRAPI_CATEGORIES_URL}?filters[slug][$eq]=${encodeURIComponent(slug)}&fields[0]=slug`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return null;
    const payload = await res.json();
    return (payload?.data?.length || 0) > 0;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getSeoMetadata("product-categories", { slug, fallback: { title: `${slug.replaceAll("-", " ")} — sp-products` } });
}

export default async function ProductCategoryPage({ params }) {
  const { slug } = await params;

  // Only categories that exist in the CMS have a page. Old category URLs that
  // became tags (e.g. /category/founders, /category/freelancers) return a real
  // 404 instead of a blank "Unable to load" shell.
  if ((await categoryExists(slug)) === false) notFound();

  return <ProductCategoryTemplate slug={slug} />;
}
