import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("shop");
}

export default function ShopLayout({ children }) {
  return children;
}
