import React from "react";
import Link from "next/link";
import PageHeader from "@/components/inner/PageHeader";
import ProcessSection from "@/components/home/ProcessSection";
import CtaSection from "@/components/home/CtaSection";
import { getCmsContent } from "@/lib/cms";
import BookOnlineTrigger from "@/components/BookOnlineTrigger";

const HUB_TRUST_ITEMS = [
  {
    title: "Upfront Flat-Rate Prices",
    sub: "See Your Price Before You Book",
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },
  {
    title: "$0 Material Markups",
    sub: "Receipt Cost Only — No Surprises",
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <polyline points="9 15 11 17 15 13" />
      </svg>
    ),
  },
  {
    title: "Insured & BBB A+ Rated",
    sub: "30 Years Experience in Bradley",
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
  },
  {
    title: "Nextdoor Faves 2024–2026",
    sub: "5-Star Google, Thumbtack & BBB",
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
];

export default async function ServicesHubPage() {
  const cms = await getCmsContent();
  const services = cms.popularServices.items;

  return (
    <div className="nlh-services-hub-page nlh-elec-page nlh-dp-page">
      <PageHeader
        eyebrow="Upfront Flat-Rate Handyman Services"
        title="Handyman Repairs & Small Home Projects"
        subtitle="See the price before you book, with zero material markups and online scheduling across Bradley, Bourbonnais, Kankakee, and a 30-mile radius."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
      />

      {/* Trust Highlights Strip */}
      <section className="nlh-dp-proof-strip">
        <div className="nlh-dp-container">
          <div className="nlh-dp-hub-trust-grid">
            {HUB_TRUST_ITEMS.map((item) => (
              <div key={item.title} className="nlh-dp-hub-trust-item">
                <span className="nlh-dp-hub-trust-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <div>
                  <strong className="nlh-dp-hub-trust-title">{item.title}</strong>
                  <span className="nlh-dp-hub-trust-sub">{item.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upfront Handyman Services Grid */}
      <section className="nlh-dp-section is-slate">
        <div className="nlh-dp-container">
          <div className="nlh-dp-header-center">
            <div className="nlh-dp-badge">
              <span className="nlh-dp-badge-dot" aria-hidden="true" />
              <span>{cms.popularServices.badge}</span>
            </div>
            <h2 className="nlh-dp-h2">{cms.popularServices.heading}</h2>
            <div className="nlh-dp-bars is-center" aria-hidden="true">
              <span className="nlh-dp-bar-primary" />
              <span className="nlh-dp-bar-secondary" />
            </div>
            <p className="nlh-dp-sub-center">{cms.popularServices.intro}</p>
          </div>

          <div className="nlh-popsvc-grid">
            {services.map((svc) => (
              <article key={svc.id} className="nlh-popsvc-card">
                <div className="nlh-popsvc-media">
                  <img
                    src={svc.image}
                    alt={`${svc.name} — starting at ${svc.startingPrice}`}
                    loading="lazy"
                    className="nlh-popsvc-img"
                  />
                  <div className="nlh-popsvc-media-grad" aria-hidden="true" />
                  <span className="nlh-popsvc-cat">{svc.category}</span>
                  <span className="nlh-popsvc-price-pill">
                    Starting at <strong>{svc.startingPrice}</strong>
                  </span>
                </div>
                <div className="nlh-popsvc-body">
                  <h3 className="nlh-popsvc-card-title">
                    <Link href={svc.href || `/quote/?service=${svc.id}`}>
                      {svc.name}
                    </Link>
                  </h3>
                  <p className="nlh-popsvc-card-desc">{svc.description}</p>
                  {svc.included && (
                    <p className="nlh-popsvc-included">
                      <strong>Included:</strong> {svc.included}
                    </p>
                  )}
                  <div className="nlh-popsvc-card-footer">
                    <Link
                      href={svc.href || `/quote/?service=${svc.id}`}
                      className="nlh-popsvc-link"
                    >
                      <span>Price &amp; Book →</span>
                    </Link>
                    <span className="nlh-popsvc-time">{svc.estimatedTime}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="nlh-popsvc-bottom-bar">
            <div className="nlh-popsvc-bottom-text">
              <strong>{cms.popularServices.bottomNote}</strong>
              <span>
                Every visit has a $125 1-hour minimum service charge. Same-visit
                add-on rates apply only on services with an &ldquo;Additional …
                (same visit)&rdquo; line in our price list (such as an
                additional ceiling fan at $175 or shelf at $60).
              </span>
            </div>
            <div className="nlh-popsvc-bottom-actions">
              <Link href="/quote/" className="nlh-popsvc-btn-orange">
                Open Instant Price Calculator →
              </Link>
              <BookOnlineTrigger className="nlh-popsvc-btn-dark">
                Book Online Now
              </BookOnlineTrigger>
            </div>
          </div>
        </div>
      </section>

      <ProcessSection data={cms.howItWorks} />
      <CtaSection data={cms.closingCta} business={cms.business} />
    </div>
  );
}
