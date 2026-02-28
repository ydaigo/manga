'use client';

import { I18nProvider } from '@/lib/i18n';
import Sidebar from './Sidebar';

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <I18nProvider>
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </I18nProvider>
  );
}
