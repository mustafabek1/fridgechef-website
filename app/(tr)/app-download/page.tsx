import type { Metadata } from 'next';
import AppDownloadPage, { type DownloadSearchParams } from '@/components/AppDownloadPage';
import { dictionaries } from '@/content';
import { pageMetadata } from '@/lib/metadata';

const t = dictionaries.tr;

export const metadata: Metadata = {
  ...pageMetadata('tr', '/app-download', t.meta.getTitle, t.meta.getDescription),
  robots: { index: false, follow: true },
};

export default async function Page({ searchParams }: { searchParams: Promise<DownloadSearchParams> }) {
  return <AppDownloadPage locale="tr" t={t} searchParams={await searchParams} />;
}
