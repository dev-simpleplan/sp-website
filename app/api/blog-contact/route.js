// app/api/blog-contact/route.js
// Saves the blog inner page's sidebar form into Strapi's
// blog-inner-contact-forms collection (fields: name, phone_number, email,
// service_requirements, blog_page_link). Separate from /api/contact (Form-details): no
// form_type, no file upload. The token stays on the server — the browser only
// ever talks to this route.
const STRAPI = process.env.STRAPI_URL || "http://72.61.235.119:1337";
const TOKEN = process.env.BLOG_CONTACT_API_TOKEN;

// Server-side limits (the browser's own checks can be bypassed).
const MAX = { name: 100, phone_number: 20, email: 254, service_requirements: 2000, blog_page_link: 500 };
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const PHONE_RE = /^\+?[0-9\s-]{6,20}$/;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field. Pretend success so
  // bots don't learn they were rejected.
  if (String(body?.website ?? "").trim()) {
    return Response.json({ success: true });
  }

  const get = (key) => String(body?.[key] ?? "").trim();
  const data = {
    name: get("name"),
    phone_number: get("phone_number"),
    email: get("email"),
    service_requirements: get("service_requirements"),
    blog_page_link: get("blog_page_link"),
  };

  if (Object.values(data).some((value) => !value)) {
    return Response.json({ error: "Please fill in all fields" }, { status: 400 });
  }
  for (const [key, max] of Object.entries(MAX)) {
    if (data[key].length > max) {
      return Response.json({ error: "One of the fields is too long" }, { status: 400 });
    }
  }
  // The page the form was sent from. It comes from the browser, so only accept
  // a plain http(s) address (no javascript:, data: etc.).
  try {
    const url = new URL(data.blog_page_link);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("scheme");
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!EMAIL_RE.test(data.email)) {
    return Response.json({ error: "Please enter a valid email" }, { status: 400 });
  }
  if (!PHONE_RE.test(data.phone_number)) {
    return Response.json({ error: "Please enter a valid phone number" }, { status: 400 });
  }

  if (!TOKEN) {
    console.error("blog-contact route: BLOG_CONTACT_API_TOKEN is not set");
    return Response.json({ error: "Form is not configured" }, { status: 500 });
  }

  try {
    const res = await fetch(`${STRAPI}/api/blog-inner-contact-forms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${TOKEN}`,
      },
      body: JSON.stringify({ data }),
      cache: "no-store",
    });

    if (!res.ok) {
      // Log the status + Strapi's error name only: the visitor gets a generic
      // message, and the submitted personal data stays out of the logs.
      const detail = await res.json().catch(() => null);
      console.error(
        "blog-contact route: Strapi rejected submission",
        res.status,
        detail?.error?.name || "",
        detail?.error?.message || ""
      );
      return Response.json({ error: "Submission failed" }, { status: 502 });
    }

        // Google Sheet + email. The lead is already in Strapi, so a failure here is only logged.
    try {
      const gs = await fetch(process.env.GOOGLE_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({ ...data, secret: process.env.GOOGLE_SCRIPT_SECRET }),
        signal: AbortSignal.timeout(10000),
      });
      const out = await gs.json();
      if (!out.ok) console.error("Sheet/email error:", out);
    } catch (err) {
      console.error("Sheet/email error:", err);
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("blog-contact route error:", error);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
