'use client';

import { useState } from 'react';
import { postJSON } from '@/lib/api';
import { setToken } from '@/lib/token';
import Link from 'next/link';

export default function Page() {
  const [email, setEmail] = useState('me@example.com');
  const [password, setPassword] = useState('secret123');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(kind: 'login'|'signup') {
    try {
      setLoading(true);
      setErr(null);
      const res = await postJSON<{accessToken:string}>(`/auth/${kind}`, { email, password });
      setToken(res.accessToken);
      window.location.href = '/strategies';
    } catch (e: any) {
      setErr(e.message ?? 'Failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Investment Simulator</h1>
      <div className="space-y-3">
        <input className="w-full border rounded p-2" placeholder="email"
          value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full border rounded p-2" placeholder="password" type="password"
          value={password} onChange={e=>setPassword(e.target.value)} />
        {err && <div className="text-red-600 text-sm">{err}</div>}
        <div className="flex gap-2">
          <button className="px-3 py-2 bg-black text-white rounded" disabled={loading} onClick={()=>submit('login')}>Log in</button>
          <button className="px-3 py-2 border rounded" disabled={loading} onClick={()=>submit('signup')}>Sign up</button>
        </div>
        <div className="text-sm text-gray-600">
          After login you’ll be redirected to <Link href="/strategies" className="underline">Strategies</Link>.
        </div>
      </div>
    </main>
  );
}
