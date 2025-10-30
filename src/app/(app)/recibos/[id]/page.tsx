// src/app/(app)/recibos/[id]/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function ReciboDetalle() {
    const { id } = useParams() as { id?: string };
    const [rec, setRec] = useState<any>(null);
    const [err, setErr] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!id) return; // aún sin params
        const ac = new AbortController();
        (async () => {
            try {
                const r = await fetch(`/api/recibos/${id}`, { signal: ac.signal, credentials: 'include' });
                if (!r.ok) { setErr(await r.text()); return; }
                setRec(await r.json());
            } catch (e: any) { if (e.name !== 'AbortError') setErr('ERROR'); }
        })();
        return () => ac.abort();
    }, [id]);

    if (!id) return <div className="p-6">Cargando…</div>;
    if (err) return <div className="p-6">Error: {err}</div>;
    if (!rec) return <div className="p-6">Cargando…</div>;

    async function enviar() {
        if (busy) return;
        if (!confirm('¿Enviar el recibo? Ya no podrás editarlo.')) return;
        setBusy(true);
        const res = await fetch(`/api/recibos/${rec.id}/enviar`, { method: 'POST', credentials: 'include' });
        setBusy(false);
        if (res.ok) location.reload();
        else alert(await res.text());
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 sm:px-8 py-10">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Encabezado */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <h1 className="text-2xl sm:text-3xl font-semibold text-gray-800">
                        Recibo #{rec.id}
                    </h1>

                    <span
                        className={`px-3 py-1 text-sm rounded-full font-medium shadow-sm ${rec.estado === "BORRADOR"
                                ? "bg-gray-100 text-gray-700"
                                : rec.estado === "ENVIADO"
                                    ? "bg-blue-100 text-blue-700"
                                    : rec.estado === "APROBADO"
                                        ? "bg-green-100 text-green-700"
                                        : rec.estado === "RECHAZADO"
                                            ? "bg-red-100 text-red-700"
                                            : "bg-yellow-100 text-yellow-700"
                            }`}
                    >
                        {rec.estado}
                    </span>
                </div>

                {/* Información general */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-2 text-sm text-gray-700">
                    <div>
                        <span className="font-medium text-gray-900">Tipo:</span> {rec.tipo}
                    </div>
                    <div>
                        <span className="font-medium text-gray-900">Moneda:</span> {rec.moneda}
                    </div>
                    <div>
                        <span className="font-medium text-gray-900">Total:</span>{" "}
                        <span className="text-blue-600 font-semibold">
                            S/ {Number(rec.total).toFixed(2)}
                        </span>
                    </div>
                </div>

                {/* Observación */}
                {rec.observacion && (
                    <div className="p-4 border rounded-xl bg-yellow-50 text-yellow-900 shadow-sm">
                        <b>Observación:</b> {rec.observacion}
                    </div>
                )}

                {/* Tabla de ítems */}
                <div className="overflow-x-auto rounded-xl shadow-sm border border-gray-200 bg-white">
                    <table className="w-full text-sm text-left text-gray-700">
                        <thead className="bg-gray-100 text-gray-900 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3">Fecha</th>
                                <th className="px-4 py-3">Categoría</th>
                                <th className="px-4 py-3">Razón Social</th>
                                <th className="px-4 py-3 text-right">Egreso (S/)</th>
                                <th className="px-4 py-3 text-right">Saldo (S/)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rec.items.map((it: any, i: number) => (
                                <tr
                                    key={it.id ?? i}
                                    className={`border-t hover:bg-gray-50 transition-colors ${i % 2 === 0 ? "bg-white" : "bg-gray-50"
                                        }`}
                                >
                                    <td className="px-4 py-3">{String(it.fecha).slice(0, 10)}</td>
                                    <td className="px-4 py-3">{it.categoria}</td>
                                    <td className="px-4 py-3">{it.razonSocial}</td>
                                    <td className="px-4 py-3 text-right">{it.egreso}</td>
                                    <td className="px-4 py-3 text-right">{it.saldo}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Acciones */}
                <div className="flex flex-wrap gap-3">
                    {rec.estado === "BORRADOR" && (
                        <button
                            onClick={enviar}
                            disabled={busy}
                            className={`rounded-lg px-5 py-2.5 text-sm font-medium transition-all duration-300 shadow-sm ${busy
                                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                    : "bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-md hover:scale-[1.02]"
                                }`}
                        >
                            {busy ? "Enviando…" : "Enviar"}
                        </button>
                    )}

                    {rec.estado === "OBSERVADO" && (
                        <button
                            onClick={async () => {
                                if (!confirm("Marcar como revisado y volver a editar?")) return;
                                const r = await fetch(`/api/recibos/${rec.id}/revisar`, {
                                    method: "POST",
                                    credentials: "include",
                                });
                                if (r.ok) location.href = `/recibos/${rec.id}/editar`;
                                else alert(await r.text());
                            }}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg px-5 py-2.5 text-sm font-medium shadow-sm transition-all duration-300 hover:scale-[1.02]"
                        >
                            Revisar y editar
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
