import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("content-about-us");
}

export default function AboutLayout({ children }) {
  return children;
}
