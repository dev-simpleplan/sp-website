import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("student");
}

export default function StudentsLayout({ children }) {
  return children;
}
