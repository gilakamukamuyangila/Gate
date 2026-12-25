import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kampung 2005: Rumah & Resi",
  description:
    "2D grid-based Indonesian life-sim, house & utility engineering sandbox, and 2005 postal parcel minigame.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}
