import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Appcharge DemoTool",
  description: "Live mobile store preview tool",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#F7F7F7] font-sans antialiased">{children}</body>
    </html>
  );
}
