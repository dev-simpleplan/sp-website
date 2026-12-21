import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("business-owner");
}

export default function BusinessOwnersLayout({ children }) {
  return children;
}
