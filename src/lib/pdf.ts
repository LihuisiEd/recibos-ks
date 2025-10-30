import { PDFDocument, StandardFonts } from 'pdf-lib';

export async function buildReciboPDF(rec: any) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]); // A4
  const { height } = page.getSize();
  const font = await pdf.embedFont(StandardFonts.Helvetica);

  let y = height - 40;
  const draw = (text: string, size = 10) => {
    page.drawText(text, { x: 40, y, size, font });
    y -= size + 6;
  };

  draw('Recibo de Gastos', 16);
  draw(`ID: ${rec.id}`);
  draw(`Solicitante: ${rec.createdBy?.nombre ?? rec.createdBy?.email}`);
  draw(`Tipo: ${rec.tipo} | Moneda: ${rec.moneda} | Estado: ${rec.estado}`);
  if (rec.observacion) draw(`Observación: ${rec.observacion}`);

  y -= 4; draw('Detalle:', 12);
  rec.items.forEach((it: any, i: number) => {
    const line = `${i + 1}. ${String(it.fecha).slice(0,10)} | ${it.categoria} | ${it.razonSocial} | ${it.descripcion} | ${it.egreso}`;
    draw(line);
  });

  y -= 4; draw(`Total: ${rec.total}`, 12);

  const bytes = await pdf.save();
  return Buffer.from(bytes);
}
