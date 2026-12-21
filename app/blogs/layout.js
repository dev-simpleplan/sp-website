import { getSeoMetadata } from "../lib/seo";

export function generateMetadata() {
  return getSeoMetadata("blog");
}

export default function BlogsLayout({ children }) {
  return children;
}
