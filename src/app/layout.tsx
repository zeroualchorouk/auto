import type { Metadata } from "next";
import { Inter, Outfit, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import Link from 'next/link';

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({ 
  weight: ['300', '400', '500', '600', '700'],
  subsets: ["arabic"], 
  variable: "--font-arabic" 
});

export const metadata: Metadata = {
  title: "أوتو ماستر ستارز | تقييم الموظفين",
  description: "المنصة الرسمية لتقييم أداء فريق عمل أوتو ماستر الجزائر.",
};

import Navbar from "@/components/Navbar";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body 
        className={`${inter.variable} ${outfit.variable} ${ibmPlexSansArabic.variable} font-sans antialiased text-white`}
        suppressHydrationWarning
      >
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen pb-12">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
