import { getSeoMetadata } from "../../_shared/lib/seo";

export function generateMetadata() {
  return getSeoMetadata("paid-course");
}

export default function PaidCourseLayout({ children }) {
  return children;
}
