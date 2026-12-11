import { headers } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Dict } from '@/content/tr';
import { INSTAGRAM_URL, PLAY_STORE_URL, appStoreCampaignUrl, prefix, type Locale } from '@/lib/site';
import { LogoMark } from './Logo';

export type DownloadSearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * Campaign name for App Store Connect: `?ct=` wins, then `utm_campaign`, else the page's own default.
 * Apple allows up to 40 characters; anything outside letters, digits, `-` and `_` is dropped.
 */
function campaignName(params: DownloadSearchParams, locale: Locale): string {
  const raw = first(params.ct) ?? first(params.utm_campaign) ?? '';
  const clean = raw.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  return clean || `app-download-${locale}`;
}

/** The query string to carry over when this page sends the visitor to the other language. */
function queryString(params: DownloadSearchParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) search.append(key, item);
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

/** True when the browser's first language is Turkish (or it sends none, as some crawlers do). */
function prefersTurkish(acceptLanguage: string): boolean {
  const primary = acceptLanguage.split(',')[0]?.trim().toLowerCase() ?? '';
  return primary === '' || primary.startsWith('tr');
}

/**
 * Short link for Instagram ads and the bio. iPhone and iPad go straight to the App Store with a
 * campaign tag, Android to Google Play once PLAY_STORE_URL is set. Everyone else sees this page:
 * the Turkish page sends non-Turkish browsers to the English one, and Android visitors are told
 * the Android version is on its way instead of being shown an App Store button they can't use.
 */
export default async function AppDownloadPage({
  locale,
  t,
  searchParams,
}: {
  locale: Locale;
  t: Dict;
  searchParams: DownloadSearchParams;
}) {
  const requestHeaders = await headers();
  const userAgent = requestHeaders.get('user-agent') ?? '';
  const appStoreUrl = appStoreCampaignUrl(campaignName(searchParams, locale));

  if (/iPhone|iPad|iPod/.test(userAgent)) redirect(appStoreUrl);
  if (PLAY_STORE_URL && /Android/i.test(userAgent)) redirect(PLAY_STORE_URL);
  // `?lang=tr` keeps someone on the Turkish page even if their browser is set to another language.
  if (locale === 'tr' && first(searchParams.lang) !== 'tr' && !prefersTurkish(requestHeaders.get('accept-language') ?? '')) {
    redirect(`/en/app-download${queryString(searchParams)}`);
  }

  const android = /Android/i.test(userAgent);
  const g = t.get;
  const width = locale === 'tr' ? 182 : 144;

  return (
    <section className="relative isolate overflow-hidden">
      <div
        className="pointer-events-none absolute left-1/2 top-[-12rem] -z-10 size-[42rem] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl"
        aria-hidden="true"
      />
      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
        <LogoMark className="size-20 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)]" />
        <p className="mt-7 text-xs font-semibold uppercase tracking-widest text-brand">{g.kicker}</p>
        <h1 className="mt-3 text-balance font-display text-[2.4rem] leading-[1.02] sm:text-5xl">{g.title}</h1>
        <p className="mt-5 max-w-md text-pretty text-lg text-fg-2">{g.body}</p>

        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {g.points.map((point) => (
            <li key={point} className="rounded-full border border-line px-3 py-1 text-sm text-fg-2">
              {point}
            </li>
          ))}
        </ul>

        {android ? (
          <div className="mt-9 w-full max-w-sm rounded-3xl border border-brand/40 bg-brand/10 p-6">
            <p className="font-display text-xl">{g.androidTitle}</p>
            <p className="mt-2 text-pretty text-fg-2">{g.androidBody}</p>
            <a
              href={INSTAGRAM_URL}
              className="mt-5 inline-flex h-12 items-center justify-center rounded-full bg-brand px-6 font-semibold text-ink"
            >
              {g.androidCta}
            </a>
          </div>
        ) : (
          <>
            <a href={appStoreUrl} className="mt-9 inline-block p-1">
              <img src={`/badges/app-store-${locale}.svg`} alt={t.chrome.badgeAlt} width={width} height={48} className="h-14 w-auto" />
            </a>
            {PLAY_STORE_URL && (
              <a href={PLAY_STORE_URL} className="mt-4 inline-flex h-12 items-center gap-2 rounded-full border border-current px-5 font-semibold text-fg">
                {t.chrome.playLabel}
              </a>
            )}
            <p className="mt-3 text-sm text-fg-3">{g.note}</p>

            <div className="mt-10 hidden flex-col items-center gap-3 rounded-3xl border border-line p-5 md:flex">
              <img src={`/qr/app-store-${locale}.svg`} alt={t.chrome.qrAlt} width={136} height={136} className="size-[136px] rounded-xl" />
              <p className="text-sm text-fg-2">{t.chrome.qrLabel}</p>
            </div>
            <p className="mt-8 text-sm text-fg-3 md:hidden">{g.phoneHint}</p>
          </>
        )}

        <Link href={prefix(locale) || '/'} className="mt-8 text-sm font-semibold text-fg-2 underline-offset-4 hover:text-fg hover:underline">
          {g.more} →
        </Link>
      </div>
    </section>
  );
}
