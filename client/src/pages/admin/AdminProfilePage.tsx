import { useEffect, useState } from 'react';
import { Save, KeyRound, Mail, MapPin, Building2 } from 'lucide-react';
import { PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { profileFetch } from '../../lib/profileApi.ts';

interface AdminProfile {
    id: number;
    email: string;
    role: string;
    status: string;
    displayName: string;
    bio: string;
    avatarUrl: string | null;
    location: string | null;
    organization: string | null;
    skills: string[];
    initials: string;
    lastLoginAt: string | null;
    createdAt: string;
}

interface ProfileForm {
    displayName: string;
    bio: string;
    location: string;
    organization: string;
    avatarUrl: string;
    skillsText: string;
}

interface PasswordForm {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

const EMPTY_PROFILE: ProfileForm = {
    displayName: '',
    bio: '',
    location: '',
    organization: '',
    avatarUrl: '',
    skillsText: '',
};

const EMPTY_PASSWORD: PasswordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
};

export function AdminProfilePage() {
    const { showToast } = useToast();
    const [profile, setProfile] = useState<AdminProfile | null>(null);
    const [loading, setLoading] = useState(true);

    const [profileForm, setProfileForm] = useState<ProfileForm>(EMPTY_PROFILE);
    const [savingProfile, setSavingProfile] = useState(false);

    const [passwordForm, setPasswordForm] = useState<PasswordForm>(EMPTY_PASSWORD);
    const [savingPassword, setSavingPassword] = useState(false);

    useEffect(() => {
        let alive = true;
        profileFetch<AdminProfile>('/me')
            .then((data) => {
                if (!alive) return;
                setProfile(data);
                setProfileForm({
                    displayName: data.displayName ?? '',
                    bio: data.bio ?? '',
                    location: data.location ?? '',
                    organization: data.organization ?? '',
                    avatarUrl: data.avatarUrl ?? '',
                    skillsText: (data.skills ?? []).join(', '),
                });
            })
            .catch((e) => showToast(e instanceof Error ? e.message : 'Failed to load profile', 'danger'))
            .finally(() => { if (alive) setLoading(false); });
        return () => { alive = false; };
    }, [showToast]);

    function setP<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
        setProfileForm((f) => ({ ...f, [key]: value }));
    }
    function setW<K extends keyof PasswordForm>(key: K, value: PasswordForm[K]) {
        setPasswordForm((f) => ({ ...f, [key]: value }));
    }

    async function saveProfile() {
        if (!profile) return;
        if (profileForm.displayName.trim().length < 1) {
            showToast('Display name is required.', 'danger');
            return;
        }
        setSavingProfile(true);
        try {
            const skills = profileForm.skillsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);

            const payload: Record<string, unknown> = {
                displayName: profileForm.displayName.trim(),
                bio: profileForm.bio.trim(),
                location: profileForm.location.trim() || null,
                organization: profileForm.organization.trim() || null,
                avatarUrl: profileForm.avatarUrl.trim() || null,
                skills,
            };

            await profileFetch('/me', { method: 'PATCH', body: JSON.stringify(payload) });
            showToast('Profile updated.', 'success');

            const refreshed = await profileFetch<AdminProfile>('/me');
            setProfile(refreshed);
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Update failed', 'danger');
        } finally {
            setSavingProfile(false);
        }
    }

    async function savePassword() {
        if (!passwordForm.currentPassword) {
            showToast('Enter your current password.', 'danger');
            return;
        }
        if (passwordForm.newPassword.length < 8) {
            showToast('New password must be at least 8 characters.', 'danger');
            return;
        }
        if (!/[A-Z]/.test(passwordForm.newPassword)) {
            showToast('New password needs an uppercase letter.', 'danger');
            return;
        }
        if (!/\d/.test(passwordForm.newPassword)) {
            showToast('New password needs a number.', 'danger');
            return;
        }
        if (!/[^A-Za-z0-9]/.test(passwordForm.newPassword)) {
            showToast('New password needs a symbol.', 'danger');
            return;
        }
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            showToast('Passwords do not match.', 'danger');
            return;
        }
        setSavingPassword(true);
        try {
            await profileFetch('/password', {
                method: 'POST',
                body: JSON.stringify({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword,
                }),
            });
            showToast('Password changed.', 'success');
            setPasswordForm(EMPTY_PASSWORD);
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Password change failed', 'danger');
        } finally {
            setSavingPassword(false);
        }
    }

    if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading profile…</div>;
    if (!profile) return <div className="text-center py-12" style={{ color: 'var(--danger)' }}>Unable to load profile.</div>;

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Account"
                title="Admin"
                accent="Profile"
                subtitle="Update your personal information, contact details, and password."
            />

            {/* Identity summary */}
            <section className="wasl-card-flat p-6 flex items-center gap-5">
                <div
                    className="w-20 h-20 rounded-full grid place-items-center text-white text-[22px] font-bold shrink-0"
                    style={{ background: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' }}
                >
                    {profile.initials || 'AD'}
                </div>
                <div className="min-w-0">
                    <div className="font-display text-[26px] leading-tight truncate">
                        {profile.displayName || profile.email}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[13px]" style={{ color: 'var(--muted)' }}>
                        <span className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {profile.email}</span>
                        {profile.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profile.location}</span>}
                        {profile.organization && <span className="inline-flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> {profile.organization}</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                        <StatusBadge tone="brand">{profile.role}</StatusBadge>
                        <StatusBadge tone={profile.status === 'ACTIVE' ? 'success' : 'danger'}>{profile.status}</StatusBadge>
                    </div>
                </div>
            </section>

            {/* Profile form */}
            <section className="wasl-card-flat p-6 space-y-4">
                <h2 className="font-display text-[24px] leading-tight">Personal Information</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Display Name</label>
                        <input
                            value={profileForm.displayName}
                            onChange={(e) => setP('displayName', e.target.value)}
                            className="wasl-input"
                            placeholder="Your full name"
                        />
                    </div>
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Avatar URL</label>
                        <input
                            value={profileForm.avatarUrl}
                            onChange={(e) => setP('avatarUrl', e.target.value)}
                            className="wasl-input"
                            placeholder="https://…"
                        />
                    </div>
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Location</label>
                        <input
                            value={profileForm.location}
                            onChange={(e) => setP('location', e.target.value)}
                            className="wasl-input"
                            placeholder="City, Country"
                        />
                    </div>
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Organization</label>
                        <input
                            value={profileForm.organization}
                            onChange={(e) => setP('organization', e.target.value)}
                            className="wasl-input"
                            placeholder="Team or org"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-[12px] font-semibold mb-1">Bio</label>
                    <textarea
                        value={profileForm.bio}
                        onChange={(e) => setP('bio', e.target.value)}
                        rows={3}
                        className="wasl-input"
                        placeholder="Short description"
                    />
                </div>

                <div>
                    <label className="block text-[12px] font-semibold mb-1">Skills</label>
                    <input
                        value={profileForm.skillsText}
                        onChange={(e) => setP('skillsText', e.target.value)}
                        className="wasl-input"
                        placeholder="Comma-separated, e.g. Governance, RBAC, Analytics"
                    />
                    <p className="text-[11.5px] mt-1" style={{ color: 'var(--faint)' }}>
                        Separate each skill with a comma.
                    </p>
                </div>

                <div className="flex justify-end">
                    <button
                        type="button"
                        className="wasl-btn-primary"
                        disabled={savingProfile}
                        onClick={() => void saveProfile()}
                    >
                        <Save className="w-4 h-4" /> {savingProfile ? 'Saving…' : 'Save Changes'}
                    </button>
                </div>
            </section>

            {/* Password form */}
            <section className="wasl-card-flat p-6 space-y-4">
                <h2 className="font-display text-[24px] leading-tight">Change Password</h2>
                <p className="text-[13px]" style={{ color: 'var(--muted)' }}>
                    New password must be 8+ characters and include an uppercase letter, a number, and a symbol.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Current Password</label>
                        <input
                            type="password"
                            value={passwordForm.currentPassword}
                            onChange={(e) => setW('currentPassword', e.target.value)}
                            className="wasl-input"
                            autoComplete="current-password"
                        />
                    </div>
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">New Password</label>
                        <input
                            type="password"
                            value={passwordForm.newPassword}
                            onChange={(e) => setW('newPassword', e.target.value)}
                            className="wasl-input"
                            autoComplete="new-password"
                        />
                    </div>
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Confirm New Password</label>
                        <input
                            type="password"
                            value={passwordForm.confirmPassword}
                            onChange={(e) => setW('confirmPassword', e.target.value)}
                            className="wasl-input"
                            autoComplete="new-password"
                        />
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="button"
                        className="wasl-btn-primary"
                        disabled={savingPassword}
                        onClick={() => void savePassword()}
                    >
                        <KeyRound className="w-4 h-4" /> {savingPassword ? 'Updating…' : 'Update Password'}
                    </button>
                </div>
            </section>
        </div>
    );
}