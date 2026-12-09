import type { Metadata, Viewport } from "next";
import { callsGoTo } from "@/lib/voice";
import "./globals.css";

/** Read at build time, like the page: only a number without calling keeps the SMS-only tab title. */
export function generateMetadata(): Metadata {
  const smsOnly = Boolean(process.env.TELNYX_PHONE_NUMBER) && !callsGoTo();
  return smsOnly
    ? { title: "Telnyx SMS on Vercel", description: "Text your Telnyx number and watch the message arrive." }
    : { title: "Telnyx calls and texts on Vercel", description: "Call or text your Telnyx number and watch it arrive." };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0d0f" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
