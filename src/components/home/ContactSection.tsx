"use client";

import React from "react";
import Link from "next/link";
import ContactEstimateForm, {
  ElementorFormField,
} from "@/components/ContactEstimateForm";
import { useSiteContact } from "@/components/SiteContactProvider";

const CONTACT_BULLETS = [
  "Serving Bradley, IL & Surrounding Communities",
  "100% Satisfaction Guarantee on Workmanship",
  "30 Years of Master Craftsmanship Experience",
];

const HOME_CONTACT_FIELDS: ElementorFormField[] = [
  {
    _id: "4ed8558",
    custom_id: "name",
    field_label: "Full Name",
    placeholder: "John Smith",
    width: "50",
    required: "true",
  },
  {
    _id: "46c1de4",
    custom_id: "field_46c1de4",
    field_type: "tel",
    field_label: "Phone Number",
    placeholder: "(815) 401-2059",
    width: "50",
    required: "true",
  },
  {
    _id: "317efb9",
    custom_id: "email",
    field_type: "email",
    field_label: "Email Address",
    placeholder: "you@example.com",
    width: "50",
    required: "true",
  },
  {
    _id: "c8f5fbb",
    custom_id: "field_c8f5fbb",
    field_label: "Property Address",
    placeholder: "Bradley, IL or nearby town",
    width: "50",
    required: "true",
  },
  {
    _id: "554fa05",
    custom_id: "message",
    field_type: "textarea",
    field_label: "Project Details",
    placeholder:
      "Tell us about your remodel, installation, or repair project and ideal timeline...",
    width: "100",
  },
];

export default function ContactSection() {
  const { phoneDisplay, phoneHref, email, emailHref } = useSiteContact();
  return (
    <section
      id="get-in-touch"
      className="nlh-con2-section"
      aria-label="Contact and Estimate Request"
    >
      <div className="nlh-con2-dots" aria-hidden="true" />

      <div className="nlh-con2-container">
        {/* Centered Header */}
        <div className="nlh-con2-header">
          <div className="nlh-con2-badge">
            <span className="nlh-con2-badge-dot" aria-hidden="true" />
            <span>Get Started Today</span>
          </div>

          <h2 className="nlh-con2-title">
            Elevate Your Property with{" "}
            <span className="nlh-con2-accent">Expert Craftsmanship</span>
          </h2>

          <div className="nlh-con2-bars" aria-hidden="true">
            <span className="nlh-con2-bar-primary" />
            <span className="nlh-con2-bar-secondary" />
          </div>

          <p className="nlh-con2-subtitle">
            Serving Bradley, Kankakee, Bourbonnais, and all surrounding areas
            with precision renovations, reliable repairs, and transparent
            upfront estimates.
          </p>
        </div>

        {/* 12-Col Asymmetric Split Grid */}
        <div className="nlh-con2-grid">
          {/* Left 5-Col: Midnight Navy Direct Contact & Trust Card */}
          <div className="nlh-con2-info-card">
            <div className="nlh-con2-info-grid-bg" aria-hidden="true" />
            <div className="nlh-con2-info-glow" aria-hidden="true" />

            <div className="nlh-con2-info-top">
              <div className="nlh-con2-live-pill">
                <span className="nlh-con2-live-dot" aria-hidden="true" />
                <span>Free On-Site Estimates · Bradley, IL</span>
              </div>

              <h3 className="nlh-con2-info-title">Direct Contact Details</h3>
              <p className="nlh-con2-info-copy">
                Connect with our team at The Next Level Handyman LLC for honest
                guidance, accurate upfront pricing, and dependable scheduling on
                any home or commercial project.
              </p>

              <ul className="nlh-con2-contact-list" role="list">
                <li>
                  <a
                    href={phoneHref}
                    className="nlh-con2-contact-row is-link"
                  >
                    <span
                      className="nlh-con2-icon-pod is-primary"
                      aria-hidden="true"
                    >
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </span>
                    <span className="nlh-con2-contact-meta">
                      <span className="nlh-con2-contact-label">
                        Call or Text Us
                      </span>
                      <span className="nlh-con2-contact-val is-phone">
                        {phoneDisplay}
                      </span>
                    </span>
                  </a>
                </li>

                <li>
                  <a
                    href={emailHref}
                    className="nlh-con2-contact-row is-link"
                  >
                    <span className="nlh-con2-icon-pod" aria-hidden="true">
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <span className="nlh-con2-contact-meta">
                      <span className="nlh-con2-contact-label">Email Us</span>
                      <span className="nlh-con2-contact-val is-email">
                        {email}
                      </span>
                    </span>
                  </a>
                </li>

                <li>
                  <div className="nlh-con2-contact-row">
                    <span className="nlh-con2-icon-pod" aria-hidden="true">
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </span>
                    <span className="nlh-con2-contact-meta">
                      <span className="nlh-con2-contact-label">
                        Service Area
                      </span>
                      <span className="nlh-con2-contact-val">
                        Bradley, IL &amp; 30-Mile Radius (Kankakee, Iroquois &amp; Will Co.)
                      </span>
                    </span>
                  </div>
                </li>

                <li>
                  <div className="nlh-con2-contact-row">
                    <span className="nlh-con2-icon-pod" aria-hidden="true">
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    </span>
                    <span className="nlh-con2-contact-meta">
                      <span className="nlh-con2-contact-label">
                        Working Hours
                      </span>
                      <span className="nlh-con2-contact-val">
                        Mon–Fri: 9 AM–5 PM · Sat–Sun: Closed
                      </span>
                    </span>
                  </div>
                </li>
              </ul>

              {/* Craftsmanship Guarantees */}
              <ul className="nlh-con2-bullets" role="list">
                {CONTACT_BULLETS.map((text) => (
                  <li key={text} className="nlh-con2-bullet">
                    <span className="nlh-con2-bullet-check" aria-hidden="true">
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="nlh-con2-info-footer">
              <div className="nlh-con2-shield-row">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FF6B00"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
                <span>Licensed, Bonded &amp; Insured · BBB Accredited A+</span>
              </div>

              <Link href="/free-estimate/" className="nlh-con2-estimate-link">
                <span>Full Estimate Page</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right 7-Col: Clean Elevated Form Card */}
          <div className="nlh-con2-form-card">
            <div className="nlh-con2-form-top">
              <div>
                <h3 className="nlh-con2-form-title">Get in Touch with Us</h3>
                <p className="nlh-con2-form-sub">
                  Fill out the form below for a fast, free written estimate —
                  replies within one business day.
                </p>
              </div>
              <span className="nlh-con2-form-tag">100% Free Quote</span>
            </div>

            <div className="nlh-con2-form-wrap">
              <ContactEstimateForm
                formName="Home Contact Form"
                fields={HOME_CONTACT_FIELDS}
                buttonText="Send Message & Request Estimate"
              />
            </div>

            <div className="nlh-con2-form-footnote">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>
                Your info stays private — used solely to prepare your free
                project estimate.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
