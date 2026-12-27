const TOKEN_KEY = 'wasl.token';

export class AdminApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly code?: string,
        public readonly dependencies?: { attempts: number; assessments: number; jobs: number },
        public readonly forceAvailable?: boolean
    ) {
        super(message);
        this.name = 'AdminApiError';
    }
}

export async function adminFetch<T = unknown>(
    path: string,
    opts: RequestInit = {}
): Promise<T> {
    const token = localStorage.getItem(TOKEN_KEY);
    const res = await fetch(`/api/admin${path}`, {
        ...opts,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(opts.headers ?? {}),
        },
    });
    if (!res.ok) {
        let msg = `${res.status} ${res.statusText}`;
        let code: string | undefined;
        let dependencies: { attempts: number; assessments: number; jobs: number } | undefined;
        let forceAvailable: boolean | undefined;
        try {
            const data = await res.json();
            msg = data?.error ?? data?.message ?? msg;
            code = data?.code;
            dependencies = data?.dependencies;
            forceAvailable = data?.forceAvailable;
        } catch { /* ignore */ }
        throw new AdminApiError(msg, res.status, code, dependencies, forceAvailable);
    }
    return res.json();
}

export function formatRelative(date: string | Date | null | undefined): string {
    if (!date) return '—';
    const d = typeof date === 'string' ? new Date(date) : date;
    const diff = Date.now() - d.getTime();
    const mins = Math.round(diff / 60_000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.round(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return d.toLocaleDateString();
}