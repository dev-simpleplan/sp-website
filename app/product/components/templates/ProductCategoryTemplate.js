"use client";

import { useEffect, useMemo, useState } from "react";
import ProductCategoryBanner from "../ProductCategoryBanner";
import BestsellingProducts from "../BestsellingProducts";
import SellingBundles from "../SellingBundles";
import TestimonialSection from "../TestimonialSection";
import ProductCategoryFaq from "../ProductCategoryFaq";
import LeftSideLine from "../../../_shared/components/LeftSideLine";
import RightSideLine from "../../../_shared/components/RightSideLine";
import { useSetPreFooter } from "../../../_shared/context/PreFooterContext";
import LoadingScreen from "../../../_shared/components/LoadingScreen";
import { fetchJsonWithRetry } from "../../lib/fetchWithRetry";

// Categories and tags share one Strapi shape, so this template renders both.
const API_BASE = {
  category: "/api/product-categories",
  tag: "/api/product-tags",
};

// Bestseller products come from Strapi as thumbnail / redirection_link; the
// card component reads image / cta_link.
function toCardProduct(product) {
  return {
    ...product,
    image: product.thumbnail,
    cta_link: product.redirection_link,
  };
}

export default function ProductCategoryTemplate({ slug, type = "category" }) {
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const freeGuide = useMemo(
    () =>
      category?.free_guide
        ? { ...category.free_guide, variant: "newsletter", submit_text: "Get Free Guide" }
        : null,
    [category]
  );
  useSetPreFooter(freeGuide);

  useEffect(() => {
    const controller = new AbortController();
    let isCurrentRequest = true;

    fetchJsonWithRetry(
      `${API_BASE[type]}/${encodeURIComponent(slug)}`,
      {
        attempts: 5,
        cache: "no-store",
        signal: controller.signal,
      }
    )
      .then((payload) => payload.data)
      .then(setCategory)
      .catch((fetchError) => {
        if (isCurrentRequest && fetchError.name !== "AbortError") {
          console.error(`Product category fetch error for "${slug}":`, fetchError);
          setError(fetchError);
        }
      })
      .finally(() => {
        if (isCurrentRequest) setLoading(false);
      });

    return () => {
      isCurrentRequest = false;
      controller.abort();
    };
  }, [slug, type]);

  useEffect(() => {
    if (!loading) window.dispatchEvent(new Event("app:content-ready"));
  }, [loading]);

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !category) {
    return <div className="product-page-error">Unable to load this product category.</div>;
  }

  const bestsellers = category.our_bestselller
    ? {
        ...category.our_bestselller,
        products_type: [{
          id: category.our_bestselller.id,
          name: category.our_bestselller.title,
          products:
            category.our_bestselller.select_bestseller_products ||
            category.our_bestselller.products ||
            [],
          products: (category.our_bestselller.select_bestseller_products || []).map(toCardProduct),
        }],
      }
    : null;
  const allProducts = category.all_products?.length
    ? {
        title: "All Products",
        products_type: [{
          id: "all-products",
          name: "All Products",
          products: category.all_products.map(toCardProduct),
        }],
      }
    : null;
  const testimonials = category.testimonials?.length
    ? { testimonial_data: category.testimonials }
    : null;

  return (
    <>
      <LeftSideLine id="leftLine" />
      <RightSideLine id="rightLine" />
      <ProductCategoryBanner id="product-category-hero" data={category.product_category_banner} />
      <BestsellingProducts id="product-category-bestsellers" data={bestsellers} />
      <BestsellingProducts id="product-category-all-products" data={allProducts} />
      <SellingBundles id="product-category-bundles" data={category.selling_bundles} />
      <TestimonialSection
        id="product-category-testimonials"
        data={testimonials}
        testimonialTicker
      />
      <ProductCategoryFaq id="product-category-faq" data={category.faq_section} />
    </>
  );
}
