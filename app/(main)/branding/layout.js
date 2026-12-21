import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("branding-service-outer");
}

export default function BrandingLayout({ children }) {
  return children;
}
