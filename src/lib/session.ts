import 'server-only';
import { supabaseServerRead } from '@/lib/supabase/server';
import { prisma } from '@/lib/db';

export async function getCurrentUser() {
  const sb = await supabaseServerRead();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) return { authed: false as const, me: null };

  try {
    const me = await prisma.user.findUnique({ where: { email: user.email } });
    if (!me) return { authed: false as const, me: null };
    return { authed: true as const, me };
  } catch (err) {
    // opcional: console.error(err);
    return { authed: false as const, me: null };
  }
}
