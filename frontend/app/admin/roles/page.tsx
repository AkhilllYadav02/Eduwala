'use client';

import { useEffect, useState, useCallback } from 'react';
import adminService from '@/services/admin.service';

interface Permission {
    id: string;
    key: string;
    description?: string;
}

interface RoleData {
    role: string;
    permissions: string[];
}

const ROLE_LABELS: Record<string, string> = {
    SUPER_ADMIN: '🔐 Super Admin',
    ACADEMIC_ADMIN: '🎓 Academic Admin',
    MARKETING_MANAGER: '📢 Marketing Manager',
    SALES_TEAM: '💰 Sales Team',
    SUPPORT_TEAM: '🎧 Support Team',
    ADMIN: '⚙️ Admin',
    STUDENT: '👤 Student',
};

export default function RolesPage() {
    const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
    const [roles, setRoles] = useState<RoleData[]>([]);
    const [selectedRole, setSelectedRole] = useState<string>('');
    const [checkedPerms, setCheckedPerms] = useState<Set<string>>(new Set());
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState('');

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setMsg('');
            const data = await adminService.getRoles();

            setAllPermissions(data.allPermissions || []);
            setRoles(data.roles || []);

            if (!selectedRole && data.roles?.length) {
                // Filter out STUDENT role for default selection if possible
                const initialRole = data.roles.find((r: any) => r.role !== 'STUDENT') || data.roles[0];
                setSelectedRole(initialRole.role);
            }
        } catch (error) {
            console.error("Failed to load roles:", error);
            setMsg('❌ Failed to load roles and permissions');
        } finally {
            setLoading(false);
        }
    }, [selectedRole]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        const roleData = roles.find(r => r.role === selectedRole);
        setCheckedPerms(new Set(roleData?.permissions || []));
    }, [selectedRole, roles]);

    const togglePerm = (key: string) => {
        // ADMIN and SUPER_ADMIN have all permissions and cannot be modified via UI
        // STUDENT has no admin permissions
        if (['STUDENT', 'ADMIN', 'SUPER_ADMIN'].includes(selectedRole)) return;

        setCheckedPerms(prev => {
            const next = new Set(prev);
            next.has(key) ? next.delete(key) : next.add(key);
            return next;
        });
    };

    const save = async () => {
        if (['STUDENT', 'ADMIN', 'SUPER_ADMIN'].includes(selectedRole)) return;

        setSaving(true);
        setMsg('');
        try {
            await adminService.updateRolePermissions(selectedRole, Array.from(checkedPerms));
            setMsg('✅ Permissions saved successfully!');
            // Refresh local roles data to sync
            setRoles(prev => prev.map(r =>
                r.role === selectedRole ? { ...r, permissions: Array.from(checkedPerms) } : r
            ));
        } catch (error) {
            console.error("Failed to save permissions:", error);
            setMsg('❌ Failed to save permissions');
        } finally {
            setSaving(false);
        }
    };

    // Group permissions by domain prefix
    const grouped = allPermissions.reduce((acc, p) => {
        const domain = p.key.split(':')[1]?.split('_')[0] || 'other';
        if (!acc[domain]) acc[domain] = [];
        acc[domain].push(p);
        return acc;
    }, {} as Record<string, Permission[]>);

    const isReadonly = selectedRole === 'STUDENT' || selectedRole === 'SUPER_ADMIN' || selectedRole === 'ADMIN';

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Role Permissions</h1>
                <p className="text-sm text-gray-500 mt-1">Configure what each admin role can access across the platform</p>
            </div>

            {loading ? (
                <p className="text-gray-500">Loading…</p>
            ) : (
                <div className="grid grid-cols-[220px_1fr] gap-6">
                    {/* Role selector */}
                    <div className="space-y-1">
                        {roles.filter(r => r.role !== 'STUDENT').map(r => (
                            <button
                                key={r.role}
                                onClick={() => setSelectedRole(r.role)}
                                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${selectedRole === r.role
                                    ? 'bg-indigo-600 text-white shadow'
                                    : 'bg-white border text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                {ROLE_LABELS[r.role] || r.role}
                            </button>
                        ))}
                    </div>

                    {/* Permission grid */}
                    <div className="bg-white rounded-xl border p-6 space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-semibold">{ROLE_LABELS[selectedRole] || selectedRole}</h2>
                                {isReadonly && (
                                    <p className="text-xs text-amber-600 mt-1">
                                        {selectedRole === 'SUPER_ADMIN' || selectedRole === 'ADMIN'
                                            ? 'This role has all permissions by default and cannot be restricted.'
                                            : 'Student role has no admin permissions.'}
                                    </p>
                                )}
                            </div>
                            {!isReadonly && (
                                <button
                                    onClick={save}
                                    disabled={saving}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-60"
                                >
                                    {saving ? 'Saving…' : 'Save Changes'}
                                </button>
                            )}
                        </div>

                        {msg && <p className="text-sm px-3 py-2 rounded bg-gray-50 border">{msg}</p>}

                        <div className="space-y-5">
                            {Object.entries(grouped).map(([domain, perms]) => (
                                <div key={domain}>
                                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 capitalize">
                                        {domain.replace(/_/g, ' ')}
                                    </h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        {perms.map(perm => (
                                            <label
                                                key={perm.id}
                                                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${checkedPerms.has(perm.key)
                                                    ? 'border-indigo-300 bg-indigo-50'
                                                    : 'border-gray-200 hover:bg-gray-50'
                                                    } ${isReadonly ? 'opacity-60 cursor-not-allowed' : ''}`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checkedPerms.has(perm.key)}
                                                    onChange={() => togglePerm(perm.key)}
                                                    disabled={isReadonly}
                                                    className="mt-0.5"
                                                />
                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">{perm.key}</p>
                                                    {perm.description && (
                                                        <p className="text-xs text-gray-500 mt-0.5">{perm.description}</p>
                                                    )}
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}