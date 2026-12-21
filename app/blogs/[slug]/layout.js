const STRAPI_API = "http://72.61.235.119:1337/api";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const query = new URLSearchParams({ "filters[slug][$eq]": slug, "fields[0]": "title", "populate[seo]": "true" });

  try {
    const res = await fetch(`${STRAPI_API}/blog-posts?${query}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8000),
    });
    const post = res.ok ? (await res.json()).data?.[0] : null;
    const title = post?.seo?.meta_title || (post?.title && `${post.title} | SimplePlan Media`);
    if (title) {
      return {
        title: { absolute: title },
        ...(post.seo?.meta_description && { description: post.seo.meta_description }),
      };
    }
  } catch {}

  return { title: { absolute: "Blog | SimplePlan Media" } };
}

export default function BlogPostLayout({ children }) {
  return children;
}
