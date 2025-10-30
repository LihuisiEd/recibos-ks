'use client';
import { useState } from "react";

const blank = { fecha: "", ruc: "", razonSocial: "", descripcion: "", categoria: "ALIMENTACION", egreso: "" as any };

export default function NuevoRecibo() {
  const [tipo, setTipo] = useState("VIAJE");
  const [moneda, setMoneda] = useState("PEN");
  const [items, setItems] = useState<any[]>([]); // ← inicia vacío

  function setItem(i: number, k: string, v: any) {
    const arr = [...items]; arr[i] = { ...arr[i], [k]: v }; setItems(arr);
  }

  function isFilled(i: any) {
    return i.fecha && i.ruc?.trim()?.length >= 8 && i.razonSocial?.trim()?.length > 0 && i.descripcion?.trim()?.length > 0 && i.egreso !== "";
  }

  async function crear() {
    const valid = items.filter(isFilled).map(i => ({ ...i, egreso: Number(i.egreso) }));
    if (valid.length === 0) { alert('Agrega al menos un ítem válido.'); return; }
    const payload = { tipo, moneda, items: valid };
    const res = await fetch('/api/recibos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (res.ok) { location.href = '/recibos'; } else { alert(await res.text()); }
  }

  const total = items.filter(isFilled).reduce((s, i) => s + Number(i.egreso || 0), 0);

  return (
    <div className="min-h-screen px-4 sm:px-8 py-10">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-semibold">
            Nuevo Recibo
          </h1>
          <button
            onClick={crear}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.02]"
          >
            Guardar borrador
          </button>
        </div>

        {/* Tipo y Moneda */}
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none transition-all"
          >
            <option>VIAJE</option>
            <option>CAJA_CHICA</option>
          </select>

          <input
            value={moneda}
            onChange={(e) => setMoneda(e.target.value)}
            className="border rounded-lg p-2.5 w-28 focus:ring-2 focus:ring-blue-400 focus:outline-none transition-all"
          />
        </div>

        {/* Botón agregar ítem */}
        <button
          onClick={() => setItems([...items, { ...blank }])}
          className="inline-flex items-center gap-2 border bg-linear-to-r from-zinc-700 to-zinc-900 border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-100 transition-all text-sm font-medium shadow-sm"
        >
          ➕ Agregar ítem
        </button>

        {/* Tabla */}
        <div className="overflow-x-auto rounded-xl shadow-sm border border-gray-200">
          <table className="w-full text-sm text-left">
            <thead className="uppercase text-xs font-semibold">
              <tr>
                <th className="px-3 py-2">Fecha</th>
                <th className="px-3 py-2">RUC</th>
                <th className="px-3 py-2">Razón Social</th>
                <th className="px-3 py-2">Descripción</th>
                <th className="px-3 py-2">Categoría</th>
                <th className="px-3 py-2">Egreso</th>
                <th className="px-3 py-2 text-center">Acción</th>
              </tr>
            </thead>

            <tbody>
              {items.map((it, idx) => (
                <tr
                  key={idx}
                  className={`border-t hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors ${idx % 2 === 0 ? "bg-white dark:bg-zinc-900" : "bg-gray-50 dark:bg-zinc-800"
                    }`}
                >
                  <td className="px-3 py-2">
                    <input
                      type="date"
                      value={it.fecha}
                      onChange={(e) => setItem(idx, "fecha", e.target.value)}
                      className="border border-gray-300 dark:border-zinc-600 rounded-md p-1.5 w-full focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                      required
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      value={it.ruc}
                      onChange={(e) => setItem(idx, "ruc", e.target.value)}
                      className="border border-gray-300 dark:border-zinc-600 rounded-md p-1.5 w-full focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                      required
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      value={it.razonSocial}
                      onChange={(e) =>
                        setItem(idx, "razonSocial", e.target.value)
                      }
                      className="border border-gray-300 dark:border-zinc-600 rounded-md p-1.5 w-full focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                      required
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      value={it.descripcion}
                      onChange={(e) =>
                        setItem(idx, "descripcion", e.target.value)
                      }
                      className="border border-gray-300 dark:border-zinc-600 rounded-md p-1.5 w-full focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                      required
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={it.categoria}
                      onChange={(e) =>
                        setItem(idx, "categoria", e.target.value)
                      }
                      className="border border-gray-300 dark:border-zinc-600 rounded-md p-1.5 w-full focus:ring-2 focus:ring-blue-400 outline-none text-sm"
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
                      className="border border-gray-300 dark:border-zinc-600 rounded-md p-1.5 w-full text-right focus:ring-2 focus:ring-blue-400 outline-none text-sm"
                      required
                    />
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      onClick={() =>
                        setItems(items.filter((_, i) => i !== idx))
                      }
                      className="text-red-500 hover:text-red-700 font-semibold text-sm transition-colors"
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
                    className="text-center py-6 text-gray-500 italic"
                  >
                    No hay ítems agregados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Total */}
        <div className="flex justify-end  text-lg">
          Total válido:{" "}
          <span className="ml-2 ">S/ {total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}