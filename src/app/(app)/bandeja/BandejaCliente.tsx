// src/app/(app)/bandeja/BandejaClient.tsx
'use client';
import { useEffect, useState } from 'react';

export default function BandejaClient() {
    const [rows, setRows] = useState<any[]>([]);
    const [err, setErr] = useState<string | null>(null);
    const [busy, setBusy] = useState<string | null>(null);
    const [openId, setOpenId] = useState<string | null>(null);
    const [detail, setDetail] = useState<any | null>(null);
    const [loadingDetail, setLoadingDetail] = useState(false);

    async function load() {
        const r = await fetch('/api/bandeja', { credentials: 'include', cache: 'no-store' });
        if (!r.ok) { setErr(await r.text()); return; }
        setRows(await r.json());
    }
    useEffect(() => { load(); }, []);

    async function verDetalle(id: string) {
        if (openId === id) { setOpenId(null); setDetail(null); return; }
        setOpenId(id); setLoadingDetail(true); setDetail(null);
        const r = await fetch(`/api/recibos/${id}`, { credentials: 'include', cache: 'no-store' });
        setLoadingDetail(false);
        if (!r.ok) { setErr(await r.text()); return; }
        setDetail(await r.json());
    }

    async function accionar(id: string, accion: 'APROBAR' | 'RECHAZAR' | 'OBSERVAR') {
        const msg = accion === 'APROBAR' ? '¿Aprobar recibo?' :
            accion === 'RECHAZAR' ? '¿Rechazar recibo?' : '¿Observar recibo?';
        const comentario = (accion === 'OBSERVAR' || accion === 'RECHAZAR') ? (prompt(`${msg}\nComentario:`) ?? '') : '';
        if (!confirm(msg)) return;
        setBusy(id + accion);
        const r = await fetch(`/api/recibos/${id}/accion`, {
            method: 'POST', credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accion, comentario })
        });
        setBusy(null);
        if (!r.ok) { alert(await r.text()); return; }
        load();
    }

    if (err) return <div className="p-6">Error: {err}</div>;

    // …tu UI de tabla + detalle aquí, igual que antes…
    return (
        <div className="min-h-screen bg-gray-50 px-4 sm:px-8 py-10">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Título */}
                <h1 className="text-2xl sm:text-3xl font-semibold text-gray-800">
                    Bandeja de Recibos <span className="text-cyan-600">(ENVIADO)</span>
                </h1>

                {/* Tabla principal */}
                <div className="overflow-x-auto rounded-xl shadow-sm border border-gray-200 bg-white">
                    <table className="w-full text-sm text-left text-gray-700">
                        <thead className="bg-gray-100 text-gray-900 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3">ID</th>
                                <th className="px-4 py-3">Usuario</th>
                                <th className="px-4 py-3">Total</th>
                                <th className="px-4 py-3">Items</th>
                                <th className="px-4 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {rows.map((r: any, idx: number) => (
                                <>
                                    <tr
                                        key={r.id}
                                        className={`border-t transition-colors hover:bg-gray-50 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                                            }`}
                                    >
                                        <td className="px-4 py-3 font-medium text-gray-800">{r.id}</td>
                                        <td className="px-4 py-3">{r.createdBy?.email}</td>
                                        <td className="px-4 py-3">S/ {r.total}</td>
                                        <td className="px-4 py-3">{r.items.length}</td>
                                        <td className="px-4 py-3 text-right space-x-2">
                                            {/* Botón Ver Detalle */}
                                            <button
                                                onClick={() => verDetalle(r.id)}
                                                className="px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-300 hover:bg-gray-100 transition"
                                            >
                                                {openId === r.id ? 'Ocultar' : 'Ver'}
                                            </button>

                                            {/* Aprobar */}
                                            <button
                                                disabled={busy === r.id + 'APROBAR'}
                                                onClick={() => accionar(r.id, 'APROBAR')}
                                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${busy === r.id + 'APROBAR'
                                                        ? 'bg-green-300 text-white cursor-not-allowed'
                                                        : 'bg-green-500 hover:bg-green-600 text-white shadow-sm hover:shadow-md'
                                                    }`}
                                            >
                                                {busy === r.id + 'APROBAR' ? 'Procesando…' : 'Aprobar'}
                                            </button>

                                            {/* Observar */}
                                            <button
                                                disabled={busy === r.id + 'OBSERVAR'}
                                                onClick={() => accionar(r.id, 'OBSERVAR')}
                                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${busy === r.id + 'OBSERVAR'
                                                        ? 'bg-yellow-300 text-white cursor-not-allowed'
                                                        : 'bg-yellow-400 hover:bg-yellow-500 text-white shadow-sm hover:shadow-md'
                                                    }`}
                                            >
                                                {busy === r.id + 'OBSERVAR' ? 'Procesando…' : 'Observar'}
                                            </button>

                                            {/* Rechazar */}
                                            <button
                                                disabled={busy === r.id + 'RECHAZAR'}
                                                onClick={() => accionar(r.id, 'RECHAZAR')}
                                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${busy === r.id + 'RECHAZAR'
                                                        ? 'bg-red-300 text-white cursor-not-allowed'
                                                        : 'bg-red-500 hover:bg-red-600 text-white shadow-sm hover:shadow-md'
                                                    }`}
                                            >
                                                {busy === r.id + 'RECHAZAR' ? 'Procesando…' : 'Rechazar'}
                                            </button>
                                        </td>
                                    </tr>

                                    {/* 🔽 Fila de detalle */}
                                    {openId === r.id && (
                                        <tr className="bg-white">
                                            <td colSpan={5} className="px-4 py-3">
                                                {loadingDetail && (
                                                    <div className="text-gray-500">Cargando detalle…</div>
                                                )}

                                                {!loadingDetail && detail && (
                                                    <div className="space-y-3">
                                                        <div className="text-sm text-gray-700">
                                                            <div>
                                                                <b>Solicitante:</b>{' '}
                                                                {detail.createdBy?.nombre ?? detail.createdBy?.email}
                                                            </div>
                                                            <div>
                                                                <b>Tipo:</b> {detail.tipo} &nbsp; <b>Moneda:</b>{' '}
                                                                {detail.moneda}
                                                            </div>
                                                            {detail.observacion && (
                                                                <div className="p-2 border bg-yellow-50">
                                                                    <b>Observación previa:</b> {detail.observacion}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="overflow-x-auto border rounded">
                                                            <table className="w-full text-sm">
                                                                <thead className="bg-gray-100">
                                                                    <tr>
                                                                        <th className="px-2 py-2">Fecha</th>
                                                                        <th className="px-2 py-2">Categoría</th>
                                                                        <th className="px-2 py-2">Razón Social</th>
                                                                        <th className="px-2 py-2">RUC</th>
                                                                        <th className="px-2 py-2">Descripción</th>
                                                                        <th className="px-2 py-2 text-right">Egreso</th>
                                                                        <th className="px-2 py-2 text-right">Saldo</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {detail.items.map((it: any) => (
                                                                        <tr key={it.id} className="border-t">
                                                                            <td className="px-2 py-2">
                                                                                {String(it.fecha).slice(0, 10)}
                                                                            </td>
                                                                            <td className="px-2 py-2">{it.categoria}</td>
                                                                            <td className="px-2 py-2">{it.razonSocial}</td>
                                                                            <td className="px-2 py-2">{it.ruc}</td>
                                                                            <td className="px-2 py-2">{it.descripcion}</td>
                                                                            <td className="px-2 py-2 text-right">{it.egreso}</td>
                                                                            <td className="px-2 py-2 text-right">{it.saldo}</td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>

                                                        <div className="text-right font-medium">
                                                            Total: S/ {detail.total}
                                                        </div>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    )}
                                </>
                            ))}

                            {rows.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-center py-8 text-gray-500 italic"
                                    >
                                        Sin pendientes
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
