import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Kinéopolos — SaaS pour kinésithérapeutes",
  description:
    "Agenda, dossiers, IA clinique, dictée, protocoles, téléconsultation, Sesam-Vitale. Édité par TECH-CONSULTING.",
  authors: [{ name: "TECH-CONSULTING", url: "https://tech-consult-ing.fr" }],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Kinéopolos",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#085456",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-[family-name:var(--font-body)]">
        {children}
      </body>
    </html>
  );
}
