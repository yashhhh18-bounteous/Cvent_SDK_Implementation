import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Harbor Events",
  description: "Hotel and cruise event management platform powered by Cvent integration.",
};

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/dashboard", label: "Dashboard" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground antialiased">
        <div className="mx-auto min-h-screen max-w-6xl px-4 py-6 sm:px-6">
          <header className="mb-8 rounded-xl border border-border bg-card px-4 py-4 shadow-sm sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <Link className="text-xl font-semibold text-navy" href="/">
                Harbor Events
              </Link>
              <nav className="flex items-center gap-3">
                {navLinks.map((link) => (
                  <Link
                    className="rounded-md px-3 py-2 text-sm font-medium text-navy transition hover:bg-gold-soft"
                    href={link.href}
                    key={link.href}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
