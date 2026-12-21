// The three sites share one domain: main at "/", the others under a prefix.
// CMS links are written as if each site still had its own domain ("/about"),
// so the content and product API routes pass their data through here.
const PAGES = {
  content: ["about", "agency-freelancer", "business-owners", "contact", "paid-course", "privacy-policy", "students", "thank-you"],
  product: ["about", "category", "contact", "privacy-policy", "shop", "tag", "thank-you"],
};

const OLD_DOMAINS = {
  "sp-website-two.vercel.app": "",
  "sp-content-lyart.vercel.app": "/content",
  "sp-product-sigma.vercel.app": "/product",
};

const LINK_KEY = /(link|url|href)$/i;

export function siteLink(site, href) {
  const value = href.trim();
  if (!value || value.startsWith("#") || value.startsWith("//")) return href;

  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    const match = value.match(/^https?:\/\/([^/?#]+)(.*)$/i);
    const base = match && OLD_DOMAINS[match[1].toLowerCase()];
    if (base === undefined || base === null) return href;
    const rest = match[2].replace(/^\/$/, "");
    return base + rest || "/";
  }

  const path = value.startsWith("/") ? value : `/${value}`;
  if (path === "/") return `/${site}`;
  // Pages that exist only on the main site (services, blogs, work) stay as they are.
  return PAGES[site].includes(path.split(/[/?#]/)[1]) ? `/${site}${path}` : href;
}

function rewrite(site, data, key) {
  if (typeof data === "string") return LINK_KEY.test(key) ? siteLink(site, data) : data;
  if (Array.isArray(data)) return data.map((item) => rewrite(site, item, key));
  if (data && typeof data === "object") {
    return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, rewrite(site, v, k)]));
  }
  return data;
}

export function withSiteLinks(site, handler) {
  return async (...args) => {
    const response = await handler(...args);
    if (!response.ok) return response;
    const data = await response.json();
    return Response.json(rewrite(site, data, ""), { status: response.status, headers: response.headers });
  };
}
