import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Nav from '@/components/Nav';
import { getCurrentUser } from '@/lib/session';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = { title: 'Recibos', description: 'MVP' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { authed, me } = await getCurrentUser();
  const role = me?.rol ?? null;

  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50`}>
        <Nav authed={authed} role={role as any} />
        <div className="pt-14 md:pl-64">
          <main className="mx-auto max-w-7xl p-4 sm:p-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
