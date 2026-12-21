export async function apiJson<T = Record<string, unknown>>(
  url: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
  body?: unknown
): Promise<T> {
  const res = await fetch(url, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data: Record<string, unknown> = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok || data.ok === false) {
    if (res.status === 401 && typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      // Session expired -> send to login
      window.location.href = '/admin/login';
    }
    const err = new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status}).`) as Error & { status: number; data: Record<string, unknown> };
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as unknown as T;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const linesToArr = (s: string): string[] => s.split('\n').map((x) => x.trim()).filter(Boolean);
export const arrToLines = (a: unknown): string => (Array.isArray(a) ? a.map(String).join('\n') : '');

export function friendlyDateTime(val?: string): string {
  if (!val) return '—';
  // SQLite datetime('now') strings are UTC "YYYY-MM-DD HH:MM:SS"
  const iso = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(val) ? val.replace(' ', 'T') + 'Z' : val;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}
