import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GITHUB_RELEASES_FALLBACK_URL,
  formatApkSize,
  getLatestAndroidRelease,
  parseGitHubReleasePayload,
  selectApkAsset,
} from '../lib/app-release.ts';

describe('app-release helpers', () => {
  it('formats byte sizes cleanly', () => {
    assert.equal(formatApkSize(14712227), '14.0 MB');
    assert.equal(formatApkSize(512 * 1024), '512 KB');
    assert.equal(formatApkSize(0), null);
    assert.equal(formatApkSize(null), null);
  });

  it('prefers .apk asset over checksum files and skips untrusted hosts', () => {
    const selected = selectApkAsset([
      {
        name: 'SHA256SUMS.txt',
        content_type: 'text/plain',
        size: 85,
        browser_download_url:
          'https://github.com/hasnizihar/Shalah-SL/releases/download/v1.1.2/SHA256SUMS.txt',
      },
      {
        name: 'bad.apk',
        content_type: 'application/vnd.android.package-archive',
        size: 1000,
        browser_download_url: 'https://evil.example.com/bad.apk',
      },
      {
        name: 'SalahSL-v1.1.2.apk',
        content_type: 'application/vnd.android.package-archive',
        size: 14712227,
        browser_download_url:
          'https://github.com/hasnizihar/Shalah-SL/releases/download/v1.1.2/SalahSL-v1.1.2.apk',
      },
    ]);

    assert.equal(selected?.name, 'SalahSL-v1.1.2.apk');
  });

  it('parses a GitHub release payload and ignores draft releases', () => {
    const parsed = parseGitHubReleasePayload({
      tag_name: 'v1.1.2',
      draft: false,
      published_at: '2026-12-15T01:53:57Z',
      html_url: 'https://github.com/hasnizihar/Shalah-SL/releases/tag/v1.1.2',
      assets: [
        {
          name: 'SalahSL-v1.1.2.apk',
          content_type: 'application/vnd.android.package-archive',
          size: 14712227,
          browser_download_url:
            'https://github.com/hasnizihar/Shalah-SL/releases/download/v1.1.2/SalahSL-v1.1.2.apk',
        },
      ],
    });

    assert.equal(parsed.version, 'v1.1.2');
    assert.equal(parsed.apkName, 'SalahSL-v1.1.2.apk');
    assert.equal(parsed.sizeLabel, '14.0 MB');
    assert.equal(
      parsed.apkUrl,
      'https://github.com/hasnizihar/Shalah-SL/releases/download/v1.1.2/SalahSL-v1.1.2.apk',
    );

    const draft = parseGitHubReleasePayload({
      tag_name: 'v1.2.0',
      draft: true,
      assets: [],
    });
    assert.equal(draft.apkUrl, null);
    assert.equal(draft.releasePageUrl, GITHUB_RELEASES_FALLBACK_URL);
  });

  it('falls back safely when GitHub API returns an error status', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response('rate limited', { status: 403 });

    try {
      const release = await getLatestAndroidRelease();
      assert.equal(release.apkUrl, null);
      assert.equal(release.version, null);
      assert.equal(release.releasePageUrl, GITHUB_RELEASES_FALLBACK_URL);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
