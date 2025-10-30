// src/lib/guards.ts
import { supabaseServerRead } from '@/lib/supabase/server';
import { prisma } from '@/lib/db';

export async function requireAuth() {
  const sb = await supabaseServerRead();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) throw new Error('UNAUTHENTICATED');

  const me = await prisma.user.upsert({
    where: { email: user.email },
    update: {}, // aquí puedes sincronizar nombre/metadata si quieres
    create: {
      email: user.email,
      nombre: (user.user_metadata as any)?.name ?? user.email,
      rol: 'TRABAJADOR',
    },
  });

  return { user, me };
}

export async function requireRole(roles: Array<'ADMIN'|'JEFE'|'TRABAJADOR'>) {
  const { user, me } = await requireAuth();
  if (!roles.includes(me.rol as any)) throw new Error('FORBIDDEN');
  return { user, me };
}
