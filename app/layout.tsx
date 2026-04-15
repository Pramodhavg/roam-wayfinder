import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ROAM (WayFinder)",
  description: "Inbound Lead Pipeline - Kanban Board",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen bg-slate-950">
        {children}
      </body>
    </html>
  );
}
