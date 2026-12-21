import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("product-contact-us");
}

export default function ContactLayout({ children }) {
  return children;
}
