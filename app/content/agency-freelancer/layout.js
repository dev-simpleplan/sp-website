import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("agency-freelancer");
}

export default function AgencyFreelancerLayout({ children }) {
  return children;
}
