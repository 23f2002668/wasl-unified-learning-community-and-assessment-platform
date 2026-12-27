import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { PageHeader } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';

type RoleName = 'ADMIN' | 'EDUCATOR' | 'HR' | 'STUDENT';

interface NewUserForm {
    email: string;
    password: string;
    confirmPassword: string;
    role: RoleName;
    displayName: string;
    bio: string;
    location: string;
    organization: string;
    skillsText: string;
}

const EMPTY: NewUserForm = {
    email: '',
    password: '',
    confirmPassword: '',
    role: 'STUDENT',
    displayName: '',
    bio: '',
    location: '',
    organization: '',
    skillsText: '',
};

const ROLE_LABEL: Record<RoleName, string> = {
    ADMIN: 'Admin — full platform access',
    EDUCATOR: 'Educator — can author assessments',
    HR: 'HR Recruiter — manages hiring pipeline',
    STUDENT: 'Learner — takes assessments and courses',
};

export function AdminUsersNewPage() {
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [form, setForm] = useState<NewUserForm>(EMPTY);
    const [submitting, setSubmitting] = useState(false);

    function setField<K extends keyof NewUserForm>(key: K, value: NewUserForm[K]) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    async function submit() {
        if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
            showToast('Enter a valid email address.', 'danger');
            return;
        }
        if (form.displayName.trim().length < 2) {
            showToast('Display name must be at least 2 characters.', 'danger');
            return;
        }
        if (form.password.length < 8) {
            showToast('Password must be at least 8 characters.', 'danger');
            return;
        }
        if (!/[A-Z]/.test(form.password)) {
            showToast('Password needs an uppercase letter.', 'danger');
            return;
        }
        if (!/\d/.test(form.password)) {
            showToast('Password needs a number.', 'danger');
            return;
        }
        if (!/[^A-Za-z0-9]/.test(form.password)) {
            showToast('Password needs a symbol.', 'danger');
            return;
        }
        if (form.password !== form.confirmPassword) {
            showToast('Passwords do not match.', 'danger');
            return;
        }

        setSubmitting(true);
        try {
            const skills = form.skillsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);

            await adminFetch('/users', {
                method: 'POST',
                body: JSON.stringify({
                    email: form.email.trim(),
                    password: form.password,
                    role: form.role,
                    displayName: form.displayName.trim(),
                    bio: form.bio.trim() || undefined,
                    location: form.location.trim() || null,
                    organization: form.organization.trim() || null,
                    skills: skills.length > 0 ? skills : undefined,
                }),
            });

            showToast('User created successfully.', 'success');
            navigate('/admin/users');
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Create failed', 'danger');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Identity & RBAC"
                title="New"
                accent="User"
                subtitle="Create a new account with the chosen role. The user will be able to log in immediately."
                actions={
                    <button type="button" className="wasl-btn-ghost" onClick={() => navigate('/admin/users')}>
                        <ArrowLeft className="w-4 h-4" /> Back to Users
                    </button>
                }
            />

            <div className="wasl-card-flat p-6 space-y-5">
                <section className="space-y-3">
                    <h2 className="font-display text-[22px] leading-tight">Account</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Email</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => setField('email', e.target.value)}
                                className="wasl-input"
                                placeholder="user@example.com"
                                autoComplete="off"
                            />
                        </div>
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Role</label>
                            <select
                                value={form.role}
                                onChange={(e) => setField('role', e.target.value as RoleName)}
                                className="wasl-input"
                            >
                                <option value="STUDENT">Learner</option>
                                <option value="EDUCATOR">Educator</option>
                                <option value="HR">HR Recruiter</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                            <p className="text-[11.5px] mt-1" style={{ color: 'var(--faint)' }}>
                                {ROLE_LABEL[form.role]}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Password</label>
                            <input
                                type="password"
                                value={form.password}
                                onChange={(e) => setField('password', e.target.value)}
                                className="wasl-input"
                                autoComplete="new-password"
                            />
                            <p className="text-[11.5px] mt-1" style={{ color: 'var(--faint)' }}>
                                8+ chars, uppercase, number, symbol.
                            </p>
                        </div>
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Confirm Password</label>
                            <input
                                type="password"
                                value={form.confirmPassword}
                                onChange={(e) => setField('confirmPassword', e.target.value)}
                                className="wasl-input"
                                autoComplete="new-password"
                            />
                        </div>
                    </div>
                </section>

                <hr style={{ borderColor: 'var(--line)' }} />

                <section className="space-y-3">
                    <h2 className="font-display text-[22px] leading-tight">Profile</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Display Name</label>
                            <input
                                value={form.displayName}
                                onChange={(e) => setField('displayName', e.target.value)}
                                className="wasl-input"
                                placeholder="Full name"
                            />
                        </div>
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Organization</label>
                            <input
                                value={form.organization}
                                onChange={(e) => setField('organization', e.target.value)}
                                className="wasl-input"
                                placeholder="Team or org (optional)"
                            />
                        </div>
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Location</label>
                            <input
                                value={form.location}
                                onChange={(e) => setField('location', e.target.value)}
                                className="wasl-input"
                                placeholder="City, Country (optional)"
                            />
                        </div>
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Skills</label>
                            <input
                                value={form.skillsText}
                                onChange={(e) => setField('skillsText', e.target.value)}
                                className="wasl-input"
                                placeholder="Comma-separated (optional)"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Bio</label>
                        <textarea
                            value={form.bio}
                            onChange={(e) => setField('bio', e.target.value)}
                            rows={3}
                            className="wasl-input"
                            placeholder="Short description (optional)"
                        />
                    </div>
                </section>

                <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                        type="button"
                        className="wasl-btn-ghost"
                        disabled={submitting}
                        onClick={() => navigate('/admin/users')}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="wasl-btn-primary"
                        disabled={submitting}
                        onClick={() => void submit()}
                    >
                        <UserPlus className="w-4 h-4" /> {submitting ? 'Creating…' : 'Create User'}
                    </button>
                </div>
            </div>
        </div>
    );
}