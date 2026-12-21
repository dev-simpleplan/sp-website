import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("simpleplan-for-good");
}

export default function SpForGoodLayout({ children }) {
  return children;
}
