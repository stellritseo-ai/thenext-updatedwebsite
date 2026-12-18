import React from "react";
import Link from "next/link";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import GalleryWithLightbox from "@/components/GalleryWithLightbox";
import CtaSection from "@/components/home/CtaSection";
import PageHeader from "./PageHeader";
import { extractPageContent, PageContentNode } from "./extractPageContent";

export default function DedicatedWorksPage({
  pageTitle,
  elements,
}: {
  pageTitle: string;
  elements: PageContentNode[];
}) {
  const data = extractPageContent(elements, pageTitle);

  return (
    <div className="nlh-elec-page nlh-dp-page">
      <PageHeader
        eyebrow="Projects Portfolio • 30+ Years Craftsmanship"
        title={pageTitle}
        subtitle="Explore our real before & after transformations and completed residential & commercial craftsmanship across Bradley, Bourbonnais, and Kankakee."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: pageTitle }]}
      />

      {/* Portfolio Proof & Stats Bar */}
      <section className="nlh-dp-proof-strip">
        <div className="nlh-dp-container">
          <div className="nlh-dp-proof-grid">
            <div className="nlh-dp-proof-item">
              <span className="nlh-dp-proof-val">
                {data.galleryImages.length}+
              </span>
              <span className="nlh-dp-proof-lbl">Verified Project Photos</span>
            </div>
            <div className="nlh-dp-proof-item">
              <span className="nlh-dp-proof-val">
                {data.beforeAfterItems.length}
              </span>
              <span className="nlh-dp-proof-lbl">
                Interactive Before &amp; Afters
              </span>
            </div>
            <div className="nlh-dp-proof-item">
              <span className="nlh-dp-proof-val">30+ Yrs</span>
              <span className="nlh-dp-proof-lbl">Local Craftsmanship</span>
            </div>
            <div className="nlh-dp-proof-item">
              <span className="nlh-dp-proof-val">100%</span>
              <span className="nlh-dp-proof-lbl">Real Work • Zero Stock</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Before & After Transformations */}
      {data.beforeAfterItems.length > 0 && (
        <section className="nlh-dp-section is-white">
          <div className="nlh-dp-container">
            <div className="nlh-dp-header-center">
              <div className="nlh-dp-badge">
                <span className="nlh-dp-badge-dot" aria-hidden="true" />
                <span>Our Amazing Before &amp; After Work</span>
              </div>
              <h2 className="nlh-dp-h2">
                Recent <span className="nlh-dp-accent">Transformations</span>
              </h2>
              <div className="nlh-dp-bars is-center" aria-hidden="true">
                <span className="nlh-dp-bar-primary" />
                <span className="nlh-dp-bar-secondary" />
              </div>
              <p className="nlh-dp-sub-center">
                Drag the center handle left or right on any project below to
                inspect real before-and-after results delivered by The Next
                Level Handyman team.
              </p>
            </div>

            <div className="nlh-dp-ba-grid">
              {data.beforeAfterItems.map((item, idx) => (
                <div key={item.id} className="nlh-dp-ba-card">
                  <div className="nlh-dp-ba-header">
                    <span className="nlh-dp-ba-num">Project 0{idx + 1}</span>
                    <span className="nlh-dp-ba-hint">Drag ↔</span>
                  </div>
                  <div className="nlh-dp-ba-slider-wrap">
                    <BeforeAfterSlider
                      beforeUrl={item.beforeUrl}
                      afterUrl={item.afterUrl}
                      beforeLabel={item.beforeLabel}
                      afterLabel={item.afterLabel}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 2: Full Project Gallery (All Photos with Lightbox) */}
      {data.galleryImages.length > 0 && (
        <section className="nlh-dp-section is-slate">
          <div className="nlh-dp-container">
            <div className="nlh-dp-header-center">
              <div className="nlh-dp-badge">
                <span className="nlh-dp-badge-dot" aria-hidden="true" />
                <span>Completed Work Gallery</span>
              </div>
              <h2 className="nlh-dp-h2">
                Recent <span className="nlh-dp-accent">Work</span>
              </h2>
              <div className="nlh-dp-bars is-center" aria-hidden="true">
                <span className="nlh-dp-bar-primary" />
                <span className="nlh-dp-bar-secondary" />
              </div>
              <p className="nlh-dp-sub-center">
                Click any photo to view full-resolution details of our kitchens,
                bathrooms, drywall, flooring, windows, and general contracting
                projects.
              </p>
            </div>

            <div className="nlh-dp-gallery-shell">
              <div className="nlh-dp-gallery-topbar">
                <span className="nlh-dp-count-pill">
                  {data.galleryImages.length} Completed Project Photos
                </span>
                <Link href="/free-estimate/" className="nlh-dp-side-all-link">
                  Want results like these? Get a Free Estimate →
                </Link>
              </div>
              <GalleryWithLightbox
                images={data.galleryImages}
                columns={4}
                aspectRatio="3:2"
                gap={16}
              />
            </div>
          </div>
        </section>
      )}

      <CtaSection />
    </div>
  );
}
