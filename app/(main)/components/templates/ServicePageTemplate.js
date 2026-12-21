"use client";

import Loader from "../Loader";
import { useEffect, useState } from "react";
import { styles } from "../ServiceInner/ServiceInner.css";

import Wayfinding from "../Wayfinding";
import RightSideLine from "../../../_shared/components/RightSideLine";
import { useSetPreFooter } from "../../../_shared/context/PreFooterContext";
import ServiceBanner from "../ServiceInner/ServiceInnerBanner";
import VideoSection from "../ServiceInner/VideoSection";
import ApproachBranding from '../../../_shared/components/service/ApproachBranding';
import WhatWeDeliver from "../ServiceInner/WhatWeDeliver";
import OurProudWork from "../ServiceInner/OurProudWork";
import ReadyToBuild from "../ReadyToBuid";
import TestimonialSection from "../TestimonialSection";
import AiTools from "../ServiceInner/AiTools";
import ProductsSection from "../ServiceInner/ProductsSection";
import OtherServices from "../ServiceInner/OtherServices";

export default function ServicePageTemplate({ slug }) {
  const [sections, setSections] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useSetPreFooter(sections?.pre_footer);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchSections() {
      setLoading(true);
      setError(null);

      try {
        let response;
        let payload;
        // Network failure / gateway errors: keep retrying so the loader stays up.
        for (let attempt = 1; ; attempt++) {
          try {
            response = await fetch(`/api/service/${encodeURIComponent(slug)}`, {
              cache: "no-store",
              signal: controller.signal,
            });
            if (![502, 503, 504].includes(response.status)) break;
          } catch (networkError) {
            if (networkError.name === "AbortError") throw networkError;
          }
          if (typeof navigator !== "undefined" && !navigator.onLine) {
            await new Promise((resolve) =>
              window.addEventListener("online", resolve, { once: true })
            );
          }
          await new Promise((resolve) => setTimeout(resolve, Math.min(500 * attempt, 3000)));
          if (controller.signal.aborted) return;
        }
        payload = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(payload?.error || "Failed to fetch service content.");
        }

        if (!payload?.data) {
          throw new Error("API response structure is incorrect.");
        }

        setSections(payload.data);
      } catch (fetchError) {
        if (fetchError.name === "AbortError") {
          return;
        }

        console.error(`Error fetching service content for "${slug}":`, fetchError);
        setError(fetchError);
      } finally {
        setLoading(false);
      }
    }

    fetchSections();

    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (loading) return;

    const isSafeToRefresh = () => window.scrollY < 200;

    const notifyReady = () => {
      if (isSafeToRefresh()) {
        window.dispatchEvent(new Event("app:content-ready"));
      }
    };

    notifyReady();

    const pendingImages = Array.from(document.images).filter((img) => !img.complete);

    if (pendingImages.length === 0) return;

    let remaining = pendingImages.length;
    const handleImageSettled = () => {
      remaining -= 1;
      if (remaining === 0) notifyReady();
    };

    pendingImages.forEach((img) => {
      img.addEventListener("load", handleImageSettled, { once: true });
      img.addEventListener("error", handleImageSettled, { once: true });
    });

    return () => {
      pendingImages.forEach((img) => {
        img.removeEventListener("load", handleImageSettled);
        img.removeEventListener("error", handleImageSettled);
      });
    };
  }, [loading]);

  if (loading) {
    return (
      <Loader />
    );
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  const SERVICE_SECTIONS = [
  { id: "service-banner", label: sections?.service_inner_banner?.tagline },
  { id: "philosophy", label: sections?.philosphy?.tagline },
  { id: "what-we-deliver", label: sections?.what_we_deliver?.tagline },
  { id: "our-proud-work", label: sections?.our_proud_work?.tagline },
  { id: "get-in-touch", label: sections?.simple_choice?.Tagline },
  { id: "testimonials", label: sections?.testimonials_section?.Tagline },
  { id: "ai-tools", label: sections?.ai_tools?.tagline },
  { id: "products", label: sections?.products_section?.tagline },
  { id: "other-services", label: sections?.other_services?.tagline },
];

  return (
    <>
      <Wayfinding sections={SERVICE_SECTIONS} />
      <RightSideLine />
      <ServiceBanner id="service-banner" data={sections.service_inner_banner} />
      <VideoSection data={sections.video_section} />
      <ApproachBranding id="philosophy" data={sections.philosphy} />
      <WhatWeDeliver id="what-we-deliver" data={sections.what_we_deliver} />
      <OurProudWork id="our-proud-work" data={sections.our_proud_work} />
      <ReadyToBuild id="get-in-touch" data={sections.simple_choice} />
      <TestimonialSection id="testimonials" data={sections.testimonials_section} showReviewStars />
      <AiTools id="ai-tools" data={sections.ai_tools} />
      <ProductsSection id="products" data={sections.products_section} />
      <OtherServices id="other-services" data={sections.other_services} />
    </>
  );
}