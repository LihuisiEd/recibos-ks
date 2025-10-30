import { prisma } from '@/lib/db';
import { supabaseServerRead } from '@/lib/supabase/server';
import { ReciboUpdateSchema } from '@/lib/recibos.schema';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const sb = await supabaseServerRead();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) return new Response('UNAUTHENTICATED', { status: 401 });

  const me = await prisma.user.findUnique({ where: { email: user.email } });
  const rec = await prisma.recibo.findFirst({
    where: { id, createdById: me!.id },
    include: { items: true },
  });
  if (!rec) return new Response('NOT_FOUND', { status: 404 });
  return Response.json(rec);
}

export async function PUT(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const sb = await supabaseServerRead();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) return new Response('UNAUTHENTICATED', { status: 401 });

  const me = await prisma.user.findUnique({ where: { email: user.email } });
  const rec = await prisma.recibo.findFirst({ where: { id, createdById: me!.id }});
  if (!rec) return new Response('NOT_FOUND', { status: 404 });
  if (rec.estado !== 'BORRADOR') return new Response('ESTADO_INVALIDO', { status: 400 });

  const body = await req.json();
  const parsed = ReciboUpdateSchema.safeParse({
    ...body,
    items: (body.items ?? []).filter((i:any)=> i?.razonSocial?.trim() && i?.descripcion?.trim()),
  });
  if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

  let saldo = 0;
  const items = parsed.data.items.map(i => ({ ...i, saldo: (saldo += i.egreso) }));

  await prisma.$transaction([
    prisma.item.deleteMany({ where: { reciboId: rec.id }}),
    prisma.recibo.update({
      where: { id: rec.id },
      data: {
        tipo: parsed.data.tipo,
        moneda: parsed.data.moneda,
        total: saldo, saldo,
        items: { create: items },
      }
    })
  ]);

  return new Response(null, { status: 204 });
}
