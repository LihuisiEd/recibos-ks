// src/app/(app)/recibos/page.tsx
import Link from "next/link";
import { headers, cookies } from "next/headers";

async function absoluteUrl(path: string) {
    const h = await headers(); // ← await
    const proto = h.get("x-forwarded-proto") ?? "http";
    const host = h.get("x-forwarded-host") ?? h.get("host");
    return `${proto}://${host}${path}`;
}

async function getData() {
    const jar = await cookies(); // ← await
    const cookieHeader = jar.getAll().map(c => `${c.name}=${encodeURIComponent(c.value)}`).join("; ");
    const url = await absoluteUrl("/api/recibos"); // ← await
    const res = await fetch(url, {
        cache: "no-store",
        headers: { Cookie: cookieHeader },
    });
    if (!res.ok) return [];
    return res.json();
}

export default async function RecibosPage() {
    const rows = await getData();

    return (
        <div className="min-h-screen px-4 sm:px-8 py-10">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Encabezado */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <h1 className="text-2xl sm:text-3xl font-semibold ">
                        Mis Recibos
                    </h1>

                    <Link
                        href="/recibos/nuevo"
                        className="inline-block bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium text-sm px-5 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.02]"
                    >
                        + Nuevo Recibo
                    </Link>
                </div>

                {/* Tabla */}
                <div className="overflow-x-auto rounded-xl shadow-sm border border-gray-200">
                    <table className="w-full text-sm text-left ">
                        <thead className="uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3">ID</th>
                                <th className="px-4 py-3">Tipo</th>
                                <th className="px-4 py-3">Estado</th>
                                <th className="px-4 py-3">Total</th>
                                <th className="px-4 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {rows.map((r: any, i: number) => (
                                <tr
                                    key={r.id}
                                    className={`border-t  hover:bg-gray-50 dark:hover:bg-zinc-500 transition-colors ${i % 2 === 0 ? "bg-white dark:bg-zinc-900" : "bg-gray-50 dark:bg-zinc-800"
                                        }`}
                                >
                                    <td className="px-4 py-3 font-medium">
                                        {r.id}
                                    </td>
                                    <td className="px-4 py-3">{r.tipo}</td>
                                    <td
                                        className={`px-4 py-3 font-semibold ${r.estado === "BORRADOR"
                                                ? "text-amber-500"
                                                : r.estado === "APROBADO"
                                                    ? "text-green-600"
                                                    : "text-gray-500"
                                            }`}
                                    >
                                        {r.estado}
                                    </td>
                                    <td className="px-4 py-3">S/ {r.total}</td>
                                    <td className="px-4 py-3 text-right space-x-3">
                                        <Link
                                            href={`/recibos/${r.id}`}
                                            className="text-cyan-600 hover:text-cyan-800 font-medium transition-colors"
                                        >
                                            Ver
                                        </Link>
                                        {r.estado === "BORRADOR" && (
                                            <Link
                                                href={`/recibos/${r.id}/editar`}
                                                className="text-cyan-600 hover:text-cyan-800 font-medium transition-colors"
                                            >
                                                Editar
                                            </Link>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {rows.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-center py-6 text-gray-500 italic"
                                    >
                                        No hay recibos registrados todavía.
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
