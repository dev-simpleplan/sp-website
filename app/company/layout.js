import { getSeoMetadata } from "../lib/seo";

export function generateMetadata() {
  return getSeoMetadata("company");
}

export default function CompanyLayout({ children }) {
  return children;
}
