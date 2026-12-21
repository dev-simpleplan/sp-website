import HomeClient from "./HomeClient";
import { getSeoMetadata } from "../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("home-page");
}

export default function HomePage() {
  return <HomeClient />;
}
