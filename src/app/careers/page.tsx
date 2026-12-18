import React from "react";
import type { Metadata } from "next";
import PageHeader from "@/components/inner/PageHeader";
import CareersForm from "@/components/CareersForm";
import { getCmsContent } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Careers — Handyman Jobs in Bradley, IL | The Next Level Handyman LLC",
  description:
    "Now hiring skilled Handyman technicians in Bradley & Kankakee County. Starting pay $25/hr + 10% commission on every job + $20 per 5-star review. Apply online.",
  alternates: {
    canonical: "https://thenextlevelhandymanllc.com/careers/",
  },
};

const COMP_HIGHLIGHTS = [
  {
    value: "$25/hr",
    label: "Starting Base Pay",
    detail: "Guaranteed hourly base pay starting from day one.",
  },
  {
    value: "+10%",
    label: "Job Commission",
    detail: "Earn 10% commission on every completed job.",
  },
  {
    value: "+$20",
    label: "Per 5-Star Review",
    detail: "Direct cash bonus for every 5-star homeowner review.",
  },
  {
    value: "No Cap",
    label: "Unlimited Earnings",
    detail: "Mon–Fri (9 AM–5 PM) schedule with weekends off.",
  },
];

const ROLE_SNAPSHOT = [
  { label: "Starting Base", value: "$25 / hour" },
  { label: "Commission", value: "10% on every job" },
  { label: "Review Bonus", value: "$20 per 5-star review" },
  { label: "Earning Cap", value: "None — uncapped" },
  { label: "Schedule", value: "Mon–Fri · 9 AM–5 PM" },
  { label: "Weekends", value: "Sat–Sun Closed" },
  { label: "Territory", value: "30-mile Bradley radius" },
];

export default async function CareersPage() {
  const cms = await getCmsContent();
  const { phoneDisplay, phoneHref } = cms.business;
  return (
    <div className="nlh-elec-page nlh-dp-page nlh-car-page">
      <PageHeader
        eyebrow="Now Hiring · Bradley, IL & Kankakee County"
        title="Careers — Handyman Technician"
        subtitle="Join a family-owned, faith-guided handyman company where quality craftsmanship, honor, respect, and integrity are rewarded with uncapped pay."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Careers" }]}
      />

      {/* Executive 4-Card Compensation Highlights Strip */}
      <section className="nlh-car-comp-band" aria-label="Compensation Highlights">
        <div className="nlh-dp-container">
          <div className="nlh-car-comp-grid">
            {COMP_HIGHLIGHTS.map((item) => (
              <div key={item.label} className="nlh-car-comp-card">
                <span className="nlh-car-comp-val">{item.value}</span>
                <div className="nlh-car-comp-body">
                  <strong className="nlh-car-comp-title">{item.label}</strong>
                  <p className="nlh-car-comp-desc">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Split: Executive Role Sidebar + 4-Part Online Application */}
      <section className="nlh-car-stage-section">
        <div className="nlh-dp-container">
          <div className="nlh-car-layout">
            {/* Left Sticky Executive Role Sidebar */}
            <aside className="nlh-car-sidebar">
              <div className="nlh-car-role-card">
                <div className="nlh-car-role-glow" aria-hidden="true" />
                <div className="nlh-car-role-pill">
                  <span className="nlh-car-live-dot" aria-hidden="true" />
                  <span>Open Position · Full-Time</span>
                </div>

                <h2 className="nlh-car-role-title">Handyman</h2>
                <p className="nlh-car-role-desc">
                  Serve homeowners across Bradley, Bourbonnais, Kankakee, and
                  nearby towns in Iroquois &amp; Will County with honest
                  flat-rate repairs and installs.
                </p>

                <dl className="nlh-car-snapshot">
                  {ROLE_SNAPSHOT.map((row) => (
                    <div key={row.label} className="nlh-car-snap-row">
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="nlh-car-values-note">
                  <strong>Honor · Respect · Integrity</strong>
                  <span>
                    We show up on time, treat every home with respect, and take
                    pride in doing every job right.
                  </span>
                </div>
              </div>

              <div className="nlh-car-side-box">
                <h3 className="nlh-car-side-title">What We Look For</h3>
                <ul className="nlh-car-req-list" role="list">
                  <li>
                    Hands-on experience with residential handyman repairs &amp;
                    installs
                  </li>
                  <li>
                    Clean, respectful, punctual, and honest homeowner
                    communication
                  </li>
                  <li>
                    Valid Illinois driver&apos;s license, reliable vehicle &amp;
                    core tools
                  </li>
                  <li>Pride in doing every job right the first time</li>
                </ul>
              </div>

              <div className="nlh-car-help-box">
                <div className="nlh-car-help-icon" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </div>
                <div>
                  <strong>Questions Before Applying?</strong>
                  <a href={phoneHref}>Call Us at {phoneDisplay} →</a>
                </div>
              </div>
            </aside>

            {/* Right Complete Online Application Card */}
            <div className="nlh-car-main">
              <div className="nlh-car-app-card">
                <header className="nlh-car-app-head">
                  <div>
                    <div className="nlh-car-app-eyebrow">
                      <span className="nlh-car-eyebrow-dot" aria-hidden="true" />
                      <span>Online Job Application</span>
                    </div>
                    <h2 className="nlh-car-app-title">
                      Apply for the Handyman Position
                    </h2>
                    <p className="nlh-car-app-sub">
                      Complete the 4 quick sections below. Your application,
                      skill ratings, resume, and work photos go straight to our
                      hiring team at The Next Level Handyman LLC.
                    </p>
                  </div>

                  <div className="nlh-car-stepper" aria-hidden="true">
                    <span className="nlh-car-step-chip">
                      <b>01</b> Contact
                    </span>
                    <span className="nlh-car-step-chip">
                      <b>02</b> Experience
                    </span>
                    <span className="nlh-car-step-chip">
                      <b>03</b> Skills (1–5)
                    </span>
                    <span className="nlh-car-step-chip">
                      <b>04</b> Files
                    </span>
                  </div>
                </header>

                <div className="nlh-car-app-body">
                  <CareersForm />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
