import HomeClient from "./HomeClient";
import { getSeoMetadata } from "./lib/seo";

export function generateMetadata() {
  return getSeoMetadata("home-page");
}

export default function HomePage() {
  return <HomeClient />;
}
