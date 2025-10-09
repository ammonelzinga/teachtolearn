import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { X, Sparkles, Eye, EyeOff, BookOpen } from 'lucide-react';
export function LessonOutlineModal({ courseId, open, onClose, onCreated }) {
    const [title, setTitle] = useState('');
    const [topic, setTopic] = useState('');
    const [gradeLevel, setGradeLevel] = useState('');
    const [duration, setDuration] = useState('');
    const [additionalPrompt, setAdditionalPrompt] = useState('');
    const [outlineContent, setOutlineContent] = useState({});
    const [preview, setPreview] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [error, setError] = useState(null);
    // AI Generation form state
    const [showAIForm, setShowAIForm] = useState(false);
    if (!open)
        return null;
    async function handleCreate() {
        if (!title || !topic)
            return;
        setError(null);
        try {
            const { data, error } = await supabase.rpc('create_lesson_outline', {
                p_course_id: courseId,
                p_title: title,
                p_topic: topic,
                p_grade_level: gradeLevel || null,
                p_outline_content: outlineContent
            });
            if (error || !data) {
                setError(error?.message || 'Failed to create outline');
                return;
            }
            onCreated(data);
            // reset
            setTitle('');
            setTopic('');
            setGradeLevel('');
            setDuration('');
            setAdditionalPrompt('');
            setOutlineContent({});
            setPreview(false);
        }
        catch (err) {
            setError(err.message || 'Failed to create outline');
        }
    }
    async function generateWithAI() {
        if (!topic.trim()) {
            setError('Please enter a topic for AI generation');
            return;
        }
        setAiLoading(true);
        setError(null);
        try {
            // Use direct fetch instead of supabase.functions.invoke to avoid CORS issues
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-lesson-outline`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
                },
                body: JSON.stringify({
                    topic: topic,
                    gradeLevel: gradeLevel || undefined,
                    duration: duration || undefined,
                    additionalPrompt: additionalPrompt || undefined
                })
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const data = await response.json();
            // Use the generated content
            if (data?.outline) {
                setOutlineContent(data.outline);
            }
            if (data?.topic && !title) {
                setTitle(`${data.topic} - Instructor Outline`);
            }
            // Close AI form and show preview
            setShowAIForm(false);
            setPreview(true);
        }
        catch (e) {
            console.error('AI generation error:', e);
            setError(e.message || 'AI generation failed');
        }
        finally {
            setAiLoading(false);
        }
    }
    // Simple markdown-like rendering for preview
    function renderOutlineSection(content) {
        return content
            .replace(/^### (.*$)/gim, '<h3 class="text-base font-semibold mt-4 mb-2">$1</h3>')
            .replace(/^## (.*$)/gim, '<h2 class="text-lg font-semibold mt-6 mb-3">$1</h2>')
            .replace(/^\*\*(.*?)\*\*/gim, '<strong class="font-semibold">$1</strong>')
            .replace(/^- (.*$)/gim, '<li class="ml-4">• $1</li>')
            .replace(/\n\n/g, '<br/><br/>');
    }
    return (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40", children: [_jsxs("div", { className: "bg-white w-full max-w-5xl rounded-xl shadow-lg flex flex-col max-h-[95vh]", children: [_jsxs("div", { className: "flex items-center justify-between border-b px-6 py-4", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(BookOpen, { size: 20, className: "text-purple-600" }), _jsx("h3", { className: "text-lg font-semibold", children: "New Lesson Outline" }), _jsx("span", { className: "text-xs px-2 py-1 rounded bg-purple-100 text-purple-700", children: "Instructor Only" })] }), _jsx("button", { onClick: onClose, className: "p-2 rounded hover:bg-neutral-100", children: _jsx(X, { size: 18 }) })] }), _jsxs("div", { className: "flex-1 overflow-y-auto px-6 py-5 space-y-5", children: [_jsxs("div", { className: "grid gap-4 md:grid-cols-3", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Title" }), _jsx("input", { value: title, onChange: e => setTitle(e.target.value), placeholder: "Outline title", className: "w-full px-3 py-2 border rounded" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Topic" }), _jsx("input", { value: topic, onChange: e => setTopic(e.target.value), placeholder: "Lesson topic", className: "w-full px-3 py-2 border rounded" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Grade Level" }), _jsxs("select", { value: gradeLevel, onChange: e => setGradeLevel(e.target.value), className: "w-full px-3 py-2 border rounded", children: [_jsx("option", { value: "", children: "Select grade level" }), _jsx("option", { value: "Elementary (K-5)", children: "Elementary (K-5)" }), _jsx("option", { value: "Middle School (6-8)", children: "Middle School (6-8)" }), _jsx("option", { value: "High School (9-12)", children: "High School (9-12)" }), _jsx("option", { value: "College", children: "College" }), _jsx("option", { value: "Adult Education", children: "Adult Education" })] })] })] }), _jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [(() => {
                                        const Icon = preview ? EyeOff : Eye;
                                        return (_jsxs("button", { onClick: () => setPreview(p => !p), className: "inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-neutral-50", children: [_jsx(Icon, { size: 14 }), " ", preview ? 'Edit' : 'Preview'] }));
                                    })(), _jsxs("button", { disabled: aiLoading || !topic, onClick: () => setShowAIForm(true), className: "inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-purple-50 text-purple-700 disabled:opacity-50", children: [_jsx(Sparkles, { size: 14 }), " ", aiLoading ? 'Generating...' : 'AI Generate'] })] }), !preview && Object.keys(outlineContent).length === 0 && (_jsxs("div", { className: "text-center py-12 text-neutral-500", children: [_jsx(BookOpen, { size: 48, className: "mx-auto mb-4 text-neutral-300" }), _jsx("p", { className: "text-lg font-medium mb-2", children: "No outline content yet" }), _jsx("p", { className: "text-sm", children: "Use AI Generate to create a comprehensive lesson outline, or manually add content." })] })), preview && outlineContent && (_jsxs("div", { className: "space-y-6", children: [outlineContent.overview && (_jsxs("div", { className: "border rounded-lg p-4 bg-blue-50", children: [_jsx("h3", { className: "font-semibold text-blue-800 mb-2", children: "Lesson Overview" }), _jsx("div", { className: "prose prose-sm max-w-none", dangerouslySetInnerHTML: { __html: renderOutlineSection(outlineContent.overview) } })] })), outlineContent.materials && (_jsxs("div", { className: "border rounded-lg p-4 bg-green-50", children: [_jsx("h3", { className: "font-semibold text-green-800 mb-2", children: "Materials & Preparation" }), _jsx("div", { className: "prose prose-sm max-w-none", dangerouslySetInnerHTML: { __html: renderOutlineSection(outlineContent.materials) } })] })), outlineContent.structure && (_jsxs("div", { className: "border rounded-lg p-4 bg-orange-50", children: [_jsx("h3", { className: "font-semibold text-orange-800 mb-2", children: "Lesson Structure" }), _jsx("div", { className: "prose prose-sm max-w-none", dangerouslySetInnerHTML: { __html: renderOutlineSection(outlineContent.structure) } })] })), outlineContent.differentiation && (_jsxs("div", { className: "border rounded-lg p-4 bg-purple-50", children: [_jsx("h3", { className: "font-semibold text-purple-800 mb-2", children: "Differentiation Strategies" }), _jsx("div", { className: "prose prose-sm max-w-none", dangerouslySetInnerHTML: { __html: renderOutlineSection(outlineContent.differentiation) } })] })), outlineContent.assessment && (_jsxs("div", { className: "border rounded-lg p-4 bg-red-50", children: [_jsx("h3", { className: "font-semibold text-red-800 mb-2", children: "Assessment" }), _jsx("div", { className: "prose prose-sm max-w-none", dangerouslySetInnerHTML: { __html: renderOutlineSection(outlineContent.assessment) } })] })), outlineContent.teacherNotes && (_jsxs("div", { className: "border rounded-lg p-4 bg-yellow-50", children: [_jsx("h3", { className: "font-semibold text-yellow-800 mb-2", children: "Teacher Notes & Tips" }), _jsx("div", { className: "prose prose-sm max-w-none", dangerouslySetInnerHTML: { __html: renderOutlineSection(outlineContent.teacherNotes) } })] }))] })), error && _jsx("div", { className: "text-sm text-red-600", children: error })] }), _jsxs("div", { className: "flex justify-end gap-2 border-t px-6 py-4 bg-neutral-50 rounded-b-xl", children: [_jsx("button", { onClick: onClose, className: "px-4 py-2 text-sm rounded border", children: "Cancel" }), _jsx("button", { onClick: handleCreate, className: "px-4 py-2 text-sm rounded bg-purple-600 text-white disabled:opacity-50", disabled: !title || !topic, children: "Create Outline" })] })] }), showAIForm && (_jsx("div", { className: "fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60", children: _jsxs("div", { className: "bg-white w-full max-w-md rounded-xl shadow-lg", children: [_jsxs("div", { className: "flex items-center justify-between border-b px-6 py-4", children: [_jsx("h3", { className: "text-lg font-semibold", children: "AI Lesson Outline Generation" }), _jsx("button", { onClick: () => setShowAIForm(false), className: "p-2 rounded hover:bg-neutral-100", children: _jsx(X, { size: 18 }) })] }), _jsxs("div", { className: "px-6 py-5 space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Topic *" }), _jsx("input", { value: topic, onChange: e => setTopic(e.target.value), placeholder: "e.g., Photosynthesis, World War 2, Algebra", className: "w-full px-3 py-2 border rounded" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Grade Level" }), _jsxs("select", { value: gradeLevel, onChange: e => setGradeLevel(e.target.value), className: "w-full px-3 py-2 border rounded", children: [_jsx("option", { value: "", children: "Select grade level (optional)" }), _jsx("option", { value: "Elementary (K-5)", children: "Elementary (K-5)" }), _jsx("option", { value: "Middle School (6-8)", children: "Middle School (6-8)" }), _jsx("option", { value: "High School (9-12)", children: "High School (9-12)" }), _jsx("option", { value: "College", children: "College" }), _jsx("option", { value: "Adult Education", children: "Adult Education" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Lesson Duration" }), _jsxs("select", { value: duration, onChange: e => setDuration(e.target.value), className: "w-full px-3 py-2 border rounded", children: [_jsx("option", { value: "", children: "Select duration (optional)" }), _jsx("option", { value: "30 minutes", children: "30 minutes" }), _jsx("option", { value: "45 minutes", children: "45 minutes" }), _jsx("option", { value: "50 minutes", children: "50 minutes" }), _jsx("option", { value: "1 hour", children: "1 hour" }), _jsx("option", { value: "90 minutes", children: "90 minutes" }), _jsx("option", { value: "2 hours", children: "2 hours" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Additional Requirements" }), _jsx("textarea", { value: additionalPrompt, onChange: e => setAdditionalPrompt(e.target.value), placeholder: "e.g., Include hands-on activities, focus on visual learners, align with state standards...", rows: 3, className: "w-full px-3 py-2 border rounded resize-none" })] }), error && _jsx("div", { className: "text-sm text-red-600", children: error })] }), _jsxs("div", { className: "flex justify-end gap-2 border-t px-6 py-4 bg-neutral-50 rounded-b-xl", children: [_jsx("button", { onClick: () => setShowAIForm(false), className: "px-4 py-2 text-sm rounded border", disabled: aiLoading, children: "Cancel" }), _jsx("button", { onClick: generateWithAI, className: "px-4 py-2 text-sm rounded bg-purple-600 text-white disabled:opacity-50", disabled: !topic.trim() || aiLoading, children: aiLoading ? 'Generating...' : 'Generate Outline' })] })] }) }))] }));
}
export default LessonOutlineModal;
