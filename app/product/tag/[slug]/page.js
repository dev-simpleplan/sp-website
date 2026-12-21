import ProductCategoryTemplate from "../../components/templates/ProductCategoryTemplate";
import { getSeoMetadata } from "../../../_shared/lib/seo";

export const dynamicParams = true;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getSeoMetadata("product-tags", { slug, fallback: { title: `${slug.replaceAll("-", " ")} — sp-products` } });
}

export default async function ProductTagPage({ params }) {
  const { slug } = await params;
  return <ProductCategoryTemplate slug={slug} type="tag" />;
}
