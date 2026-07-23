import type { Metadata } from "next";
import { Hanken_Grotesk, Fraunces } from "next/font/google";
import "./globals.css";
import { INIT_SCRIPT } from "@/lib/theme";

// Body: humanist grotesk (clean, warm). Display: Fraunces (editorial serif).
const bodyFont = Hanken_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
});
const displayFont = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
});

export const metadata: Metadata = {
  title: "LifeVault",
  description: "Private family life OS",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* no-flash theme init: sets .dark + data-accent/data-style before paint */}
        <script dangerouslySetInnerHTML={{ __html: INIT_SCRIPT }} />
      </head>
      {/* suppressHydrationWarning: browser extensions (e.g. password managers)
          inject attributes on <body> before React hydrates. */}
      <body className="min-h-full" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
