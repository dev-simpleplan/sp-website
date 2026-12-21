"use client";

import { useLayoutEffect } from "react";
import { requestLoader, releaseLoader } from "../../_shared/components/loaderStore";

// Pages render <Loader /> while their data loads. The actual video overlay
// lives in <LoaderHost /> (mounted once in the layout) so that it can finish
// playing even after the page swaps the loader out for its content.
export default function Loader() {
  // Layout effect: registers before the browser paints the new page.
  useLayoutEffect(() => {
    requestLoader();
    return releaseLoader;
  }, []);
  return null;
}
