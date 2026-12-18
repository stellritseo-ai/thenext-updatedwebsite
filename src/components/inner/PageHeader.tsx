import React from "react";
import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
}) {
  return (
    <section className="nlh-elec-page-header">
      {/* Background image + electrical dark navy vertical gradient overlay */}
      <div className="nlh-elec-page-header-bg" aria-hidden="true">
        <img
          src="https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376645/nextlevelhandy/images/broad__jpg.jpg"
          alt=""
          className="nlh-elec-page-header-img"
        />
        <div className="nlh-elec-page-header-gradient" />
      </div>

      {/* Ambient orange & blue glow blobs matching electrical/PageHeader.tsx */}
      <div className="nlh-elec-page-header-blobs" aria-hidden="true">
        <div className="nlh-elec-blob-orange" />
        <div className="nlh-elec-blob-blue" />
      </div>

      <div className="nlh-elec-container nlh-elec-page-header-inner">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="nlh-elec-breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((bc, idx) => (
              <React.Fragment key={bc.label}>
                {idx > 0 && <span className="nlh-elec-bc-sep">/</span>}
                {bc.href ? (
                  <Link href={bc.href} className="nlh-elec-bc-link">
                    {bc.label}
                  </Link>
                ) : (
                  <span className="nlh-elec-bc-current">{bc.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        {eyebrow && (
          <div className="nlh-elec-eyebrow-dark">
            <span className="nlh-elec-pulse-dot" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
        )}

        <h1 className="nlh-elec-page-title">{title}</h1>

        {subtitle && <p className="nlh-elec-page-subtitle">{subtitle}</p>}
      </div>
    </section>
  );
}
