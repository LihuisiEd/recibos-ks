// src/app/(app)/dashboard/page.tsx
export const runtime = 'nodejs';
import Link from 'next/link';
import { requireAuth } from '@/lib/guards';
import { getCurrentUser } from '@/lib/session';
import { redirect } from 'next/navigation';


export default async function Dashboard() {
  const { me } = await requireAuth();
  const { authed } = await getCurrentUser();
  if (!authed) redirect('/login');

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center px-4 py-10">
      {/* Sección de saludo */}
      <div className="flex flex-col items-center text-center space-y-4 mb-10">
        <h1 className="text-6xl sm:text-7xl font-extralight bg-linear-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
          Hola
        </h1>
        <span className="text-lg sm:text-xl font-medium">{me?.nombre}</span>

        <div className="py-2 px-6 border border-zinc-500/50 rounded-lg text-xs sm:text-sm font-semibold uppercase shadow-sm">
          {me?.rol}
        </div>
      </div>

      {/* Sección de enlaces */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
        <Link
          href="/recibos"
          className="w-56 h-44 flex items-center justify-center border border-gray-200 rounded-2xl bg-white dark:bg-zinc-800  shadow-sm
            hover:bg-linear-to-r ease-in-out hover:from-zinc-100 hover:to-zinc-200 dark:hover:from-zinc-700 dark:hover:to-zinc-800 hover:shadow-md
            transition-all duration-300 text-gray-800 dark:text-white font-semibold text-lg"
        >
          Mis Recibos
        </Link>

        {['JEFE', 'ADMIN'].includes(me!.rol) && (
          <Link
            href="/bandeja"
            className="w-56 h-44 flex items-center justify-center border border-gray-200 rounded-2xl bg-white dark:bg-zinc-800 shadow-sm
            hover:bg-linear-to-r ease-in-out hover:from-zinc-100 hover:to-zinc-200  hover:shadow-md
            transition-all duration-300 text-gray-800 font-semibold dark:text-white text-lg dark:hover:from-zinc-700 dark:hover:to-zinc-800"
          >
            Bandeja
          </Link>
        )}
      </div>
    </div>
  );
}
