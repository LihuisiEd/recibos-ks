// src/app/(app)/bandeja/page.tsx
import { getCurrentUser } from '@/lib/session';
import { redirect } from 'next/navigation';
import BandejaClient from './BandejaCliente';

export default async function BandejaPage() {
  const { authed, me } = await getCurrentUser();
  if (!authed) redirect('/login');
  if (!(me?.rol === 'JEFE' || me?.rol === 'ADMIN')) redirect('/');
  return <BandejaClient />;
}
