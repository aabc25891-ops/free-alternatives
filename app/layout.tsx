import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CurrencyProvider } from "./components/CurrencyProvider";
import Header from "./components/Header";
import { Analytics } from "@vercel/analytics/next";
import { SITE_NAME, SITE_URL } from "@/lib/site";
const inter = Inter({ subsets: ["latin"] });
import Link from "next/link";



export const metadata: Metadata = {
  openGraph: { siteName: SITE_NAME, type: "website", title: `${SITE_NAME}: Free Alternatives to Paid Software`, description: "Find free and open-source alternatives to paid apps like Photoshop, Notion and Cursor. Compare prices and see what stays free." },
  twitter: { card: "summary_large_image" },
  
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: Free Alternatives to Paid Software`,
    template: `%s | ${SITE_NAME}`,
  },
  
  
  description:
    "Find free and open-source alternatives to paid apps like Photoshop, Notion and Cursor. Compare prices, see what stays free and save every year.",
  verification: { google: ["1A-zESw98vZgifMEoRNZmFXdXsONgytiYE5Qr2D4lHs", "xlV4qAqmxdpv4f406UtGebhNXCRcSVKaozJ9I2-sCg4"] },  
};


export default function RootLayout({
  children,
  
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-900`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              url: SITE_URL,
            }),
          }}
        />
        <CurrencyProvider>
          <Header />
          {children}
          <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link href="/submit" className="font-semibold text-green-700 underline">
                Submit a tool
              </Link>
              <Link href="/categories" className="underline">Categories</Link>
              <Link href="/calculator" className="underline">Savings calculator</Link>
              <a
                href="https://logo.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Logos provided by Logo.dev
              </a>
            </div>
          </footer>
          
          
          
          
          
          
          
          
          
          
        </CurrencyProvider>
        <Analytics />
      </body>
    </html>
  );
}