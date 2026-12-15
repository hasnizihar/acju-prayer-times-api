import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Download } from 'lucide-react';
import { ANDROID_DOWNLOAD_PATH } from './app-release';
import { appName, gitConfig } from './shared';

export function BrandLogo() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 512 512"
      fill="none"
      role="img"
      aria-label={appName}
      className="shrink-0"
    >
      <rect x="16" y="16" width="480" height="480" rx="112" fill="#0A0A0A" stroke="#262626" strokeWidth="14" />
      <path
        d="M 216.02 106.5 A 158 158 0 1 0 399.5 289.98 A 130 130 0 1 1 216.02 106.5 Z"
        fill="#10B981"
      />
      <line x1="304" y1="204" x2="304" y2="128" stroke="#F5F5F5" strokeWidth="30" strokeLinecap="round" />
      <line x1="304" y1="204" x2="366" y2="240" stroke="#F5F5F5" strokeWidth="30" strokeLinecap="round" />
      <circle cx="304" cy="204" r="22" fill="#F5F5F5" />
    </svg>
  );
}

export function NavDownloadButton({ className }: { className?: string }) {
  return (
    <a
      href={ANDROID_DOWNLOAD_PATH}
      aria-label="Download SalahSL Android APK"
      title="Download latest SalahSL Android APK"
      className={`inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${className ?? ''}`}
    >
      <Download className="size-3.5 shrink-0" />
      <span>Download App</span>
    </a>
  );
}

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <BrandLogo />,
      children: <NavDownloadButton className="ms-3 sm:hidden" />,
    },
    links: [
      { text: 'Prayer Times', url: '/' },
      { text: 'Docs', url: '/docs', active: 'nested-url' },
      { text: 'API Reference', url: '/docs/api-reference' },
      { text: 'Status', url: '/status' },
      {
        type: 'custom',
        on: 'nav',
        secondary: false,
        children: <NavDownloadButton className="lg:hidden ms-2" />,
      },
      {
        type: 'custom',
        on: 'all',
        secondary: true,
        children: <NavDownloadButton />,
      },
    ],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
