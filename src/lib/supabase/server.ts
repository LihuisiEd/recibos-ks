// src/lib/supabase/server.ts
import "server-only";
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Para Server Components (lectura): NO escribe cookies
export async function supabaseServerRead() {
  const jar = await cookies();
  return createServerClient(url, anon, {
    cookies: {
      get(name: string) { return jar.get(name)?.value; },
      set() {},
      remove() {},
    },
  });
}

// Para Route Handlers / Server Actions: SÍ escribe cookies
export async function supabaseServerAction() {
  const jar = await cookies();
  return createServerClient(url, anon, {
    cookies: {
      get(name: string) { return jar.get(name)?.value; },
      set(name: string, value: string, options?: any) { jar.set(name, value, options); },
      remove(name: string, options?: any) { jar.set(name, '', { ...options, maxAge: 0 }); },
    },
  });
}
