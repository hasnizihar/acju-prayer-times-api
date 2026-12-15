import { NextResponse } from 'next/server';
import {
  GITHUB_RELEASES_FALLBACK_URL,
  getLatestAndroidRelease,
} from '@/lib/app-release';

export const dynamic = 'force-dynamic';

export async function GET() {
  const release = await getLatestAndroidRelease();
  const targetUrl =
    release.apkUrl || release.releasePageUrl || GITHUB_RELEASES_FALLBACK_URL;

  const response = NextResponse.redirect(targetUrl, { status: 302 });
  response.headers.set(
    'Cache-Control',
    release.apkUrl
      ? 'public, s-maxage=300, stale-while-revalidate=600'
      : 'no-store',
  );

  return response;
}
