import { prisma } from "@/lib/db";
import { supabaseServerRead } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_: Request, ctx: Ctx) {
  const { id } = await ctx.params;

  const sb = await supabaseServerRead();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) return new Response("UNAUTHENTICATED", { status: 401 });

  const me = await prisma.user.findUnique({ where: { email: user.email } });
  const rec = await prisma.recibo.findFirst({ where: { id, createdById: me!.id } });
  if (!rec) return new Response("NOT_FOUND", { status: 404 });
  if (rec.estado !== "BORRADOR") return new Response("ESTADO_INVALIDO", { status: 400 });

  await prisma.$transaction([
    prisma.recibo.update({ where: { id }, data: { estado: 'ENVIADO' } }),
    prisma.auditoria.create({ data: { entidad: 'RECIBO', entidadId: id, accion: 'ENVIAR', actorId: me!.id } }),
  ]);

  return new Response(null, { status: 204 });
}
