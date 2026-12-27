const TOKEN_KEY = 'wasl.token';

export interface ShortDto {
    id: number;
    authorId: number;
    authorName: string;
    authorInitials: string;
    title: string;
    category: string;
    duration: string;
    youtubeId: string | null;
    caption: string;
    status: 'published' | 'draft' | 'processing';
    views: number;
    likes: number;
    saves: number;
    createdAt: string;
    updatedAt: string;
    isOwn: boolean;
}

export async function shortsFetch<T = unknown>(
    path: string,
    opts: RequestInit = {}
): Promise<T> {
    const token = localStorage.getItem(TOKEN_KEY);
    const res = await fetch(`/api/shorts${path}`, {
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

// Deterministic gradient from the short id — the entity doesn't store a color.
const GRADIENTS = [
    'linear-gradient(160deg,#1D3E8F,#0C1A3D)',
    'linear-gradient(135deg,#3A0CA3,#7209B7)',
    'linear-gradient(135deg,#1D7A4C,#52B788)',
    'linear-gradient(135deg,#C6782B,#E6A962)',
    'linear-gradient(135deg,#0F4C81,#2E86AB)',
];

export function gradientFor(id: number): string {
    return GRADIENTS[Math.abs(id) % GRADIENTS.length];
}

export function fmtCount(n: number): string {
    if (n < 1000) return String(n);
    if (n < 1_000_000) return `${(n / 1000).toFixed(1)}k`;
    return `${(n / 1_000_000).toFixed(1)}m`;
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

export function extractYoutubeId(url: string): string | undefined {
    const m = url.match(/(?:shorts\/|youtu\.be\/|v=)([A-Za-z0-9_-]{11})/);
    return m?.[1];
}