const API = process.env.NEXT_PUBLIC_API_URL!;

export function authHeader(token?: string) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function postJSON<T>(path: string, body: any, token?: string): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader(token) },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getJSON<T>(path: string, token?: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: authHeader(token), cache: 'no-store' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
