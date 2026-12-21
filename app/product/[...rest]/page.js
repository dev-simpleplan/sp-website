import { notFound } from "next/navigation";

// Unknown addresses show this site's own 404 page.
export default function CatchAll() {
  notFound();
}
