import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/guards';
import { Resend } from 'resend';
import { buildReciboPDF } from '@/lib/pdf';

const resend = new Resend(process.env.RESEND_API_KEY!);
type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
    const { id } = await ctx.params;
    const { me } = await requireRole(['JEFE', 'ADMIN']);
    const { accion, comentario } = await req.json(); // 'APROBAR'|'RECHAZAR'|'OBSERVAR'

    const rec = await prisma.recibo.findUnique({ where: { id }, include: { createdBy: true, items: true }, });
    if (!rec) return new Response('NOT_FOUND', { status: 404 });
    if (rec.estado !== 'ENVIADO') return new Response('ESTADO_INVALIDO', { status: 400 });

    const nuevo = accion === 'APROBAR' ? 'APROBADO'
        : accion === 'RECHAZAR' ? 'RECHAZADO'
            : 'OBSERVADO';

    await prisma.$transaction([
        prisma.recibo.update({
            where: { id },
            data: { estado: nuevo as any, observacion: comentario ?? null, encargadoId: me.id },
        }),
        prisma.auditoria.create({
            data: { entidad: 'RECIBO', entidadId: id, accion: nuevo, actorId: me.id, data: { comentario } },
        })
    ]);

    if (nuevo === 'APROBADO') {
        const pdf = await buildReciboPDF(rec);
        await resend.emails.send({
            from: process.env.EMAIL_FROM!,
            to: [process.env.EMAIL_TO!, rec.createdBy.email], // contabilidad + solicitante
            subject: `Recibo APROBADO ${rec.id}`,
            text: `Recibo aprobado. Total: ${rec.total}. Solicitante: ${rec.createdBy.email}`,
            attachments: [{ filename: `recibo-${rec.id}.pdf`, content: pdf.toString('base64') }],
        });
    }

    return new Response(null, { status: 204 });
}
