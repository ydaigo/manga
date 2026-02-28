'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n, type Locale } from '@/lib/i18n';

export default function Sidebar() {
  const pathname = usePathname();
  const { t, locale, setLocale } = useI18n();

  const navItems = [
    { href: '/', label: t.nav.dashboard },
    { href: '/characters', label: t.nav.characters },
    { href: '/settings', label: t.nav.settings },
    { href: '/plots', label: t.nav.plots },
    { href: '/synopses', label: t.nav.synopses },
    { href: '/detailed-plots', label: t.nav.detailedPlots },
    { href: '/generate', label: t.nav.generate },
    { href: '/novels', label: t.nav.novels },
    { href: '/history', label: t.nav.history },
  ];

  return (
    <aside className="w-56 bg-gray-900 text-gray-100 min-h-screen flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-lg font-bold">{t.common.appName}</h1>
      </div>
      <nav className="flex-1 p-2">
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-3 py-2 rounded text-sm mb-1 ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-gray-700">
        <div className="flex rounded overflow-hidden text-xs">
          {(['ja', 'en'] as Locale[]).map((lang) => (
            <button
              key={lang}
              onClick={() => setLocale(lang)}
              className={`flex-1 py-1.5 text-center ${
                locale === lang
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {lang === 'ja' ? '日本語' : 'English'}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
