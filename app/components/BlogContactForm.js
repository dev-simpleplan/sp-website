"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// Sidebar form on the blog inner page. Posts to /api/blog-contact, which saves
// into Strapi's blog-inner-contact-forms. Input `name`s must match the Strapi
// fields: name, phone_number, email, service_requirements (blog_page_link is
// added on submit).
export default function BlogContactForm() {
  const router = useRouter();
  const sending = useRef(false); // blocks a second submit before React re-renders
  const uid = useId();
  const id = (field) => `${uid}-${field}`;
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/blog-contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(new FormData(e.currentTarget)),
          // The blog post the visitor filled this in on (no query string / hash).
          blog_page_link: window.location.origin + window.location.pathname,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || "Something went wrong");
      // Same as the contact page: go to the thank-you page. The button stays
      // in its "Sending..." state until the navigation happens, so a second
      // click can't send the form twice.
      router.push("/thank-you");
    } catch (error) {
      sending.current = false;
      setStatus("error");
      setErrorMsg(error.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="blog-post-form">
      <div className="blog-post-form-head">
        <p className="blog-post-form-title">
          Let’s get to know ea<span>ch</span> other
        </p>
        <p className="blog-post-form-sub">
          Accelerate your business potential with our dedicated team.
        </p>
      </div>

      <form className="blog-post-form-body" onSubmit={handleSubmit}>
        <div className="blog-post-form-field">
          <label htmlFor={id("name")}>Your Name</label>
          <input
            id={id("name")}
            name="name"
            type="text"
            autoComplete="name"
            placeholder="John Doe"
            maxLength={100}
            required
          />
        </div>
        <div className="blog-post-form-field">
          <label htmlFor={id("phone")}>Phone Number</label>
          <input
            id={id("phone")}
            name="phone_number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="9876543210"
            pattern="[0-9]{6,15}"
            title="Please enter a valid phone number (digits only)"
            maxLength={15}
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "");
            }}
            required
          />
        </div>
        <div className="blog-post-form-field">
          <label htmlFor={id("email")}>Email Address</label>
          <input
            id={id("email")}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            required
          />
        </div>
        <div className="blog-post-form-field">
          <label htmlFor={id("service")}>Service Requirements</label>
          <textarea
            id={id("service")}
            name="service_requirements"
            rows={1}
            placeholder="Tell us what you need"
            maxLength={2000}
            required
          />
        </div>

        {/* Honeypot: hidden from people, bots tend to fill it. */}
        <div className="blog-post-form-hp" aria-hidden="true">
          <label htmlFor={id("website")}>Website</label>
          <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button
          type="submit"
          className="blog-post-form-submit custom-btn"
          disabled={status === "loading"}
        >
          <span>{status === "loading" ? "Sending..." : "Hit Send"}</span>
          <span className="arrow-wrap">
            <svg className="arrow arrow-1" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M0.878125 11.6667L0 10.7885L9.53854 1.25H3.75V0H11.6667V7.91667H10.4167V2.12813L0.878125 11.6667Z"
                fill="currentColor"
              />
            </svg>
            <svg className="arrow arrow-2" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M0.878125 11.6667L0 10.7885L9.53854 1.25H3.75V0H11.6667V7.91667H10.4167V2.12813L0.878125 11.6667Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </button>

        <div aria-live="polite">
          {status === "error" && (
            <p className="blog-post-form-msg is-error" role="alert">
              {errorMsg}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
