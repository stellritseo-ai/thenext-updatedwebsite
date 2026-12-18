import React from "react";
import {
  CmsSiteContent,
  DEFAULT_CMS_CONTENT,
} from "@/lib/cms";
import BookOnlineTrigger from "@/components/BookOnlineTrigger";

export default function ProcessSection({
  data = DEFAULT_CMS_CONTENT.howItWorks,
}: {
  data?: CmsSiteContent["howItWorks"];
}) {
  return (
    <section
      className="elementor-element elementor-element-4bfc468 e-con-full e-flex e-con e-parent nlh-process-section"
      data-id="4bfc468"
      data-element_type="container"
      aria-label="How It Works"
    >
      <div className="nlh-process-bg-overlay" aria-hidden="true" />

      <div
        className="elementor-element elementor-element-bbec2e9 e-con-full e-flex e-con e-child nlh-process-inner"
        data-id="bbec2e9"
        data-element_type="container"
      >
        {/* Header Block */}
        <div
          className="elementor-element elementor-element-2cd4491 e-con-full e-flex e-con e-child nlh-process-header"
          data-id="2cd4491"
          data-element_type="container"
        >
          <div className="nlh-process-badge">
            <span className="nlh-process-badge-dot" aria-hidden="true" />
            <span>{data.badge}</span>
          </div>

          <h2 className="elementor-heading-title elementor-size-default nlh-process-title">
            {data.heading}
          </h2>

          <div className="nlh-process-desc">
            <p>{data.intro}</p>
          </div>
        </div>

        {/* 3 Step Cards Grid */}
        <div
          className="elementor-element elementor-element-41be5c5 e-con-full e-flex e-con e-child nlh-process-grid"
          data-id="41be5c5"
          data-element_type="container"
        >
          <div className="nlh-process-connector" aria-hidden="true" />
          {data.steps.map((step) => (
            <div
              key={step.stepNumber}
              className="e-con-full e-flex e-con e-child nlh-process-card"
            >
              <div className="nlh-process-card-top-accent" aria-hidden="true" />

              <div className="nlh-process-step-tag">
                <span className="nlh-process-step-num">
                  Step {step.stepNumber}
                </span>
              </div>

              <div className="nlh-process-icon-pod">
                <div className="nlh-process-icon-wrap">
                  <img
                    src={step.iconUrl}
                    alt={step.title}
                    loading="lazy"
                    className="nlh-process-icon-img"
                  />
                </div>
              </div>

              <div className="nlh-process-card-heading">
                <h3 className="nlh-process-card-title">{step.title}</h3>
              </div>

              <div className="nlh-process-card-desc">
                <p>{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Book Online Now CTA */}
        <div className="nlh-process-cta-wrap">
          <BookOnlineTrigger className="nlh-process-book-btn">
            <span>{data.ctaText || "Book Online Now"}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </BookOnlineTrigger>
          <p className="nlh-process-booking-tip">
            Have a lockbox code, gate or door code, directions, or a promotion
            or coupon code? Add it in the <strong>Additional details</strong>{" "}
            box when you book.
          </p>
        </div>
      </div>
    </section>
  );
}
