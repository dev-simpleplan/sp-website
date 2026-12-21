import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("company");
}

export default function CompanyLayout({ children }) {
  return children;
}
