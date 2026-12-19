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
  title: "Agentic Study Orchestrator",
  description:
    "Agentic study workspace unifying Notes, QBanks, Tutor Q&A, and Ordinance Policy with Zod-validated tool calling, fallback reliability, and live Action Cards.",
  icons: {
    icon: [{ url: "/orchestrator-emblem.svg?v=5", type: "image/svg+xml" }],
    shortcut: "/orchestrator-emblem.svg?v=5"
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