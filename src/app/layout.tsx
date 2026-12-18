import React from "react";
import type { Metadata } from "next";
import siteData from "@/data/siteData.json";
import { getCmsContent } from "@/lib/cms";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LiveChatWidget from "@/components/LiveChatWidget";
import SitePopupModal from "@/components/SitePopupModal";
import { BookingModalProvider } from "@/components/BookingModalProvider";
import { SiteContactProvider } from "@/components/SiteContactProvider";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsContent();
  return {
    metadataBase: new URL("https://thenextlevelhandymanllc.com"),
    title: cms.seo.title,
    description: cms.seo.description,
    alternates: {
      canonical: cms.seo.canonicalUrl || "https://thenextlevelhandymanllc.com/",
    },
    icons: {
      icon: siteData.favicon,
      apple: siteData.favicon,
    },
    openGraph: {
      type: "website",
      url: cms.seo.canonicalUrl || "https://thenextlevelhandymanllc.com/",
      title: cms.seo.title,
      description: cms.seo.description,
      siteName: cms.business.name,
      images: [{ url: cms.seo.ogImage || siteData.pages.home.ogImage }],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

function buildLocalBusinessJsonLd(business: {
  name: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
}) {
  const digits = (business.phoneDisplay || "").replace(/\D/g, "");
  const formattedSchemaPhone =
    digits.length === 10
      ? `+1-${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
      : business.phoneHref?.replace(/^tel:/i, "") || "+1-815-401-2059";

  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": "https://thenextlevelhandymanllc.com/#business",
    name: business.name || "The Next Level Handyman LLC",
    url: "https://thenextlevelhandymanllc.com/",
    telephone: formattedSchemaPhone,
    email: business.email || "thenextlevelhandymanllc@gmail.com",
    image:
      "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/cropped-logo-4__png.png",
    logo: "https://res.cloudinary.com/ifarew1o/image/upload/f_auto,q_auto/v1797376646/nextlevelhandy/images/cropped-logo-4__png.png",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "349 S Fulton Ave",
      addressLocality: "Bradley",
      addressRegion: "IL",
      postalCode: "60915",
      addressCountry: "US",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "17:00",
      },
    ],
    areaServed: [
      { "@type": "City", name: "Bradley, IL" },
      { "@type": "City", name: "Bourbonnais, IL" },
      { "@type": "City", name: "Kankakee, IL" },
      { "@type": "City", name: "Manteno, IL" },
      { "@type": "City", name: "Momence, IL" },
      { "@type": "City", name: "Grant Park, IL" },
      { "@type": "City", name: "Herscher, IL" },
      { "@type": "City", name: "Bonfield, IL" },
      { "@type": "City", name: "Aroma Park, IL" },
      { "@type": "City", name: "Hopkins Park, IL" },
      { "@type": "City", name: "Reddick, IL" },
      { "@type": "City", name: "Chebanse, IL" },
      { "@type": "City", name: "St. Anne, IL" },
      { "@type": "City", name: "Watseka, IL" },
      { "@type": "City", name: "Clifton, IL" },
      { "@type": "City", name: "Ashkum, IL" },
      { "@type": "City", name: "Peotone, IL" },
      { "@type": "City", name: "Beecher, IL" },
      { "@type": "City", name: "Wilmington, IL" },
      { "@type": "City", name: "Manhattan, IL" },
    ],
    sameAs: [
      "https://www.facebook.com/TheNextLevelHandymanLLC/",
      "https://www.bbb.org/us/il/bradley/profile/handyman/the-next-level-handyman-llc-0654-1000104199",
      "https://www.thumbtack.com/il/bradley/handyman/next-level-handyman-llc/service/452984072054259724",
    ],
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cms = await getCmsContent();
  const jsonLd = buildLocalBusinessJsonLd(cms.business);

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Roboto:wght@400;500;700&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
      </head>
      <body className="nlh-site-body">
        <SiteContactProvider
          initialContact={{
            businessName: cms.business.name,
            phoneDisplay: cms.business.phoneDisplay,
            phoneHref: cms.business.phoneHref,
            email: cms.business.email,
            emailHref: `mailto:${cms.business.email}`,
            address: cms.business.address,
          }}
        >
          <BookingModalProvider>
            <Header />
            <main id="content" className="site-main">
              {children}
            </main>
            <Footer />
            <LiveChatWidget />
            <SitePopupModal />
          </BookingModalProvider>
        </SiteContactProvider>
      </body>
    </html>
  );
}
