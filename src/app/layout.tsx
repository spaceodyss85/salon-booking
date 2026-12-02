import type { Metadata } from "next";
import Link from "next/link";
import { SALON } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: `${SALON.name} – Book an appointment`,
  description: SALON.tagline,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              {SALON.name}
            </Link>
            <Link
              href="/book"
              className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Book now
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
