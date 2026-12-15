export const GITHUB_RELEASE_API_URL =
  'https://api.github.com/repos/hasnizihar/Shalah-SL/releases/latest';
export const GITHUB_RELEASES_FALLBACK_URL =
  'https://github.com/hasnizihar/Shalah-SL/releases/latest';
export const GITHUB_RELEASES_LIST_URL =
  'https://github.com/hasnizihar/Shalah-SL/releases';
export const ANDROID_DOWNLOAD_PATH = '/api/download/android';

export interface GitHubReleaseAsset {
  name?: string | null;
  content_type?: string | null;
  size?: number | null;
  browser_download_url?: string | null;
}

export interface GitHubReleasePayload {
  tag_name?: string | null;
  name?: string | null;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string | null;
  html_url?: string | null;
  assets?: GitHubReleaseAsset[] | null;
}

export interface AndroidReleaseInfo {
  version: string | null;
  tagName: string | null;
  apkName: string | null;
  apkUrl: string | null;
  sizeBytes: number | null;
  sizeLabel: string | null;
  publishedAt: string | null;
  releasePageUrl: string;
}

const FALLBACK_RELEASE: AndroidReleaseInfo = {
  version: null,
  tagName: null,
  apkName: null,
  apkUrl: null,
  sizeBytes: null,
  sizeLabel: null,
  publishedAt: null,
  releasePageUrl: GITHUB_RELEASES_FALLBACK_URL,
};

function isTrustedGitHubUrl(rawUrl: string | null | undefined): rawUrl is string {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return (
      parsed.hostname === 'github.com' ||
      parsed.hostname.endsWith('.github.com') ||
      parsed.hostname.endsWith('.githubusercontent.com')
    );
  } catch {
    return false;
  }
}

export function formatApkSize(bytes: number | null | undefined): string | null {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) {
    return null;
  }
  const megabytes = bytes / (1024 * 1024);
  if (megabytes < 1) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${megabytes.toFixed(1)} MB`;
}

export function selectApkAsset(
  assets: GitHubReleaseAsset[] | null | undefined,
): GitHubReleaseAsset | null {
  if (!Array.isArray(assets) || assets.length === 0) return null;

  const validAssets = assets.filter((asset) =>
    isTrustedGitHubUrl(asset?.browser_download_url),
  );

  const byExtension = validAssets.find((asset) =>
    asset.name?.trim().toLowerCase().endsWith('.apk'),
  );
  if (byExtension) return byExtension;

  const byContentType = validAssets.find(
    (asset) => asset.content_type === 'application/vnd.android.package-archive',
  );
  return byContentType || null;
}

export function parseGitHubReleasePayload(
  payload: GitHubReleasePayload | null | undefined,
): AndroidReleaseInfo {
  if (!payload || typeof payload !== 'object' || payload.draft) {
    return { ...FALLBACK_RELEASE };
  }

  const tagName =
    typeof payload.tag_name === 'string' && payload.tag_name.trim()
      ? payload.tag_name.trim()
      : null;

  const releasePageUrl = isTrustedGitHubUrl(payload.html_url)
    ? payload.html_url
    : GITHUB_RELEASES_FALLBACK_URL;

  const apkAsset = selectApkAsset(payload.assets);
  const sizeBytes =
    apkAsset && typeof apkAsset.size === 'number' && apkAsset.size > 0
      ? apkAsset.size
      : null;

  return {
    version: tagName,
    tagName,
    apkName: apkAsset?.name?.trim() || null,
    apkUrl: apkAsset?.browser_download_url || null,
    sizeBytes,
    sizeLabel: formatApkSize(sizeBytes),
    publishedAt:
      typeof payload.published_at === 'string' ? payload.published_at : null,
    releasePageUrl,
  };
}

export async function getLatestAndroidRelease(): Promise<AndroidReleaseInfo> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'SalahSL-Web',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const res = await fetch(GITHUB_RELEASE_API_URL, {
      headers,
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000),
    });

    if (!res.ok) {
      return { ...FALLBACK_RELEASE };
    }

    const payload = (await res.json()) as GitHubReleasePayload;
    return parseGitHubReleasePayload(payload);
  } catch {
    return { ...FALLBACK_RELEASE };
  }
}
