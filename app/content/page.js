import HomeClient from "./HomeClient";
import { getSeoMetadata } from "../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("content-homepage");
}

export default function HomePage() {
  return <HomeClient />;
}
