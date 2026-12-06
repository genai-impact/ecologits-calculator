import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import type { ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { QueryProvider } from "@/components/query-provider";

import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://calculator.ecologits.ai"),
  title: {
    default: "EcoLogits Calculator",
    template: "%s | EcoLogits Calculator",
  },
  description:
    "Estimate the energy, carbon and water footprint of generative AI inference.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  icons: { icon: "/assets/ecologits-logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${schibsted.variable} h-full`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var t=localStorage.getItem("ecologits-theme");if(t==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}})()',
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <QueryProvider>
          <Header />
          <main className="mx-auto w-full max-w-[1240px] flex-1 px-5 py-12 sm:px-10 sm:py-14">
            {children}
          </main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
