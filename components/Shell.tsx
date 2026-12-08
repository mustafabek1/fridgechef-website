import type { ReactNode } from 'react';
import { display, text } from '@/lib/fonts';
import type { Locale } from '@/lib/site';
import { dictionaries } from '@/content';
import Footer from './Footer';
import Header from './Header';

/**
 * Prerendered dark to match the app's default. Before first paint this picks the
 * saved choice, otherwise the system preference, so the theme never flashes.
 */
const themeScript = `try{var t=localStorage.getItem('theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d)}catch(e){}`;

/** Google Ads account 209-830-3631. The conversion is "App Store tiklamasi (site)" (Outbound click). */
const GOOGLE_ADS_ID = 'AW-18594070124';
const APP_STORE_CLICK_CONVERSION = `${GOOGLE_ADS_ID}/kz1XCJDb98cdEOz8q6JF`;

/**
 * Loads gtag and reports a Google Ads conversion whenever a visitor taps any App Store link
 * (header, hero, footer, download card). One capture-phase listener covers every link, including
 * ones rendered later, and the beacon transport lets the hit finish while the browser leaves.
 */
const gtagScript = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GOOGLE_ADS_ID}');document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href*="apps.apple.com"]');if(a)gtag('event','conversion',{send_to:'${APP_STORE_CLICK_CONVERSION}',transport_type:'beacon'})},true);`;

export default function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = dictionaries[locale];
  return (
    <html
      lang={locale}
      className={`dark ${display.variable} ${text.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} />
        <script dangerouslySetInnerHTML={{ __html: gtagScript }} />
      </head>
      <body className="antialiased">
        <Header locale={locale} t={t.chrome} />
        <main id="main">{children}</main>
        <Footer locale={locale} t={t.chrome} />
      </body>
    </html>
  );
}
