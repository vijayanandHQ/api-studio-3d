import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "API Studio 3D — Spatial HTTP Client & Telemetry Workbench",
  description:
    "Futuristic 3D developer API testing workbench with HTTP request builder, Monaco JSON editor, collapsible response inspector, and local-first history.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
