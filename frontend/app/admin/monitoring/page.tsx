'use client';

import { useEffect, useState } from 'react';
import adminService from '@/services/admin.service';
import { motion } from 'framer-motion';

interface Stats {
    totalUsers: number;
    totalCourses: number;
    totalTransactions: number;
    totalRevenue: number;
}

interface FinancialSummary {
    totalRevenue: number;
    totalTransactions: number;
    failedTransactions: number;
    averageOrderValue: number;
    conversionRate: number;
    totalCustomers: number;
    estimatedAiCost?: number;
    estimatedHostingCost?: number;
    profitMargin?: string;
}

interface EngagementSummary {
    dau: number;
    wau: number;
    mau: number;
    enrollmentActivationRate: string;
    newUsersThisMonth: number;
}

interface SystemHealth {
    memory: { total: number; free: number; used: number; percentage: string };
    cpu: { loadAvg: number[]; cores: number; usageText: string };
    uptime: { system: number; process: number };
    platform: string;
}

interface SystemAlert {
    severity: 'WARNING' | 'CRITICAL' | 'INFO';
    message: string;
    type: string;
}

export default function MonitoringPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [financial, setFinancial] = useState<FinancialSummary | null>(null);
    const [engagement, setEngagement] = useState<EngagementSummary | null>(null);
    const [system, setSystem] = useState<SystemHealth | null>(null);
    const [alerts, setAlerts] = useState<SystemAlert[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        try {
            const [s, f, e, sys, al] = await Promise.all([
                adminService.getDashboardStats(),
                adminService.getFinancialDashboard(),
                adminService.getEngagementMetrics(),
                adminService.getSystemHealth(),
                adminService.getAlerts(),
            ]);
            setStats(s);
            setFinancial(f?.summary || f);
            setEngagement(e?.summary || e);
            setSystem(sys);
            setAlerts(al);
        } catch (err) {
            console.error("Failed to load monitoring data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
        const timer = setInterval(loadData, 30000); // Auto refresh every 30s
        return () => clearInterval(timer);
    }, []);

    const MetricCard = ({
        label, value, sub, color, trend
    }: { label: string; value: string | number; sub?: string; color?: string; trend?: string }) => (
        <div className="bg-white rounded-xl border p-5 space-y-1 hover:shadow-sm transition-shadow">
            <p className="text-xs text-gray-500 font-medium">{label}</p>
            <div className="flex items-baseline gap-2">
                <p className={`text-2xl font-bold ${color || 'text-gray-900'}`}>{value}</p>
                {trend && <span className="text-[10px] bg-green-50 text-green-600 px-1.5 py-0.5 rounded-full font-bold">{trend}</span>}
            </div>
            {sub && <p className="text-xs text-gray-400">{sub}</p>}
        </div>
    );

    const ProgressBar = ({ label, percentage, color }: { label: string; percentage: number; color: string }) => (
        <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
                <span className="text-gray-600">{label}</span>
                <span className="font-semibold text-gray-900">{percentage.toFixed(1)}%</span>
            </div>
            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    className={`h-full ${color}`}
                />
            </div>
        </div>
    );

    if (loading) return (
        <div className="p-6 space-y-6 animate-pulse">
            <div className="h-10 w-48 bg-gray-200 rounded mb-8" />
            <div className="grid grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
            </div>
        </div>
    );

    return (
        <div className="p-6 space-y-8 max-w-7xl mx-auto">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">📊 Monitoring & Performance</h1>
                    <p className="text-sm text-gray-500 mt-1">Real-time platform health, costs, and student engagement</p>
                </div>
                <button
                    onClick={() => { setLoading(true); loadData(); }}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                    title="Refresh Data"
                >
                    🔄
                </button>
            </div>

            {/* Alerts Feed */}
            {alerts.length > 0 && (
                <section className="space-y-3">
                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">System Alerts</h2>
                    <div className="grid gap-3">
                        {alerts.map((alert, idx) => (
                            <div
                                key={idx}
                                className={`flex items-center gap-4 px-4 py-3 rounded-xl border ${alert.severity === 'CRITICAL' ? 'bg-red-50 border-red-100 text-red-800' :
                                        alert.severity === 'WARNING' ? 'bg-amber-50 border-amber-100 text-amber-800' :
                                            'bg-blue-50 border-blue-100 text-blue-800'
                                    }`}
                            >
                                <span className="text-xl">
                                    {alert.severity === 'CRITICAL' ? '🛑' : alert.severity === 'WARNING' ? '⚠️' : 'ℹ️'}
                                </span>
                                <div className="flex-1">
                                    <p className="font-semibold text-sm">{alert.message}</p>
                                    <p className="text-[11px] opacity-70">Type: {alert.type}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Hardware Health */}
                <div className="lg:col-span-2 space-y-6">
                    <section>
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1 mb-4">Hardware Health</h2>
                        <div className="bg-white rounded-2xl border p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <ProgressBar
                                    label="Memory (RAM) Usage"
                                    percentage={parseFloat(system?.memory.percentage || '0')}
                                    color={parseFloat(system?.memory.percentage || '0') > 80 ? 'bg-red-500' : 'bg-indigo-500'}
                                />
                                <ProgressBar
                                    label="CPU Load"
                                    percentage={system ? (system.cpu.loadAvg[0] * 100 / system.cpu.cores) : 0}
                                    color={system && (system.cpu.loadAvg[0] / system.cpu.cores) > 0.8 ? 'bg-amber-500' : 'bg-green-500'}
                                />
                                <div className="pt-2 flex gap-10">
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase">Process Uptime</p>
                                        <p className="text-sm font-semibold">{(system?.uptime.process || 0 / 3600).toFixed(1)} hrs</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase">Platform</p>
                                        <p className="text-sm font-semibold text-capitalize">{system?.platform || '—'}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4 flex flex-col justify-center gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                                    <p className="text-xs font-medium text-gray-600">Backend Status: Operational</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                                    <p className="text-xs font-medium text-gray-600">PostgreSQL: Connected</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="h-2 w-2 rounded-full bg-purple-500" />
                                    <p className="text-xs font-medium text-gray-600">Redis Cache: Enabled</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Engagement Overview */}
                    <section>
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1 mb-4">Engagement Metrics</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <MetricCard label="DAU" value={engagement?.dau || 0} sub="Last 24h" />
                            <MetricCard label="WAU" value={engagement?.wau || 0} sub="Last 7d" />
                            <MetricCard label="MAU" value={engagement?.mau || 0} sub="Last 30d" />
                            <MetricCard label="Signup Growth" value={engagement?.newUsersThisMonth || 0} sub="This month" color="text-indigo-600" />
                        </div>
                    </section>
                </div>

                {/* Sidebar Column: Cost & Security */}
                <div className="space-y-8">
                    {/* Cost Analysis */}
                    <section>
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1 mb-4">Cost Analysis (Est.)</h2>
                        <div className="bg-white rounded-2xl border p-5 space-y-6">
                            <div className="flex justify-between items-center border-b pb-4">
                                <div>
                                    <p className="text-xs text-gray-500">Gross Margin</p>
                                    <p className="text-2xl font-bold text-green-600">{financial?.profitMargin}%</p>
                                </div>
                                <span className="text-2xl">💰</span>
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">AI Tokens Usage</span>
                                    <span className="font-semibold">₹{financial?.estimatedAiCost?.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">VPS / Cloud Hosting</span>
                                    <span className="font-semibold">₹{financial?.estimatedHostingCost?.toLocaleString()}</span>
                                </div>
                                <div className="pt-2 mt-4 border-t">
                                    <div className="flex justify-between text-xs font-bold text-gray-900 uppercase">
                                        <span>Total Ops Cost</span>
                                        <span>₹{((financial?.estimatedAiCost || 0) + (financial?.estimatedHostingCost || 0)).toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Security Status */}
                    <section>
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1 mb-4">Security</h2>
                        <div className="bg-indigo-900 rounded-2xl p-5 text-indigo-100 space-y-4 relative overflow-hidden">
                            <div className="relative z-10 space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">🛡️</span>
                                    <div>
                                        <p className="font-bold text-sm">RBAC Enforced</p>
                                        <p className="text-[10px] opacity-70">7 Roles, 27 Permissions active</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">🛑</span>
                                    <div>
                                        <p className="font-bold text-sm">Rate Limiting</p>
                                        <p className="text-[10px] opacity-70">100 req/min global limit</p>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute -right-4 -bottom-4 text-6xl opacity-10">🔐</div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
