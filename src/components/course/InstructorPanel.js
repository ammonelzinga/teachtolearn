import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Plus } from 'lucide-react';
export function InstructorPanel({ courseId }) {
    const [lessons, setLessons] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [showLessonModal, setShowLessonModal] = useState(false);
    const [newLesson, setNewLesson] = useState({ title: '', date: '', content: '' });
    const [error, setError] = useState(null);
    useEffect(() => {
        (async () => {
            const { data: lessonRows } = await supabase.from('lessons').select('*').eq('course_id', courseId).order('lesson_date');
            setLessons((lessonRows || []));
            const { data: assignmentRows } = await supabase.from('assignments').select('*').eq('course_id', courseId).order('due_at');
            setAssignments((assignmentRows || []));
        })();
    }, [courseId]);
    async function createLesson() {
        if (!newLesson.title || !newLesson.date)
            return;
        setError(null);
        const { data, error } = await supabase.from('lessons').insert({ course_id: courseId, title: newLesson.title, lesson_date: newLesson.date, content: newLesson.content }).select('*').single();
        if (error || !data) {
            setError(error?.message || 'Failed');
            return;
        }
        setLessons(l => [...l, data]);
        setShowLessonModal(false);
        setNewLesson({ title: '', date: '', content: '' });
    }
    return (_jsxs("div", { className: "space-y-8", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h2", { className: "text-xl font-semibold", children: "Instructor Tools" }), _jsx("div", { className: "flex gap-2", children: _jsxs("button", { onClick: () => setShowLessonModal(true), className: "flex items-center gap-1 bg-brand-600 text-white px-3 py-1.5 rounded hover:bg-brand-500 text-sm", children: [_jsx(Plus, { size: 16 }), " Lesson"] }) })] }), _jsxs("section", { className: "space-y-3", children: [_jsx("h3", { className: "font-medium text-neutral-700", children: "Lessons" }), _jsxs("div", { className: "grid gap-2", children: [lessons.map(l => _jsxs("div", { className: "rounded border border-neutral-200 bg-white p-3 text-sm", children: [_jsx("span", { className: "font-medium", children: l.title }), " ", _jsxs("span", { className: "text-neutral-500", children: ["(", l.lesson_date, ")"] })] }, l.id)), lessons.length === 0 && _jsx("div", { className: "text-sm text-neutral-500", children: "No lessons yet." })] })] }), _jsxs("section", { className: "space-y-3", children: [_jsx("h3", { className: "font-medium text-neutral-700", children: "Assignments" }), _jsxs("div", { className: "grid gap-2", children: [assignments.map(a => _jsxs("div", { className: "rounded border border-neutral-200 bg-white p-3 text-sm", children: [_jsx("span", { className: "font-medium", children: a.title }), a.due_at && _jsxs("span", { className: "text-neutral-500", children: [" (due ", a.due_at.substring(0, 10), ")"] })] }, a.id)), assignments.length === 0 && _jsx("div", { className: "text-sm text-neutral-500", children: "No assignments yet." })] })] }), showLessonModal && (_jsx("div", { className: "fixed inset-0 bg-black/30 flex items-center justify-center p-4", children: _jsxs("div", { className: "bg-white w-full max-w-lg rounded-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto", children: [_jsx("h3", { className: "font-semibold text-lg", children: "Create Lesson" }), _jsxs("div", { className: "grid gap-3 text-sm", children: [_jsx("input", { value: newLesson.title, onChange: e => setNewLesson(l => ({ ...l, title: e.target.value })), placeholder: "Title", className: "px-3 py-2 border border-neutral-300 rounded" }), _jsx("input", { type: "date", value: newLesson.date, onChange: e => setNewLesson(l => ({ ...l, date: e.target.value })), className: "px-3 py-2 border border-neutral-300 rounded" }), _jsx("textarea", { value: newLesson.content, onChange: e => setNewLesson(l => ({ ...l, content: e.target.value })), placeholder: "Content (markdown)", rows: 6, className: "px-3 py-2 border border-neutral-300 rounded font-mono" })] }), error && _jsx("div", { className: "text-sm text-red-600", children: error }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { onClick: () => setShowLessonModal(false), className: "px-4 py-1.5 rounded border border-neutral-300", children: "Cancel" }), _jsx("button", { onClick: createLesson, className: "px-4 py-1.5 rounded bg-brand-600 text-white", children: "Save" })] })] }) }))] }));
}
