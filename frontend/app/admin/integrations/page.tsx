'use client';

import { useEffect, useState } from 'react';
import adminService from '@/services/admin.service';

interface Integration {
    id: string;
    name: string;
    slug: string;
    dashboardUrl?: string;
    apiKeyRef?: string;
    description?: string;
    icon?: string;
    isActive: boolean;
    visibleToRole: string;
}

const CATEGORY_MAP: Record<string, Integration[]> = {};

export default function IntegrationsPage() {
    const [integrations, setIntegrations] = useState<Integration[]>([]);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState<string | null>(null);

    const load = async () => {
        try {
            const data = await adminService.getIntegrations();
            setIntegrations(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const toggle = async (id: string) => {
        setToggling(id);
        try {
            await adminService.toggleIntegration(id);
            load();
        } finally {
            setToggling(null);
        }
    };

    // Group by category based on slug prefix
    const groups = integrations.reduce((acc, item) => {
        let group = 'Other';
        if (['razorpay'].includes(item.slug)) group = '💳 Payments';
        else if (['openai', 'gemini'].includes(item.slug)) group = '🤖 AI Services';
        else if (['hostinger'].includes(item.slug)) group = '🖥 Hosting';
        else if (['smtp'].includes(item.slug)) group = '📧 Email';
        else if (['cloudinary'].includes(item.slug)) group = '☁️ Storage';
        if (!acc[group]) acc[group] = [];
        acc[group].push(item);
        return acc;
    }, {} as Record<string, Integration[]>);

    if (loading) return <p className="p-6 text-gray-500">Loading integrations…</p>;

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">⚙️ System & Integrations</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage third-party services connected to EduWala</p>
                </div>
                <div className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    🔒 Super Admin access only
                </div>
            </div>

            <div className="grid gap-6">
                {Object.entries(groups).map(([groupName, items]) => (
                    <div key={groupName}>
                        <h2 className="text-sm font-semibold text-gray-600 mb-3">{groupName}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {items.map(integration => (
                                <div
                                    key={integration.id}
                                    className={`bg-white rounded-xl border p-5 space-y-3 transition-all ${integration.isActive ? 'border-gray-200' : 'border-gray-100 opacity-60'}`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl">{integration.icon || '🔗'}</span>
                                            <div>
                                                <p className="font-semibold text-gray-900 text-sm">{integration.name}</p>
                                                {integration.description && (
                                                    <p className="text-xs text-gray-500 mt-0.5">{integration.description}</p>
                                                )}
                                            </div>
                                        </div>
                                        {/* Active toggle */}
                                        <button
                                            onClick={() => toggle(integration.id)}
                                            disabled={toggling === integration.id}
                                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${integration.isActive ? 'bg-indigo-600' : 'bg-gray-200'}`}
                                        >
                                            <span
                                                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${integration.isActive ? 'translate-x-4' : 'translate-x-0'}`}
                                            />
                                        </button>
                                    </div>

                                    {integration.apiKeyRef && (
                                        <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 rounded px-2 py-1.5">
                                            <span>🔑</span>
                                            <code className="font-mono">{integration.apiKeyRef}</code>
                                            <span className="text-gray-400">in .env.local</span>
                                        </div>
                                    )}

                                    <div className="flex gap-2">
                                        {integration.dashboardUrl && (
                                            <a
                                                href={integration.dashboardUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex-1 text-center text-xs px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 font-medium"
                                            >
                                                Open Dashboard ↗
                                            </a>
                                        )}
                                        <span className={`text-xs px-2 py-1.5 rounded-lg font-medium ${integration.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                            {integration.isActive ? 'Active' : 'Disabled'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
