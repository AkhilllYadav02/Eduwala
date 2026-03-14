

import { useCallback, useEffect, useState } from 'react';
import adminService from '@/services/admin.service';
import { ChevronDown, ChevronRight, Plus, Trash2, GripVertical, Eye, EyeOff, Pencil, Check, X } from 'lucide-react';
import { VideoUpload } from './VideoUpload';

interface Lesson {
    id: string;
    title: string;
    videoUrl?: string;
    duration?: number;
    isPreview: boolean;
}

interface Section {
    id: string;
    title: string;
    orderNumber: number;
    isPublished: boolean;
    lessons: Lesson[];
}

interface Props {
    courseId: string;
}

export default function CourseSectionBuilder({ courseId }: Props) {
    const [sections, setSections] = useState<Section[]>([]);
    const [loading, setLoading] = useState(true);
    const [openSections, setOpenSections] = useState<Set<string>>(new Set());
    const [editingSection, setEditingSection] = useState<string | null>(null);
    const [editingLesson, setEditingLesson] = useState<string | null>(null);
    const [sectionTitle, setSectionTitle] = useState('');
    const [lessonForm, setLessonForm] = useState({ title: '', videoUrl: '', duration: 0, isPreview: false });

    const load = useCallback(async () => {
        try {
            const data = await adminService.getCourseSections(courseId);
            setSections(data);
        } finally {
            setLoading(false);
        }
    }, [courseId]);

    useEffect(() => { load(); }, [load]);

    const toggleSection = (id: string) => {
        setOpenSections(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    // ─── Section Actions ────────────────────────────────────────────────────────

    const addSection = async () => {
        const title = prompt('Section title:');
        if (!title) return;
        await adminService.createSection({ courseId, title, orderNumber: sections.length });
        load();
    };

    const startEditSection = (s: Section) => {
        setEditingSection(s.id);
        setSectionTitle(s.title);
    };

    const saveSection = async (id: string) => {
        await adminService.updateSection(id, { title: sectionTitle });
        setEditingSection(null);
        load();
    };

    const togglePublish = async (s: Section) => {
        await adminService.updateSection(s.id, { isPublished: !s.isPublished });
        load();
    };

    const deleteSection = async (id: string) => {
        if (!confirm('Delete this section and all its lessons?')) return;
        await adminService.deleteSection(id);
        load();
    };

    // ─── Lesson Actions ─────────────────────────────────────────────────────────

    const addLesson = async (sectionId: string) => {
        const title = prompt('Lesson title:');
        if (!title) return;
        await adminService.createLesson({ sectionId, title });
        load();
    };

    const startEditLesson = (l: Lesson) => {
        setEditingLesson(l.id);
        setLessonForm({ 
            title: l.title, 
            videoUrl: l.videoUrl || '', 
            duration: l.duration || 0, 
            isPreview: l.isPreview 
        });
    };

    const saveLesson = async (id: string) => {
        await adminService.updateLesson(id, lessonForm);
        setEditingLesson(null);
        load();
    };

    const deleteLesson = async (id: string) => {
        if (!confirm('Delete this lesson?')) return;
        await adminService.deleteLesson(id);
        load();
    };

    if (loading) return <p className="text-sm text-gray-500 py-4">Loading sections…</p>;

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-gray-900">Course Sections</h3>
                <button
                    onClick={addSection}
                    className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700"
                >
                    <Plus className="w-4 h-4" /> Add Section
                </button>
            </div>

            {sections.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed rounded-xl">
                    <p className="text-gray-400">No sections yet. Add a section to organise your course content.</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {sections.map((section, si) => (
                        <div key={section.id} className="border rounded-xl overflow-hidden">
                            {/* Section Header */}
                            <div className="flex items-center gap-2 px-4 py-3 bg-gray-50">
                                <GripVertical className="w-4 h-4 text-gray-300 cursor-grab" />

                                <button onClick={() => toggleSection(section.id)} className="flex-shrink-0">
                                    {openSections.has(section.id)
                                        ? <ChevronDown className="w-4 h-4 text-gray-500" />
                                        : <ChevronRight className="w-4 h-4 text-gray-500" />
                                    }
                                </button>

                                {editingSection === section.id ? (
                                    <div className="flex-1 flex items-center gap-2">
                                        <input
                                            autoFocus
                                            className="flex-1 border rounded px-2 py-1 text-sm"
                                            value={sectionTitle}
                                            onChange={e => setSectionTitle(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && saveSection(section.id)}
                                        />
                                        <button onClick={() => saveSection(section.id)} className="text-green-600"><Check className="w-4 h-4" /></button>
                                        <button onClick={() => setEditingSection(null)} className="text-gray-400"><X className="w-4 h-4" /></button>
                                    </div>
                                ) : (
                                    <div className="flex-1 flex items-center gap-2">
                                        <span className="text-sm font-medium text-gray-700">
                                            Section {si + 1}: {section.title}
                                        </span>
                                        <span className="text-xs text-gray-400">({section.lessons.length} lesson{section.lessons.length !== 1 ? 's' : ''})</span>
                                    </div>
                                )}

                                <div className="flex items-center gap-1 ml-auto">
                                    <button onClick={() => togglePublish(section)} title={section.isPublished ? 'Unpublish' : 'Publish'}
                                        className={`p-1 rounded ${section.isPublished ? 'text-green-600' : 'text-gray-400'}`}>
                                        {section.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                    </button>
                                    <button onClick={() => startEditSection(section)} className="p-1 text-gray-400 hover:text-indigo-600">
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => deleteSection(section.id)} className="p-1 text-gray-400 hover:text-red-500">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Lessons */}
                            {openSections.has(section.id) && (
                                <div className="px-4 py-2 space-y-1 bg-white">
                                    {section.lessons.map((lesson, li) => (
                                        <div key={lesson.id} className="border rounded-lg p-3">
                                            {editingLesson === lesson.id ? (
                                                <div className="space-y-2">
                                                    <input
                                                        autoFocus
                                                        className="w-full border rounded px-2 py-1 text-sm"
                                                        placeholder="Lesson title"
                                                        value={lessonForm.title}
                                                        onChange={e => setLessonForm({ ...lessonForm, title: e.target.value })}
                                                    />
                                                    <VideoUpload
                                                        label="Lesson Video"
                                                        value={lessonForm.videoUrl}
                                                        onChange={(val: string) => setLessonForm({ ...lessonForm, videoUrl: val })}
                                                        placeholder="Upload or enter video URL"
                                                    />
                                                    <div className="grid gap-1">
                                                        <label className="text-xs font-medium text-gray-700">Duration (seconds)</label>
                                                        <input
                                                            type="number"
                                                            className="w-full border rounded px-2 py-1 text-sm"
                                                            placeholder="Duration in seconds"
                                                            value={lessonForm.duration}
                                                            onChange={e => setLessonForm({ ...lessonForm, duration: parseInt(e.target.value) || 0 })}
                                                        />
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            id={`preview-${lesson.id}`}
                                                            checked={lessonForm.isPreview}
                                                            onChange={e => setLessonForm({ ...lessonForm, isPreview: e.target.checked })}
                                                        />
                                                        <label htmlFor={`preview-${lesson.id}`} className="text-xs text-gray-600">Free preview</label>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button onClick={() => saveLesson(lesson.id)} className="px-3 py-1 bg-indigo-600 text-white text-xs rounded">Save</button>
                                                        <button onClick={() => setEditingLesson(null)} className="px-3 py-1 border text-xs rounded">Cancel</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <GripVertical className="w-3 h-3 text-gray-300" />
                                                    <span className="text-xs text-gray-400">{li + 1}.</span>
                                                    <span className="flex-1 text-sm text-gray-800">{lesson.title}</span>
                                                    {lesson.isPreview && (
                                                        <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">Free</span>
                                                    )}
                                                    {lesson.videoUrl && (
                                                        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">Video</span>
                                                    )}
                                                    {lesson.duration && (
                                                        <span className="text-xs text-gray-500">{Math.floor(lesson.duration / 60)}m {lesson.duration % 60}s</span>
                                                    )}
                                                    <button onClick={() => startEditLesson(lesson)} className="p-1 text-gray-400 hover:text-indigo-600">
                                                        <Pencil className="w-3 h-3" />
                                                    </button>
                                                    <button onClick={() => deleteLesson(lesson.id)} className="p-1 text-gray-400 hover:text-red-500">
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}

                                    <button
                                        onClick={() => addLesson(section.id)}
                                        className="w-full flex items-center justify-center gap-1 py-2 text-xs text-indigo-600 border border-dashed border-indigo-300 rounded-lg hover:bg-indigo-50"
                                    >
                                        <Plus className="w-3 h-3" /> Add Lesson
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}