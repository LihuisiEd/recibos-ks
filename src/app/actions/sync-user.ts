'use server';
import { prisma } from '@/lib/db';
import { supabaseServer } from '@/lib/supabase/server';

export async function syncUser() {
  const sb = await supabaseServer(); // ← await
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;

  return prisma.user.upsert({
    where: { email: user.email! },
    update: {},
    create: { email: user.email!, nombre: user.user_metadata?.name ?? user.email!, rol: 'TRABAJADOR' },
  });
}
