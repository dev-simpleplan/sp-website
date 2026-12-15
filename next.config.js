/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */

  // Safety net: stray links to routes that don't exist should land somewhere
  // useful instead of a 404.
  async redirects() {
    return [
      { source: "/service", destination: "/our-work", permanent: false },
      { source: "/services", destination: "/our-work", permanent: false },
      { source: "/contact-us", destination: "/contact", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        // Applies to every route.
        source: "/:path*",
        headers: [
          // Prevents the site from being embedded in a foreign <iframe>
          // (clickjacking protection).
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Stops browsers from MIME-sniffing a response away from its
          // declared Content-Type.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Don't leak the full referring URL (with query params) to
          // third-party destinations.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Force HTTPS for a year, including subdomains.
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          // Deny access to browser APIs this site never uses.
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Site is behind a password gate (see proxy.js) while it's not
          // meant to be publicly discoverable — keep it out of search
          // indexes on top of that, in case anything ever leaks through.
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        // Keep the *.vercel.app deployment URLs (staging / preview copies)
        // out of Google. Header-based so it needs no dynamic rendering, and
        // host-matched so a custom production domain stays indexable.
        // Don't also Disallow this in robots.txt: Google has to be able to
        // crawl the page to see the noindex.
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

module.exports = nextConfig;
