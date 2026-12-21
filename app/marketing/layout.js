import { getSeoMetadata } from "../lib/seo";

export function generateMetadata() {
  return getSeoMetadata("marketing-and-content");
}

export default function MarketingLayout({ children }) {
  return children;
}
