import React from "react";
import Link from "next/link";
import NestedProjectTabs, { ProjectTabItem } from "@/components/NestedProjectTabs";

const PROJECT_TABS: ProjectTabItem[] = [
  {
    id: "5c13967",
    title: "Home Remodeling",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        <path d="M9 21v-6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6" />
      </svg>
    ),
    images: [
      { id: 524, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376648/nextlevelhandy/images/g1-1__png.png", alt: "Home Remodeling Project 1" },
      { id: 525, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376648/nextlevelhandy/images/g2-1__png.png", alt: "Home Remodeling Project 2" },
      { id: 526, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376649/nextlevelhandy/images/g3-1__png.png", alt: "Home Remodeling Project 3" },
      { id: 539, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376649/nextlevelhandy/images/g4__png.png", alt: "Home Remodeling Project 4" },
      { id: 540, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376650/nextlevelhandy/images/g5__png.png", alt: "Home Remodeling Project 5" },
      { id: 541, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376650/nextlevelhandy/images/g6__png.png", alt: "Home Remodeling Project 6" },
      { id: 542, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376645/nextlevelhandy/images/bath1__jpg.jpg", alt: "Custom Bathroom Remodel 1" },
      { id: 543, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376645/nextlevelhandy/images/bath2__jpg.jpg", alt: "Custom Bathroom Remodel 2" },
      { id: 544, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376649/nextlevelhandy/images/bath3__jpg.jpg", alt: "Custom Bathroom Remodel 3" },
      { id: 545, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376655/nextlevelhandy/images/kit1__jpg.jpg", alt: "Custom Kitchen Remodel 1" },
      { id: 546, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376655/nextlevelhandy/images/kit2__jpg.jpg", alt: "Custom Kitchen Remodel 2" },
      { id: 547, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376656/nextlevelhandy/images/kit3__jpg.jpg", alt: "Custom Kitchen Remodel 3" },
    ],
  },
  {
    id: "1bdd744",
    title: "Expert Installations",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
    images: [
      { id: 1320, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376651/nextlevelhandy/images/gg1__jpg.jpg", alt: "Expert Installation 1" },
      { id: 1321, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376651/nextlevelhandy/images/gg2__jpg.jpg", alt: "Expert Installation 2" },
      { id: 1322, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376652/nextlevelhandy/images/gg3__jpg.jpg", alt: "Expert Installation 3" },
      { id: 1323, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376652/nextlevelhandy/images/gg4__jpg.jpg", alt: "Expert Installation 4" },
      { id: 1324, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376652/nextlevelhandy/images/gg5__jpg.jpg", alt: "Expert Installation 5" },
      { id: 1325, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376652/nextlevelhandy/images/gg6__jpg.jpg", alt: "Expert Installation 6" },
      { id: 1326, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376658/nextlevelhandy/images/win1__jpg.jpg", alt: "Window Installation 1" },
      { id: 1327, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376658/nextlevelhandy/images/win2__jpg.jpg", alt: "Window Installation 2" },
      { id: 1328, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376658/nextlevelhandy/images/win3__jpg.jpg", alt: "Window Installation 3" },
      { id: 1329, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376647/nextlevelhandy/images/floor1__jpg.jpg", alt: "Flooring Installation 1" },
      { id: 1350, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376648/nextlevelhandy/images/floor2__jpg.jpg", alt: "Flooring Installation 2" },
      { id: 1351, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376648/nextlevelhandy/images/floor3__jpg.jpg", alt: "Flooring Installation 3" },
    ],
  },
  {
    id: "cf776b1",
    title: "Repairs & Maintenance",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
    images: [
      { id: 1330, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376653/nextlevelhandy/images/ggg1__jpg.jpg", alt: "Repairs & Maintenance 1" },
      { id: 1331, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376652/nextlevelhandy/images/ggg2__jpg.jpg", alt: "Repairs & Maintenance 2" },
      { id: 1332, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376653/nextlevelhandy/images/ggg3__jpg.jpg", alt: "Repairs & Maintenance 3" },
      { id: 1333, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376654/nextlevelhandy/images/ggg4__jpg.jpg", alt: "Repairs & Maintenance 4" },
      { id: 1334, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376653/nextlevelhandy/images/ggg5__jpg.jpg", alt: "Repairs & Maintenance 5" },
      { id: 1335, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376653/nextlevelhandy/images/ggg6__jpg.jpg", alt: "Repairs & Maintenance 6" },
      { id: 1336, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/dry-1__jpg.jpg", alt: "Drywall Repair 1" },
      { id: 1337, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/dry2__jpg.jpg", alt: "Drywall Repair 2" },
      { id: 1338, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376647/nextlevelhandy/images/dry4__jpg.jpg", alt: "Drywall Repair 3" },
      { id: 1339, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376647/nextlevelhandy/images/dry5__jpg.jpg", alt: "Drywall Repair 4" },
      { id: 1352, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376654/nextlevelhandy/images/h1__jpg.jpg", alt: "Handyman Repair 1" },
      { id: 1353, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376654/nextlevelhandy/images/h2__jpg.jpg", alt: "Handyman Repair 2" },
    ],
  },
  {
    id: "8cf9300",
    title: "General Contracting",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <line x1="9" y1="8" x2="15" y2="8" />
        <line x1="9" y1="12" x2="15" y2="12" />
        <line x1="9" y1="16" x2="13" y2="16" />
      </svg>
    ),
    images: [
      { id: 1340, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376653/nextlevelhandy/images/gggg1__jpg.jpg", alt: "General Contracting 1" },
      { id: 1341, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376653/nextlevelhandy/images/gggg2__jpg.jpg", alt: "General Contracting 2" },
      { id: 1342, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376654/nextlevelhandy/images/gggg3__jpg.jpg", alt: "General Contracting 3" },
      { id: 1343, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376654/nextlevelhandy/images/gggg4__jpg.jpg", alt: "General Contracting 4" },
      { id: 1344, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376654/nextlevelhandy/images/gggg5__jpg.jpg", alt: "General Contracting 5" },
      { id: 1345, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376654/nextlevelhandy/images/gggg6__jpg.jpg", alt: "General Contracting 6" },
      { id: 1346, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376650/nextlevelhandy/images/gen1__jpg.jpg", alt: "General Contracting Build 1" },
      { id: 1347, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376651/nextlevelhandy/images/gen22__jpg.jpg", alt: "General Contracting Build 2" },
      { id: 1348, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376652/nextlevelhandy/images/gen33__jpg.jpg", alt: "General Contracting Build 3" },
      { id: 1349, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376651/nextlevelhandy/images/gen44__jpg.jpg", alt: "General Contracting Build 4" },
      { id: 1354, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376651/nextlevelhandy/images/gen55__jpg.jpg", alt: "General Contracting Build 5" },
      { id: 1355, url: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376655/nextlevelhandy/images/h3__jpg.jpg", alt: "General Contracting Build 6" },
    ],
  },
];

export default function RecentProjectSection() {
  return (
    <section
      className="elementor-element elementor-element-3b15e5c e-con-full e-flex e-con e-parent nlh-projects-section"
      data-id="3b15e5c"
      data-element_type="container"
      aria-label="Recent Projects"
    >
      <div
        className="elementor-element elementor-element-15e899f e-con-full e-flex e-con e-child nlh-projects-inner"
        data-id="15e899f"
        data-element_type="container"
      >
        <div
          className="elementor-element elementor-element-8adc900 e-con-full e-flex e-con e-child nlh-projects-container"
          data-id="8adc900"
          data-element_type="container"
        >
          <div
            className="elementor-element elementor-element-3f858bc e-con-full e-flex e-con e-child nlh-projects-content"
            data-id="3f858bc"
            data-element_type="container"
          >
            {/* Eyebrow Badge */}
            <div className="nlh-projects-header">
              <div className="nlh-projects-badge">
                <span className="nlh-projects-badge-dot" aria-hidden="true" />
                <span>Recent Projects</span>
              </div>

              <h2 className="elementor-heading-title elementor-size-default nlh-projects-title">
                Our Latest{" "}
                <span className="nlh-projects-title-accent">
                  Completed Projects
                </span>
              </h2>

              <div className="nlh-projects-divider" aria-hidden="true">
                <span className="nlh-projects-bar-primary" />
                <span className="nlh-projects-bar-secondary" />
              </div>

              <p className="nlh-projects-subtitle">
                Explore our verified craftsmanship across Bradley, Bourbonnais,
                and Kankakee County. Click any photo to inspect full-resolution details.
              </p>
            </div>

            {/* Nested Project Tabs (4 images per row x 3 rows = 12 images) */}
            <div
              className="elementor-element elementor-element-1a51787 elementor-widget elementor-widget-nested-tabs nlh-projects-tabs-widget"
              data-id="1a51787"
              data-element_type="widget"
              data-widget_type="nested-tabs.default"
            >
              <div className="elementor-widget-container">
                <NestedProjectTabs tabs={PROJECT_TABS} columns={4} />
              </div>
            </div>

            {/* View More Images CTA Button */}
            <div className="nlh-projects-more-wrap">
              <Link href="/our-works/" className="nlh-projects-more-btn">
                <span>View More Images</span>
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
              </Link>
              <span className="nlh-projects-more-note">
                Explore 67+ full project photos &amp; before-and-after sliders
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
