import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/archivo/standard.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource-variable/noto-sans-arabic";
import "./globals.css";

// Link crawlers need an absolute, public image URL in the initial HTML.
const configuredSite =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NETLIFY === "true"
    ? "https://mominali.tech"
    : "https://momin-ali-ifix.vercel.app");
// This value is embedded in the exported HTML. Accept a public origin only.
if (!URL.canParse(configuredSite)) {
  throw new Error("Invalid public site origin");
}
const site = new URL(configuredSite);
if (
  site.protocol !== "https:" ||
  site.username ||
  site.password ||
  site.pathname !== "/" ||
  site.search ||
  site.hash
) {
  throw new Error("NEXT_PUBLIC_SITE_URL must be a plain HTTPS origin");
}
const title = "Momin Ali | iFix Repair · iPhone Repair Specialist";
const description =
  "Momin Ali repairs iPhones in Rawalpindi and Islamabad. Explore eight services and get a quote. Also serving Lahore, with mail-in repair available.";
const image = new URL("/studio/ifix-momin-ali.jpg?v=2", site).href;
const alt =
  "Momin Ali using a microscope to inspect an iPhone, with the iFix Repair logo and Rawalpindi–Islamabad service area";

export const metadata: Metadata = {
  metadataBase: site,
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "iFix Repair",
    locale: "en_PK",
    url: site.href,
    title,
    description,
    images: [
      {
        url: image,
        secureUrl: image,
        type: "image/jpeg",
        width: 1200,
        height: 630,
        alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: image, alt }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "iPhone repair by Momin Ali",
    serviceType: "iPhone repair",
    url: site.href,
    areaServed: ["Islamabad", "Rawalpindi", "Lahore"].map((name) => ({
      "@type": "City",
      name,
    })),
    provider: {
      "@type": "Person",
      name: "Momin Ali",
      jobTitle: "iPhone repair technician",
      email: "contact@mominali.tech",
      telephone: "+923120123816",
      image: new URL("/momin/lab-sitting-relaxed.jpeg", site).href,
      sameAs: [
        "https://www.instagram.com/momin__512",
        "https://www.tiktok.com/@momin_ali_512",
      ],
    },
  };
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          as="image"
          href="/studio/bench-828.avif"
          type="image/avif"
          media="(max-width:740px)"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/studio/bench-1200.avif"
          type="image/avif"
          media="(min-width:741px)"
          fetchPriority="high"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(profile).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
