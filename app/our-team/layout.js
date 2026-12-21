import { getSeoMetadata } from "../lib/seo";

export function generateMetadata() {
  return getSeoMetadata("team");
}

export default function OurTeamLayout({ children }) {
  return children;
}
