import type { Metadata } from "next";
import { Geist, Geist_Mono, Public_Sans } from "next/font/google";
import "./globals.css";
import "./bd.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { getBasicInfo } from "./lib/database";
import { getSiteUrl } from "./lib/site";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const publicSans = Public_Sans({ variable: "--font-public", subsets: ["latin"], weight: ["400", "600", "700", "800"] });

export async function generateMetadata(): Promise<Metadata> {
  const basicInfo = await getBasicInfo();
  const siteUrl = await getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: basicInfo?.metaTitle || "Best Dental — Find a Trusted Dentist Near You",
      template: `%s`,
    },
    description:
      basicInfo?.metaDescription ||
      "Best Dental helps you find and compare trusted dentists across California — same-day crowns, Invisalign, emergency dental care, implants and more.",
    keywords: basicInfo?.metaKeywords,
    applicationName: basicInfo?.siteName || "Best Dental",
    openGraph: {
      type: "website",
      siteName: basicInfo?.siteName || "Best Dental",
      title: basicInfo?.ogTitle || "Best Dental",
      description: basicInfo?.ogDescription || "Find and compare trusted dentists near you.",
      images: basicInfo?.ogImage ? [basicInfo.ogImage] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: basicInfo?.twitterTitle || "Best Dental",
      description: basicInfo?.twitterDescription || "Find and compare trusted dentists near you.",
      images: basicInfo?.twitterImage ? [basicInfo.twitterImage] : [],
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const basicInfo = await getBasicInfo();

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${publicSans.variable} antialiased flex flex-col min-h-screen`}>
        <Header basicInfo={basicInfo || undefined} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
