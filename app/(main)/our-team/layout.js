import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("team");
}

export default function OurTeamLayout({ children }) {
  return children;
}
