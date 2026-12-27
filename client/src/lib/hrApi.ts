const TOKEN_KEY = 'wasl.token';

export async function hrFetch<T>(path: string, init?: RequestInit): Promise<T> {
    const token = localStorage.getItem(TOKEN_KEY);
    const res = await fetch(`/api${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(init?.headers ?? {}),
        },
    });
    if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = '/login';
        throw new Error('Session expired');
    }
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
    }
    return res.json() as Promise<T>;
}

// Backend stage enum → UI stage label
export type UiStage = 'New' | 'Screening' | 'Assessment' | 'Interview' | 'Offer' | 'Hired' | 'Rejected';
export type ApiStage = 'APPLIED' | 'SCREENING' | 'ASSESSMENT' | 'INTERVIEW' | 'OFFER' | 'HIRED' | 'REJECTED';

export const STAGE_TO_UI: Record<ApiStage, UiStage> = {
    APPLIED: 'New', SCREENING: 'Screening', ASSESSMENT: 'Assessment',
    INTERVIEW: 'Interview', OFFER: 'Offer', HIRED: 'Hired', REJECTED: 'Rejected',
};
export const STAGE_TO_API: Record<UiStage, ApiStage> = {
    New: 'APPLIED', Screening: 'SCREENING', Assessment: 'ASSESSMENT',
    Interview: 'INTERVIEW', Offer: 'OFFER', Hired: 'HIRED', Rejected: 'REJECTED',
};

export function initialsOf(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '??';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function timeAgo(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(iso).toLocaleDateString();
}