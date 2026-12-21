import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("website-and-app");
}

export default function WebsiteDevelopmentLayout({ children }) {
  return children;
}
