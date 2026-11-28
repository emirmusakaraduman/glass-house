import type { Metadata } from "next";
import { Albert_Sans, Hanken_Grotesk } from "next/font/google";
import "@solana/wallet-adapter-react-ui/styles.css";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { THEME_SCRIPT } from "@/components/providers/ThemeProvider";

// Root: only html/body, the font and providers. Each route group brings its own chrome:
// (marketing) has the top nav and footer, (app) has the sidebar, top bar and mobile tab bar.

// Headings: Albert Sans (--font-display). Body and UI: Hanken Grotesk (--font-body). Both are variable fonts.
const albert = Albert_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-display", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-body", display: "swap" });

const DESCRIPTION = "Earn in USDC, borrow in USDC: home and car loans on Solana where every loan is public, no identity is, and we take the first loss.";

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to the deployed URL so OpenGraph links are absolute.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "GlassHouse: home and car loans anyone can audit", template: "%s · GlassHouse" },
  description: DESCRIPTION,
  openGraph: { type: "website", siteName: "GlassHouse", title: "GlassHouse: transparent home and car loans on Solana", description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: "GlassHouse: transparent home and car loans on Solana", description: DESCRIPTION },
  // Browser auto-translation wraps text in <font> tags; React then crashes when the wallet modal
  // closes ("This page couldn't load"). The UI is English on purpose, so translation is off.
  other: { google: "notranslate" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-theme is set by THEME_SCRIPT before the first paint (dark when nothing is stored), so the
    // server's "dark" may differ from the client's: suppressHydrationWarning covers that one attribute.
    // translate="no": browser auto-translation wraps text in <font> tags and React crashes when the
    // wallet modal closes; the UI is English on purpose.
    <html lang="en" translate="no" className={`${albert.variable} ${hanken.variable}`} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
