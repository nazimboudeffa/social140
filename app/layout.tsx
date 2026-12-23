import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Social140",
  description: "Un réseau social texte, 140 caractères max.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Providers>{children}</Providers>
        <Script
          defer
          data-domain="social140.com"
          src="https://plausible.codewithadu.de/js/script.js"
        />
      </body>
    </html>
  );
}
