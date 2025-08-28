import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { AppShell } from '@/components/layout/app-shell';
import { AccessibilityProvider } from '@/components/accessibility/accessibility-provider';

// Use Inter as fallback while Inclusive Sans is loaded via globals.css
const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Hai Helper - NDIS Budget Management',
  description: 'Professional NDIS budget management and planning tool for participants and carers',
  keywords: 'NDIS, budget, disability, planning, Australia, accessibility',
  authors: [{ name: 'Hai Helper Team' }],
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#7b6ef6',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU" suppressHydrationWarning>
      <body className="font-inclusive-sans">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AccessibilityProvider>
            <AppShell>
              <div id="main-content">
                {children}
              </div>
            </AppShell>
            <Toaster richColors position="top-right" />
          </AccessibilityProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}