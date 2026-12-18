import React from "react";
import Link from "next/link";
import ContactEstimateForm, {
  type ElementorFormField,
} from "@/components/ContactEstimateForm";
import PageHeader from "./PageHeader";
import { extractPageContent, PageContentNode } from "./extractPageContent";
import { HOUSECALL_PRO_BOOKING_URL, getCmsContent } from "@/lib/cms";

const HANDYMAN_SERVICE_OPTIONS = [
  "General Handyman Repairs / Multiple Tasks",
  "TV Mounting",
  "Light Fixture Replacement",
  "Ceiling Fan Installation",
  "Faucet Replacement",
  "Toilet Installation",
  "Drywall Patch & Repair",
  "Interior Wall Painting",
  "Ceiling Painting",
  "Furniture Assembly",
  "Gutter Cleaning",
  "Dryer Vent Cleaning",
  "Outlet, Switch & Smoke Detector Replacement",
  "Door Repair & Adjustment",
  "Grab Bar Installation",
  "Blind & Curtain Rod Installation",
].join("\n");

const DEFAULT_CONTACT_FIELDS: ElementorFormField[] = [
  {
    _id: "name",
    custom_id: "name",
    field_type: "text",
    field_label: "Full Name",
    placeholder: "Your full name",
    required: "true",
    width: "50",
  },
  {
    _id: "phone",
    custom_id: "phone",
    field_type: "tel",
    field_label: "Phone Number",
    placeholder: "(815) 555-0199",
    required: "true",
    width: "50",
  },
  {
    _id: "email",
    custom_id: "email",
    field_type: "email",
    field_label: "Email Address",
    placeholder: "you@example.com",
    required: "true",
    width: "50",
  },
  {
    _id: "address",
    custom_id: "address",
    field_type: "text",
    field_label: "City / Home Address",
    placeholder: "e.g. Bradley, Bourbonnais, Kankakee",
    required: "true",
    width: "50",
  },
  {
    _id: "service",
    custom_id: "service",
    field_type: "select",
    field_label: "Handyman Service Needed",
    field_options: HANDYMAN_SERVICE_OPTIONS,
    required: "true",
    width: "100",
  },
  {
    _id: "message",
    custom_id: "message",
    field_type: "textarea",
    field_label: "Project Details",
    placeholder:
      "Tell us about your repair or installation project, preferred days, or any helpful notes...",
    required: "true",
    width: "100",
  },
];

export default async function DedicatedContactPage({
  slug,
  pageTitle,
  elements,
}: {
  slug: string;
  pageTitle: string;
  elements: PageContentNode[];
}) {
  const cms = await getCmsContent();
  const { phoneDisplay, phoneHref, email } = cms.business;
  const emailHref = `mailto:${email}`;
  const data = extractPageContent(elements, pageTitle);
  const isEstimate = slug === "free-estimate";

  // Clean handyman-aligned fields (never exposing legacy remodeling dropdowns)
  const fieldsToRender: ElementorFormField[] =
    data.formFields.length > 0
      ? data.formFields.map((f) => {
          const isSelect = f.field_type === "select";
          const rawLabel =
            f.field_label ||
            (isSelect ? "Handyman Service Needed" : f.placeholder) ||
            f.custom_id;
          const cleanLabel =
            rawLabel === "Address" ? "City / Home Address" : rawLabel;
          return {
            ...f,
            field_label: cleanLabel,
            field_options: isSelect
              ? HANDYMAN_SERVICE_OPTIONS
              : f.field_options,
          };
        })
      : DEFAULT_CONTACT_FIELDS;

  return (
    <div className="nlh-elec-page nlh-dp-page nlh-conp-page">
      <PageHeader
        eyebrow={
          isEstimate
            ? "Upfront Flat-Rate Estimate · $0 Material Markups"
            : "The Next Level Handyman LLC · Bradley, IL"
        }
        title={pageTitle || "Contact Us"}
        subtitle={
          isEstimate
            ? "Tell us about your handyman repair or installation project and owner Ken Farris will follow up promptly with an honest, upfront quote."
            : "Have a home repair, fixture install, or honey-do list in mind? Reach out today — serving Bradley, Bourbonnais, Kankakee, and a 30-mile radius."
        }
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: pageTitle || "Contact Us" },
        ]}
      />

      {/* Executive 4-Card Direct Contact Channels Strip */}
      <section className="nlh-conp-channels-band" aria-label="Direct Contact Options">
        <div className="nlh-dp-container">
          <div className="nlh-conp-channels-grid">
            <a href={phoneHref} className="nlh-conp-chan-card is-accent">
              <span className="nlh-conp-chan-icon is-orange" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </span>
              <div className="nlh-conp-chan-body">
                <span className="nlh-conp-chan-label">Call or Text Ken</span>
                <strong className="nlh-conp-chan-val">{phoneDisplay}</strong>
                <span className="nlh-conp-chan-sub">Direct owner line</span>
              </div>
            </a>

            <a
              href={HOUSECALL_PRO_BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="nlh-conp-chan-card"
            >
              <span className="nlh-conp-chan-icon is-navy" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </span>
              <div className="nlh-conp-chan-body">
                <span className="nlh-conp-chan-label">Online Calendar</span>
                <strong className="nlh-conp-chan-val">Book Online ↗</strong>
                <span className="nlh-conp-chan-sub">See real openings</span>
              </div>
            </a>

            <Link href="/quote/" className="nlh-conp-chan-card">
              <span className="nlh-conp-chan-icon is-soft" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="2" width="16" height="20" rx="2" />
                  <line x1="8" y1="6" x2="16" y2="6" />
                  <line x1="8" y1="12" x2="10" y2="12" />
                  <line x1="14" y1="12" x2="16" y2="12" />
                  <line x1="8" y1="16" x2="10" y2="16" />
                  <line x1="14" y1="16" x2="16" y2="16" />
                </svg>
              </span>
              <div className="nlh-conp-chan-body">
                <span className="nlh-conp-chan-label">Flat-Rate Pricing</span>
                <strong className="nlh-conp-chan-val">Instant Price →</strong>
                <span className="nlh-conp-chan-sub">Build a live quote</span>
              </div>
            </Link>

            <div className="nlh-conp-chan-card is-static">
              <span className="nlh-conp-chan-icon is-soft" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </span>
              <div className="nlh-conp-chan-body">
                <span className="nlh-conp-chan-label">Business Hours</span>
                <strong className="nlh-conp-chan-val">Mon–Fri · 9 AM–5 PM</strong>
                <span className="nlh-conp-chan-sub">Sat–Sun: Closed</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Elevated Contact Form + Executive Hub & Map */}
      <section className="nlh-conp-stage-section">
        <div className="nlh-dp-container">
          <div className="nlh-conp-grid">
            {/* Left Column: Elevated Pure-White Contact Form Card */}
            <div className="nlh-conp-form-card">
              <header className="nlh-conp-form-head">
                <div>
                  <div className="nlh-conp-eyebrow">
                    <span className="nlh-conp-eyebrow-dot" aria-hidden="true" />
                    <span>
                      {isEstimate
                        ? "Custom Handyman Estimate"
                        : "Direct Message to Ken Farris"}
                    </span>
                  </div>
                  <h2 className="nlh-conp-form-title">
                    {isEstimate
                      ? "Tell Us About Your Project"
                      : "Send Us a Message"}
                  </h2>
                  <p className="nlh-conp-form-sub">
                    Share your repair or installation details below. We respond
                    promptly during business hours — zero pressure, zero
                    material markups.
                  </p>
                </div>
                <span className="nlh-conp-free-pill">Fast Reply</span>
              </header>

              <div className="nlh-conp-form-body">
                <div className="nlh-con2-form-wrap">
                  <ContactEstimateForm
                    formName={
                      isEstimate ? "Free Estimate Form" : "Contact Us Form"
                    }
                    fields={fieldsToRender}
                    buttonText={
                      isEstimate
                        ? "Request Custom Estimate →"
                        : data.formButtonText || "Send Message →"
                    }
                    buttonAlign="stretch"
                    buttonSize="md"
                    successMessage="Thank you! Your message has been received. Ken will get back to you shortly."
                    errorMessage={`Something went wrong. Please try again or call ${phoneDisplay}.`}
                    requiredMessage="This field is required."
                  />
                </div>

                <div className="nlh-conp-form-trust">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <polyline points="9 12 11 14 15 10" />
                  </svg>
                  <span>
                    Insured · BBB A+ Rated · 30 Years Experience · Your contact
                    information stays strictly private.
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Midnight-Navy Office Hub + Interactive Map */}
            <aside className="nlh-conp-right">
              <div className="nlh-conp-hub-card">
                <div className="nlh-conp-hub-glow" aria-hidden="true" />
                <div className="nlh-conp-hub-status">
                  <span className="nlh-conp-live-dot" aria-hidden="true" />
                  <span>Family Owned in Bradley, IL</span>
                </div>

                <h3 className="nlh-conp-hub-title">
                  The Next Level Handyman LLC
                </h3>
                <p className="nlh-conp-hub-desc">
                  Honor. Respect. Integrity. Serving homeowners within a
                  30-mile radius of Bradley across Kankakee, Iroquois &amp; Will
                  County.
                </p>

                <div className="nlh-conp-hub-list">
                  <a href={phoneHref} className="nlh-conp-hub-row is-link">
                    <span className="nlh-conp-hub-ico" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </span>
                    <div>
                      <small>Direct Phone</small>
                      <strong>{phoneDisplay}</strong>
                    </div>
                  </a>

                  <a
                    href={emailHref}
                    className="nlh-conp-hub-row is-link"
                  >
                    <span className="nlh-conp-hub-ico" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <div>
                      <small>Email</small>
                      <strong>{email}</strong>
                    </div>
                  </a>

                  <div className="nlh-conp-hub-row">
                    <span className="nlh-conp-hub-ico" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </span>
                    <div>
                      <small>Primary Hub</small>
                      <strong>349 S Fulton Ave, Bradley, IL 60915</strong>
                    </div>
                  </div>

                  <div className="nlh-conp-hub-row">
                    <span className="nlh-conp-hub-ico" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    </span>
                    <div>
                      <small>Hours of Operation</small>
                      <strong>Mon–Fri: 9 AM–5 PM · Sat–Sun: Closed</strong>
                    </div>
                  </div>
                </div>

                <div className="nlh-conp-hub-actions">
                  <a
                    href={HOUSECALL_PRO_BOOKING_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-conp-btn-primary"
                  >
                    Book Online Now →
                  </a>
                  <Link href="/quote/" className="nlh-conp-btn-glass">
                    Instant Price
                  </Link>
                </div>
              </div>

              {/* Framed Interactive Google Map Card */}
              <div className="nlh-conp-map-card">
                <div className="nlh-conp-map-chip">
                  <span className="nlh-conp-live-dot" aria-hidden="true" />
                  <span>30-Mile Bradley Coverage</span>
                </div>
                <iframe
                  title="The Next Level Handyman LLC - Bradley, IL"
                  src="https://maps.google.com/maps?q=349%20S%20Fulton%20Ave%20Bradley%2C%20IL%2060915&t=m&z=13&output=embed&iwloc=near"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="nlh-conp-map-iframe"
                />
                <div className="nlh-conp-map-bar">
                  <div>
                    <strong>349 S Fulton Ave</strong>
                    <span>Bradley, IL 60915</span>
                  </div>
                  <a
                    href="https://maps.google.com/?q=349+S+Fulton+Ave+Bradley+IL+60915"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nlh-conp-dir-pill"
                  >
                    Directions ↗
                  </a>
                </div>
              </div>
            </aside>
          </div>

          {/* Bottom 3-Column Coverage & Flat-Rate Summary Strip */}
          <div className="nlh-conp-footer-strip">
            <div className="nlh-conp-fcard">
              <span className="nlh-conp-fcard-tag">Kankakee County</span>
              <p>
                Bradley (HQ), Bourbonnais, Kankakee, Manteno, Momence, Grant
                Park, Herscher, Bonfield, Aroma Park, Hopkins Park, Reddick,
                Chebanse &amp; St. Anne.
              </p>
            </div>
            <div className="nlh-conp-fcard">
              <span className="nlh-conp-fcard-tag">Iroquois &amp; Will County</span>
              <p>
                Watseka, Clifton &amp; Ashkum in Iroquois County, plus Peotone,
                Beecher, Wilmington &amp; Manhattan in Will County.
              </p>
            </div>
            <div className="nlh-conp-fcard">
              <span className="nlh-conp-fcard-tag">Upfront Pricing Promise</span>
              <p>
                $125 1-hour minimum visit charge · $0 material markups (you pay
                exact receipt cost) · Pay only when the work is complete.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
