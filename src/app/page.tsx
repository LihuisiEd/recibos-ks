import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';

export default async function Home() {
  const { authed, me } = await getCurrentUser();
  const role = me?.rol ?? null;

  const can = {
    dashboard: authed,
    recibos: authed,
    bandeja: authed && (role==='JEFE' || role==='ADMIN'),
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl sm:text-2xl font-semibold ">Inicio</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {can.recibos && (
          <Link href="/recibos" className="rounded-xl border bg-white p-4 hover:shadow-sm">
            <div className="text-sm font-medium text-gray-900">Mis recibos</div>
            <div className="text-xs text-gray-500">Crear, editar y enviar.</div>
          </Link>
        )}
        {can.dashboard && (
          <Link href="/dashboard" className="rounded-xl border bg-white p-4 hover:shadow-sm">
            <div className="text-sm font-medium text-gray-900">Dashboard</div>
            <div className="text-xs text-gray-500">Resumen.</div>
          </Link>
        )}
        {can.bandeja && (
          <Link href="/bandeja" className="rounded-xl border bg-white p-4 hover:shadow-sm">
            <div className="text-sm font-medium text-gray-900">Bandeja</div>
            <div className="text-xs text-gray-500">Evaluación de recibos.</div>
          </Link>
        )}
        {!authed && (
          <Link href="/login" className="rounded-xl border bg-white p-4 hover:shadow-sm">
            <div className="text-sm font-medium text-gray-900">Ingresar</div>
            <div className="text-xs text-gray-500">Accede para continuar.</div>
          </Link>
        )}
      </div>
    </div>
  );
}
