'use client';

import { useState, useEffect } from 'react';
import { Shield, CheckCircle } from 'lucide-react';

export default function RolesPage() {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(false);
    }, []);

    if (isLoading) {
        return <p className="p-6 text-gray-500">Loading…</p>;
    }

    const adminPermissions = [
        'Full dashboard access',
        'User management',
        'Course management',
        'Payment processing',
        'Analytics & reports',
        'Content management',
        'System settings',
        'Role administration'
    ];

    return (
        <div className="p-6 space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Role</h1>
                <p className="text-sm text-gray-500 mt-2">
                    The admin role has complete access to all platform features and settings
                </p>
            </div>

            {/* Admin Role Card */}
            <div className="max-w-2xl">
                <div className="bg-white rounded-xl border shadow-sm p-8">
                    <div className="flex items-start gap-4 mb-6">
                        <div className="p-3 bg-indigo-100 rounded-lg">
                            <Shield className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">⚙️ Admin</h2>
                            <p className="text-sm text-gray-600 mt-1">
                                Full system administrator with unrestricted access
                            </p>
                        </div>
                    </div>

                    {/* Permissions List */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Permissions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {adminPermissions.map((permission, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
                                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                                    <span className="text-sm font-medium text-gray-700">{permission}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Info Box */}
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-800">
                            <strong>Note:</strong> The admin role is the only role available for admin panel access. 
                            User roles (Student, Institution, etc.) are managed in the Users section.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}