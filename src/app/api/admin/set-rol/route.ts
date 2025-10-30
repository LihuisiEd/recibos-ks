import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/guards';

const Body = z.object({
  email: z.string().email(),
  rol: z.enum(['TRABAJADOR','JEFE','ADMIN']),
});

export async function POST(req: Request) {
  await requireRole(['ADMIN']);
  const json = await req.json();
  const parsed = Body.safeParse(json);
  if (!parsed.success) return new Response(JSON.stringify(parsed.error.format()), { status: 400 });

  const { email, rol } = parsed.data;
  const updated = await prisma.user.update({ where: { email }, data: { rol } });
  return Response.json({ ok: true, user: { email: updated.email, rol: updated.rol } });
}
