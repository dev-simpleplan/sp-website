import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("contact-us");
}

export default function ContactLayout({ children }) {
  return children;
}
