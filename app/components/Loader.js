"use client";

import { useEffect } from "react";
import { requestLoader, releaseLoader } from "./loaderStore";

// Pages render <Loader /> while their data loads. The actual video overlay
// lives in <LoaderHost /> (mounted once in the layout) so that it can finish
// playing even after the page swaps the loader out for its content.
export default function Loader() {
  useEffect(() => {
    requestLoader();
    return releaseLoader;
  }, []);
  return null;
}
