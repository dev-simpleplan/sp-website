import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("privacy-policy");
}

export default function PrivacyPolicyLayout({ children }) {
  return children;
}
