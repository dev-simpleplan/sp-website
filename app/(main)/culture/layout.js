import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("work-culture");
}

export default function CultureLayout({ children }) {
  return children;
}
