import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "የወንጌል ማህበርተኞች መዝገብ",
  description: "የወርሃዊ ገቢና ወጪ መዝገብ",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#1f6fbf", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="am">
      <body className="antialiased">{children}</body>
    </html>
  );
}
