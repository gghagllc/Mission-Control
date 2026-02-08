import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from 'next/link';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mission Control - Personal Dashboard",
  description: "Your personal command center for activities, tasks, and finances.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-full bg-background`}>
        {/* Navigation Header */}
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto flex h-14 items-center px-4">
            <div className="mr-4 flex">
              <Link href="/" className="mr-6 flex items-center space-x-2">
                <span className="text-lg font-bold">🎯 Mission Control</span>
              </Link>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
              <Link
                href="/dashboard"
                className="transition-colors hover:text-foreground/80 text-foreground"
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/activities"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                Activities
              </Link>
              <Link
                href="/dashboard/calendar"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                Calendar
              </Link>
              <Link
                href="/dashboard/search"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                Search
              </Link>
              <Link
                href="/dashboard/networth"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                Net Worth
              </Link>
            </nav>

            {/* Mobile Navigation */}
            <nav className="flex md:hidden items-center space-x-4 text-sm">
              <Link href="/dashboard" className="text-foreground hover:text-foreground/80">
                📋
              </Link>
              <Link href="/dashboard/activities" className="text-foreground/60 hover:text-foreground/80">
                📋
              </Link>
              <Link href="/dashboard/calendar" className="text-foreground/60 hover:text-foreground/80">
                📅
              </Link>
              <Link href="/dashboard/search" className="text-foreground/60 hover:text-foreground/80">
                🔍
              </Link>
              <Link href="/dashboard/networth" className="text-foreground/60 hover:text-foreground/80">
                💰
              </Link>
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </main>
        
        {/* Toast Notifications */}
        <ToastProvider />

        {/* Footer */}
        <footer className="border-t">
          <div className="container mx-auto px-4 py-6">
            <div className="text-center text-sm text-muted-foreground">
              <p>Mission Control Dashboard • Phase D: Production Ready</p>
              <p className="mt-1">Polished UI • Comprehensive Testing • Ready to Deploy</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}