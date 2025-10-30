// src/app/login/page.tsx
'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  async function signIn(e:any){ e.preventDefault();
    const { error } = await supabase().auth.signInWithPassword({ email, password });
    if(!error) window.location.href='/dashboard';
    else alert(error.message);
  }
  async function signUp(){ const { error } = await supabase().auth.signUp({ email, password });
    if(error) alert(error.message); else alert('Revisa tu correo para confirmar.');
  }
  return (
    <form onSubmit={signIn} className="p-6 max-w-sm">
      <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} className="border p-2 w-full" />
      <input placeholder="contraseña" type="password" value={password} onChange={e=>setPassword(e.target.value)} className="border p-2 w-full mt-2" />
      <button className="border p-2 w-full mt-3">Ingresar</button>
      <button type="button" onClick={signUp} className="border p-2 w-full mt-2">Crear cuenta</button>
    </form>
  );
}
