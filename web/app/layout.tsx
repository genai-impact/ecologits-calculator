import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { QueryProvider } from "@/components/query-provider";

import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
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
      className={`${archivo.variable} h-full`}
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
          <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-6 sm:px-6 sm:py-8">
            {children}
          </main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
