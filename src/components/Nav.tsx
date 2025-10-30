'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Role = 'TRABAJADOR'|'JEFE'|'ADMIN'|null;
export default function Nav({ authed, role }: { authed: boolean; role: Role }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(()=>{ setOpen(false); }, [pathname]);

  const can = {
    dashboard: authed,
    recibos: authed,                 // todos logueados
    bandeja: authed && (role==='JEFE' || role==='ADMIN'),
  };

  const LinkItem = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      className={`block rounded-lg px-3 py-2 text-sm ${pathname?.startsWith(href) ? 'bg-zinc-200 dark:bg-zinc-700  font-medium' : 'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
    >
      {label}
    </Link>
  );

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-14 border-b backdrop-blur">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
          <button onClick={()=>setOpen(true)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border md:hidden" aria-label="Abrir menú">
            <svg width="20" height="20" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2"/></svg>
          </button>
          <Link href={authed ? '/dashboard' : '/login'} className="text-sm font-semibold">Recibos</Link>
          <div />
        </div>
      </header>

      <aside className="fixed left-0 top-14 z-40 hidden h-[calc(100vh-56px)] w-64 border-r md:block">
        <div className="p-3">
          <div className="mb-3 p-3 text-xs uppercase">Menú</div>
          <nav className="space-y-1">
            {can.dashboard && LinkItem('/dashboard','Dashboard')}
            {can.recibos && LinkItem('/recibos','Mis recibos')}
            {can.bandeja && LinkItem('/bandeja','Bandeja')}
            {authed ? LinkItem('/login','Salir') : LinkItem('/login','Ingresar')}
          </nav>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0" onClick={()=>setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85vw] shadow-xl">
            <div className="flex items-center justify-between border-b p-3">
              <span className="text-sm font-semibold">Menú</span>
              <button onClick={()=>setOpen(false)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border" aria-label="Cerrar menú">
                <svg width="18" height="18" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6l-12 12" stroke="currentColor" strokeWidth="2"/></svg>
              </button>
            </div>
            <nav className="p-3 space-y-1">
              {can.dashboard && LinkItem('/dashboard','Dashboard')}
              {can.recibos && LinkItem('/recibos','Mis recibos')}
              {can.bandeja && LinkItem('/bandeja','Bandeja')}
              {authed ? LinkItem('/login','Salir') : LinkItem('/login','Ingresar')}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
