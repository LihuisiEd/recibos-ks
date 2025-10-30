import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/guards';

export async function GET() {
  const { me } = await requireRole(['JEFE','ADMIN']);
  const rows = await prisma.recibo.findMany({
    where: { estado: 'ENVIADO' },
    orderBy: { createdAt: 'asc' },
    include: { createdBy: true, items: true },
  });
  return Response.json(rows);
}
