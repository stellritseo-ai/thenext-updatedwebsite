import React from "react";
import { getCmsContent } from "@/lib/cms";
import {
  HeroSection,
  ScriptureBand,
  WelcomeSection,
  ServicesSection,
  ProcessSection,
  RecentProjectSection,
  WhyChooseUsSection,
  CtaSection,
  ReviewsSection,
  ServiceAreasSection,
  FaqsSection,
  ContactSection,
} from "@/components/home";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cms = await getCmsContent();

  return (
    <div className="elementor elementor-15 nlh-home-root">
      <HeroSection hero={cms.hero} business={cms.business} />
      <ScriptureBand />
      <WelcomeSection />
      <ServicesSection
        data={cms.popularServices}
        bookingUrl={cms.business.bookingUrl}
      />
      <ProcessSection data={cms.howItWorks} />
      <RecentProjectSection />
      <WhyChooseUsSection
        data={cms.whyChooseUs}
        bookingUrl={cms.business.bookingUrl}
      />
      <ReviewsSection googleReviewsUrl={cms.business.googleReviewsUrl} />
      <ServiceAreasSection data={cms.serviceArea} business={cms.business} />
      <FaqsSection data={cms.faqs} business={cms.business} />
      <CtaSection data={cms.closingCta} business={cms.business} />
      <ContactSection />
    </div>
  );
}
