import { prisma } from "@/lib/db";
import { ReciboCreateSchema } from "@/lib/recibos.schema";
import { supabaseServerRead } from "@/lib/supabase/server";

export async function GET() {
  const sb = await supabaseServerRead();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) return new Response('UNAUTHENTICATED', { status: 401 });

  const me = await prisma.user.findUnique({ where: { email: user.email }});
  const rows = await prisma.recibo.findMany({
    where: { createdById: me!.id },
    orderBy: { createdAt: 'desc' },
    include: { items: true },
  });
  return Response.json(rows);
}

export async function POST(req: Request) {
  const sb = await supabaseServerRead();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) return new Response("UNAUTHENTICATED", { status: 401 });

  const me = await prisma.user.findUnique({ where: { email: user.email }});
  const body = await req.json();

  // elimina filas vacías del cliente
  const sanitized = {
    ...body,
    items: (body.items ?? []).filter((i:any)=>
      i && (i.razonSocial?.trim()?.length>0) && (i.descripcion?.trim()?.length>0)
    ),
  };

  const parsed = ReciboCreateSchema.safeParse(sanitized);
  if (!parsed.success) {
    return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });
  }

  let saldo = 0;
  const items = parsed.data.items.map(i => {
    saldo += i.egreso;
    return { ...i, saldo };
  });

  const rec = await prisma.recibo.create({
    data: {
      tipo: parsed.data.tipo,
      moneda: parsed.data.moneda,
      total: saldo,
      saldo,
      estado: "BORRADOR",
      createdById: me!.id,
      items: { create: items },
    }
  });

  return Response.json(rec, { status: 201 });
}
