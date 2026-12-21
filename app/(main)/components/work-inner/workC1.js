
"use client";

import { getImageUrl } from "../../../_shared/components/getImageUrl";

function isDirectVideo(url) {
  return !!url && /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

function getVideoFileUrl(url) {
  if (!url) return "";

  // Route through the same-origin proxy so the http-only Strapi backend
  // isn't blocked as mixed content on the https (Vercel) site.
  return getImageUrl({ url });
}

export default function C1FullImage({ data }) {
  const desktopImage = data?.image_for_desktop;
  const mobileImage = data?.image_for_mobile || desktopImage;

  const rawVideoUrl = data?.video_link || "";

  const hasVideo = !!rawVideoUrl;
  const isFile = isDirectVideo(rawVideoUrl);
  const videoUrl = isFile ? getVideoFileUrl(rawVideoUrl) : "";

  if (!desktopImage && !hasVideo) return null;

  return (
    <section className="work-c1">
      {hasVideo && isFile ? (
        <video
          src={videoUrl}
          className="work-c1__image"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="Project video"
        />
      ) : (
        <picture>
          {/* 768px se upar (tablet/desktop) => desktop image */}
          <source
            media="(min-width: 768px)"
            srcSet={
              desktopImage ? getImageUrl(desktopImage) : undefined
            }
          />

          {/* Default / fallback => mobile image */}
          {mobileImage && (
            <img
              src={getImageUrl(mobileImage)}
              alt={
                desktopImage?.alternativeText ||
                mobileImage?.alternativeText ||
                ""
              }
              className="work-c1__image"
            />
          )}
        </picture>
      )}
    </section>
  );
}