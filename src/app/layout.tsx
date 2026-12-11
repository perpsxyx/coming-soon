import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/config/site";
import DevtoolsGuard from "@/components/DevtoolsGuard";

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: "#101010",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-montreal">
        {children}
        <DevtoolsGuard />
      </body>
    </html>
  );
}