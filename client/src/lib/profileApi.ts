const TOKEN_KEY = 'wasl.token';

export async function profileFetch<T = unknown>(
    path: string,
    opts: RequestInit = {}
): Promise<T> {
    const token = localStorage.getItem(TOKEN_KEY);
    const res = await fetch(`/api/profile${path}`, {
        ...opts,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(opts.headers ?? {}),
        },
    });
    if (!res.ok) {
        let msg = `${res.status} ${res.statusText}`;
        try {
            const data = await res.json();
            msg = data?.error ?? data?.message ?? msg;
        } catch { /* ignore */ }
        throw new Error(msg);
    }
    return res.json() as Promise<T>;
}