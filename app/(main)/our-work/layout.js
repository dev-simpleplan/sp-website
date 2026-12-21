import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("our-work");
}

export default function OurWorkLayout({ children }) {
  return children;
}
