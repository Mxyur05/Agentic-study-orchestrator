import type { Metadata, Viewport } from "next";
import { SecurityLock } from "@/components/SecurityLock";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false
};

export const metadata: Metadata = {
  title: "Bhai — BrainHeaters Agentic Study Orchestrator",
  description:
    "macOS-inspired Agentic Super-Agent unifying Pluto, Kabir, Lilic, and Uzi with Zod-validated tool calling, fallback reliability, and live Action Cards.",
  icons: {
    icon: [{ url: "/bhai-emblem.svg?v=4", type: "image/svg+xml" }],
    shortcut: "/bhai-emblem.svg?v=4"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-blue-500/25">
        <SecurityLock />
        {children}
      </body>
    </html>
  );
}