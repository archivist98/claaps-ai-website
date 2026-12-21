import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { RiseObserver } from '@/components/motion/RiseObserver';
import { capabilities } from '@/content/capabilities';
import { site } from '@/content/site';
import { archivo, atkinson } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: site.url ? new URL(site.url) : undefined,
  title: {
    default: `${site.name}: practical AI built for real business impact`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  // Without a verified domain this is a review build: keep it out of search indexes.
  robots: site.url ? { index: true, follow: true } : { index: false, follow: false },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#D5DED6',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const menuCapabilities = capabilities.map(({ id, label }) => ({ id, name: label }));

  return (
    <html suppressHydrationWarning lang="en" className={`${archivo.variable} ${atkinson.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('claaps-theme')==='dark'){document.documentElement.dataset.theme='dark'}}catch{}`,
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: site.company,
              ...(site.url ? { url: site.url, logo: site.url + '/brand/claaps-logo.png' } : {}),
            }).replace(/</g, '\\u003c'),
          }}
        />
        <Header capabilities={menuCapabilities} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <RiseObserver />
      </body>
    </html>
  );
}
