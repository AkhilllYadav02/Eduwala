'use client';

import { useEffect, useState } from 'react';
import adminService from '@/services/admin.service';

interface Category {
    id: string;
    name: string;
    description?: string;
    _count?: { courses: number };
}

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editTarget, setEditTarget] = useState<Category | null>(null);
    const [form, setForm] = useState({ name: '', description: '' });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const load = async () => {
        try {
            setLoading(true);
            const data = await adminService.getCategories();
            setCategories(data);
        } catch {
            setError('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const openAdd = () => {
        setEditTarget(null);
        setForm({ name: '', description: '' });
        setError('');
        setShowModal(true);
    };

    const openEdit = (cat: Category) => {
        setEditTarget(cat);
        setForm({ name: cat.name, description: cat.description || '' });
        setError('');
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!form.name.trim()) { setError('Name is required'); return; }
        setSaving(true);
        setError('');
        try {
            if (editTarget) {
                await adminService.updateCategory(editTarget.id, form);
            } else {
                await adminService.createCategory(form);
            }
            setShowModal(false);
            load();
        } catch (e: any) {
            setError(e?.response?.data?.message || 'Something went wrong');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this category? Courses will not be deleted.')) return;
        try {
            await adminService.deleteCategory(id);
            load();
        } catch (e: any) {
            alert(e?.response?.data?.message || 'Delete failed');
        }
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Course Categories</h1>
                    <p className="text-sm text-gray-500 mt-1">Organise your courses into top-level categories</p>
                </div>
                <button
                    onClick={openAdd}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
                >
                    + New Category
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <p className="text-gray-500">Loading…</p>
            ) : categories.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed rounded-xl">
                    <p className="text-gray-400 text-lg">No categories yet.</p>
                    <button onClick={openAdd} className="mt-3 text-indigo-600 underline text-sm">Create your first category</button>
                </div>
            ) : (
                <div className="bg-white rounded-xl border overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Name</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Description</th>
                                <th className="px-4 py-3 text-center font-semibold text-gray-600">Courses</th>
                                <th className="px-4 py-3 text-right font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((cat) => (
                                <tr key={cat.id} className="border-b last:border-0 hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-900">{cat.name}</td>
                                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{cat.description || '—'}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-xs">
                                            {cat._count?.courses ?? 0}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        <button onClick={() => openEdit(cat)} className="text-indigo-600 hover:underline">Edit</button>
                                        <button onClick={() => handleDelete(cat.id)} className="text-red-500 hover:underline">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
                        <h2 className="text-lg font-bold">{editTarget ? 'Edit Category' : 'New Category'}</h2>

                        {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                                <input
                                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="e.g. Programming"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    placeholder="Brief description of this category"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 text-sm rounded-lg border hover:bg-gray-50"
                            >Cancel</button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
                            >{saving ? 'Saving…' : editTarget ? 'Save Changes' : 'Create'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
