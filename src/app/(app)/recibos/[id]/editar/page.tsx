'use client';
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const blank = { fecha: "", ruc: "", razonSocial: "", descripcion: "", categoria: "ALIMENTACION", egreso: "" as any };

export default function EditarRecibo() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [rec, setRec] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [tipo, setTipo] = useState("VIAJE");
  const [moneda, setMoneda] = useState("PEN");
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const r = await fetch(`/api/recibos/${id}`, { credentials: 'include' });
      if (!r.ok) { setErr(await r.text()); return; }
      const data = await r.json();
      setRec(data);
      setTipo(data.tipo);
      setMoneda(data.moneda);
      setItems(data.items.map((it: any) => ({
        ...it,
        fecha: String(it.fecha).slice(0, 10),
        egreso: String(it.egreso),
      })));
    })();
  }, [id]);

  function setItem(i: number, k: string, v: any) { const a = [...items]; a[i] = { ...a[i], [k]: v }; setItems(a); }
  function isFilled(i: any) { return i.fecha && i.ruc?.trim()?.length >= 8 && i.razonSocial?.trim() && i.descripcion?.trim() && i.egreso !== ""; }
  const total = items.filter(isFilled).reduce((s, i) => s + Number(i.egreso || 0), 0);

  async function guardar() {
    const payload = {
      tipo, moneda,
      items: items.filter(isFilled).map((i: any) => ({ ...i, egreso: Number(i.egreso) }))
    };
    const res = await fetch(`/api/recibos/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), credentials: 'include'
    });
    if (res.ok) { router.push(`/recibos/${id}`); } else { alert(await res.text()); }
  }

  async function enviar() {
    const res = await fetch(`/api/recibos/${id}/enviar`, { method: 'POST', credentials: 'include' });
    if (res.ok) { router.push(`/recibos/${id}`); } else { alert(await res.text()); }
  }

  if (err) return <div className="p-6">Error: {err}</div>;
  if (!rec) return <div className="p-6">Cargando…</div>;
  if (rec.estado !== 'BORRADOR') return <div className="p-6">Solo se puede editar un borrador.</div>;

  return (
    <div className="min-h-screen px-4 sm:px-8 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-semibold ">
            Editar Recibo
          </h1>
        </div>

        {/* Formulario principal */}
        <div className=" border border-gray-200 rounded-xl shadow-sm p-6 space-y-6">
          {/* Tipo y Moneda */}
          <div className="flex flex-wrap gap-6">
            <div>
              <label className="block text-sm font-medium  mb-1">
                Tipo
              </label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="border border-gray-300 dark:border-zinc-600 text-black rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option>VIAJE</option>
                <option>CAJA_CHICA</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Moneda
              </label>
              <input
                value={moneda}
                onChange={(e) => setMoneda(e.target.value)}
                className="border border-gray-300 dark:border-zinc-600 rounded-lg px-3 text-black py-2 w-28 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Botón agregar ítem */}
          <div>
            <button
              onClick={() => setItems([...items, { ...blank }])}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-medium rounded-lg px-4 py-2 text-sm shadow-sm hover:shadow-md transition-all duration-300"
            >
              + Agregar ítem
            </button>
          </div>

          {/* Tabla de ítems */}
          <div className="overflow-x-auto border border-gray-200 dark:border-zinc-600 rounded-lg shadow-sm">
            <table className="w-full text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 uppercase text-xs font-semibold">
                <tr>
                  <th className="px-3 py-2 text-left">Fecha</th>
                  <th className="px-3 py-2 text-left">RUC</th>
                  <th className="px-3 py-2 text-left">Razón Social</th>
                  <th className="px-3 py-2 text-left">Descripción</th>
                  <th className="px-3 py-2 text-left">Categoría</th>
                  <th className="px-3 py-2 text-right">Egreso (S/)</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>

              <tbody>
                {items.map((it, idx) => (
                  <tr
                    key={it.id ?? idx}
                    className="border-t hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-3 py-2">
                      <input
                        type="date"
                        value={it.fecha}
                        onChange={(e) => setItem(idx, "fecha", e.target.value)}
                        className="border border-gray-300 rounded-lg px-2 py-1 w-full focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={it.ruc}
                        onChange={(e) => setItem(idx, "ruc", e.target.value)}
                        className="border border-gray-300 rounded-lg px-2 py-1 w-full focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={it.razonSocial}
                        onChange={(e) =>
                          setItem(idx, "razonSocial", e.target.value)
                        }
                        className="border border-gray-300 rounded-lg px-2 py-1 w-full focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={it.descripcion}
                        onChange={(e) =>
                          setItem(idx, "descripcion", e.target.value)
                        }
                        className="border border-gray-300 rounded-lg px-2 py-1 w-full focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={it.categoria}
                        onChange={(e) =>
                          setItem(idx, "categoria", e.target.value)
                        }
                        className="border border-gray-300 rounded-lg px-2 py-1 w-full focus:ring-1 focus:ring-blue-500"
                      >
                        {[
                          "ALIMENTACION",
                          "HOSPEDAJE",
                          "PASAJES",
                          "MOVILIDAD",
                          "COMBUSTIBLE",
                          "OTROS",
                        ].map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        step="0.01"
                        value={it.egreso}
                        onChange={(e) => setItem(idx, "egreso", e.target.value)}
                        className="border border-gray-300 rounded-lg px-2 py-1 w-full text-right focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button
                        onClick={() =>
                          setItems(items.filter((_, i) => i !== idx))
                        }
                        className="text-red-500 hover:text-red-700 transition"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}

                {items.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center py-5 text-gray-500 italic"
                    >
                      No hay ítems añadidos todavía.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="text-right text-gray-800 text-zinc-500 text-lg">
            Total válido:{" "}
            <span className="text-zinc-500 text-lg">
              S/ {total.toFixed(2)}
            </span>
          </div>

          {/* Botones */}
          <div className="flex flex-wrap gap-3 justify-end">
            <button
              onClick={guardar}
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 border rounded-lg px-5 py-2 text-sm font-medium transition-all duration-200"
            >
              Guardar borrador
            </button>
            <button
              onClick={enviar}
              className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-5 py-2 text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200"
            >
              Enviar
            </button>
          </div>
        </div>
      </div>
    </div>
  );

}