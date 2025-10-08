import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { X, Upload, Sparkles, Eye, EyeOff, Trash2 } from 'lucide-react';
import { uploadLessonAsset } from '../../lib/storage';
// Simple markdown preview using naive replacements (can be replaced with a real parser later)
function renderMarkdown(md) {
    return md
        .replace(/^### (.*$)/gim, '<h3 class="text-base font-semibold mt-4">$1</h3>')
        .replace(/^## (.*$)/gim, '<h2 class="text-lg font-semibold mt-6">$1</h2>')
        .replace(/^# (.*$)/gim, '<h1 class="text-xl font-bold mt-6">$1</h1>')
        .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/gim, '<em>$1</em>')
        .replace(/`([^`]+)`/gim, '<code class="bg-neutral-100 px-1 rounded text-xs">$1</code>')
        .replace(/\n\n/g, '<br/><br/>');
}
export function LessonEditorModal({ courseId, open, onClose, onCreated }) {
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [content, setContent] = useState('');
    const [attachments, setAttachments] = useState([]);
    const [preview, setPreview] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [error, setError] = useState(null);
    // AI Generation form state
    const [showAIForm, setShowAIForm] = useState(false);
    const [aiTopic, setAiTopic] = useState('');
    const [aiGradeLevel, setAiGradeLevel] = useState('');
    const [aiAdditionalPrompt, setAiAdditionalPrompt] = useState('');
    if (!open)
        return null;
    async function handleCreate() {
        if (!title || !date)
            return;
        setError(null);
        const { data, error } = await supabase.rpc('create_lesson', {
            p_course_id: courseId,
            p_title: title,
            p_lesson_date: date,
            p_content: JSON.stringify({ markdown: content, attachments })
        });
        if (error || !data) {
            setError(error?.message || 'Failed');
            return;
        }
        onCreated(data);
        // reset
        setTitle('');
        setDate('');
        setContent('');
        setAttachments([]);
        setPreview(false);
    }
    async function handleLocalFile(e) {
        const file = e.target.files?.[0];
        if (!file)
            return;
        try {
            const { url } = await uploadLessonAsset(file, courseId);
            let type = 'file';
            if (file.type.startsWith('image/'))
                type = 'image';
            else if (file.type.startsWith('video/'))
                type = 'video';
            setAttachments(a => [...a, { type, url, name: file.name }]);
        }
        catch (err) {
            setError(err.message || 'Upload failed');
        }
        finally {
            e.target.value = '';
        }
    }
    async function generateWithAI() {
        if (!aiTopic.trim()) {
            setError('Please enter a topic for AI generation');
            return;
        }
        setAiLoading(true);
        setError(null);
        try {
            console.log('Calling generate-lesson with:', {
                topic: aiTopic,
                gradeLevel: aiGradeLevel || 'General',
                additionalPrompt: aiAdditionalPrompt || undefined
            });
            // Use direct fetch instead of supabase.functions.invoke to avoid CORS issues
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-lesson`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
                },
                body: JSON.stringify({
                    topic: aiTopic,
                    gradeLevel: aiGradeLevel || 'General',
                    additionalPrompt: aiAdditionalPrompt || undefined
                })
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const data = await response.json();
            console.log('Function response:', data);
            // Use the generated content
            if (data?.markdown) {
                setContent(data.markdown);
            }
            if (data?.topic && !title) {
                setTitle(`Lesson: ${data.topic}`);
            }
            // Close AI form
            setShowAIForm(false);
            setAiTopic('');
            setAiGradeLevel('');
            setAiAdditionalPrompt('');
        }
        catch (e) {
            console.error('AI generation error:', e);
            setError(e.message || 'AI generation failed');
        }
        finally {
            setAiLoading(false);
        }
    }
    function removeAttachment(idx) {
        setAttachments(a => a.filter((_, i) => i !== idx));
    }
    return (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40", children: [_jsxs("div", { className: "bg-white w-full max-w-4xl rounded-xl shadow-lg flex flex-col max-h-[95vh]", children: [_jsxs("div", { className: "flex items-center justify-between border-b px-6 py-4", children: [_jsx("h3", { className: "text-lg font-semibold", children: "New Lesson" }), _jsx("button", { onClick: onClose, className: "p-2 rounded hover:bg-neutral-100", children: _jsx(X, { size: 18 }) })] }), _jsxs("div", { className: "flex-1 overflow-y-auto px-6 py-5 space-y-5", children: [_jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Title" }), _jsx("input", { value: title, onChange: e => setTitle(e.target.value), placeholder: "Lesson title", className: "w-full px-3 py-2 border rounded" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Date" }), _jsx("input", { type: "date", value: date, onChange: e => setDate(e.target.value), className: "w-full px-3 py-2 border rounded" })] })] }), _jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [(() => {
                                        const Icon = preview ? EyeOff : Eye;
                                        return (_jsxs("button", { onClick: () => setPreview(p => !p), className: "inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-neutral-50", children: [_jsx(Icon, { size: 14 }), " ", preview ? 'Edit' : 'Preview'] }));
                                    })(), _jsxs("label", { className: "inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-neutral-50 cursor-pointer", children: [_jsx(Upload, { size: 14 }), " Attach", _jsx("input", { type: "file", className: "hidden", onChange: handleLocalFile })] }), _jsxs("button", { disabled: aiLoading, onClick: () => setShowAIForm(true), className: "inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-brand-50 text-brand-700 disabled:opacity-50", children: [_jsx(Sparkles, { size: 14 }), " ", aiLoading ? 'Generating...' : 'AI Generate'] })] }), _jsxs("div", { className: "grid md:grid-cols-2 gap-6", children: [_jsxs("div", { className: !preview ? 'flex flex-col' : 'hidden', children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500 mb-1", children: "Markdown Content" }), _jsx("textarea", { value: content, onChange: e => setContent(e.target.value), rows: 14, placeholder: "# Intro\\nWrite your lesson here...", className: "w-full flex-1 font-mono text-sm px-3 py-2 border rounded resize-y min-h-[300px]" })] }), _jsx("div", { className: preview ? 'prose prose-sm max-w-none border rounded p-4 overflow-y-auto bg-neutral-50' : 'hidden md:block prose prose-sm max-w-none border rounded p-4 overflow-y-auto bg-neutral-50', dangerouslySetInnerHTML: { __html: renderMarkdown(content || '_No content_') } })] }), attachments.length > 0 && (_jsxs("div", { className: "space-y-2", children: [_jsx("h4", { className: "text-sm font-medium", children: "Attachments" }), _jsx("ul", { className: "space-y-1 text-sm", children: attachments.map((a, i) => (_jsxs("li", { className: "flex items-center justify-between bg-neutral-50 border rounded px-3 py-1.5", children: [_jsx("span", { className: "truncate", children: a.name || a.url }), _jsx("button", { onClick: () => removeAttachment(i), className: "p-1 hover:text-red-600", children: _jsx(Trash2, { size: 14 }) })] }, i))) })] })), error && _jsx("div", { className: "text-sm text-red-600", children: error })] }), _jsxs("div", { className: "flex justify-end gap-2 border-t px-6 py-4 bg-neutral-50 rounded-b-xl", children: [_jsx("button", { onClick: onClose, className: "px-4 py-2 text-sm rounded border", children: "Cancel" }), _jsx("button", { onClick: handleCreate, className: "px-4 py-2 text-sm rounded bg-brand-600 text-white disabled:opacity-50", disabled: !title || !date, children: "Create Lesson" })] })] }), showAIForm && (_jsx("div", { className: "fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60", children: _jsxs("div", { className: "bg-white w-full max-w-md rounded-xl shadow-lg", children: [_jsxs("div", { className: "flex items-center justify-between border-b px-6 py-4", children: [_jsx("h3", { className: "text-lg font-semibold", children: "AI Lesson Generation" }), _jsx("button", { onClick: () => setShowAIForm(false), className: "p-2 rounded hover:bg-neutral-100", children: _jsx(X, { size: 18 }) })] }), _jsxs("div", { className: "px-6 py-5 space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Topic *" }), _jsx("input", { value: aiTopic, onChange: e => setAiTopic(e.target.value), placeholder: "e.g., Photosynthesis, World War 2, Algebra", className: "w-full px-3 py-2 border rounded" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Grade Level" }), _jsxs("select", { value: aiGradeLevel, onChange: e => setAiGradeLevel(e.target.value), className: "w-full px-3 py-2 border rounded", children: [_jsx("option", { value: "", children: "Select grade level (optional)" }), _jsx("option", { value: "Elementary (K-5)", children: "Elementary (K-5)" }), _jsx("option", { value: "Middle School (6-8)", children: "Middle School (6-8)" }), _jsx("option", { value: "High School (9-12)", children: "High School (9-12)" }), _jsx("option", { value: "College", children: "College" }), _jsx("option", { value: "Adult Education", children: "Adult Education" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Additional Requirements" }), _jsx("textarea", { value: aiAdditionalPrompt, onChange: e => setAiAdditionalPrompt(e.target.value), placeholder: "e.g., Include hands-on activities, focus on visual learners, include assessment rubric...", rows: 3, className: "w-full px-3 py-2 border rounded resize-none" })] }), error && _jsx("div", { className: "text-sm text-red-600", children: error })] }), _jsxs("div", { className: "flex justify-end gap-2 border-t px-6 py-4 bg-neutral-50 rounded-b-xl", children: [_jsx("button", { onClick: () => setShowAIForm(false), className: "px-4 py-2 text-sm rounded border", disabled: aiLoading, children: "Cancel" }), _jsx("button", { onClick: generateWithAI, className: "px-4 py-2 text-sm rounded bg-brand-600 text-white disabled:opacity-50", disabled: !aiTopic.trim() || aiLoading, children: aiLoading ? 'Generating...' : 'Generate Lesson' })] })] }) }))] }));
}
export default LessonEditorModal;
