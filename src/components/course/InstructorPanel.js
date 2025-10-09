import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Plus, Sparkles, X, BookOpen } from 'lucide-react';
import LessonEditorModal from './LessonEditorModal';
import LessonOutlineModal from './LessonOutlineModal';
export function InstructorPanel({ courseId }) {
    const [lessons, setLessons] = useState([]);
    const [lessonOutlines, setLessonOutlines] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [showLessonModal, setShowLessonModal] = useState(false);
    const [showLessonOutlineModal, setShowLessonOutlineModal] = useState(false);
    const [error, setError] = useState(null);
    const [showAssignment, setShowAssignment] = useState(false);
    const [assignmentForm, setAssignmentForm] = useState({ title: '', type: 'standard', due: '', maxPoints: 100, description: '' });
    const [creatingAssignment, setCreatingAssignment] = useState(false);
    const [activeQuizAssignment, setActiveQuizAssignment] = useState(null);
    const [newQuestion, setNewQuestion] = useState({ type: 'mcq', prompt: '', choices: [''], answer: '' });
    const [quizQuestions, setQuizQuestions] = useState({});
    // AI Quiz Generation state
    const [showAIQuizForm, setShowAIQuizForm] = useState(false);
    const [aiQuizLoading, setAiQuizLoading] = useState(false);
    const [aiQuizForm, setAiQuizForm] = useState({
        topic: '',
        gradeLevel: '',
        difficulty: 'intermediate',
        questionCount: 5,
        questionTypes: [],
        additionalPrompt: ''
    });
    async function createAssignment() {
        if (!assignmentForm.title)
            return;
        setError(null);
        setCreatingAssignment(true);
        const { data, error } = await supabase.rpc('create_assignment', {
            p_course_id: courseId,
            p_title: assignmentForm.title,
            p_type: assignmentForm.type,
            p_description: assignmentForm.description || null,
            p_due_at: assignmentForm.due ? new Date(assignmentForm.due).toISOString() : null,
            p_max_points: assignmentForm.maxPoints,
            p_settings: {}
        });
        setCreatingAssignment(false);
        if (error || !data) {
            setError(error?.message || 'Failed');
            return;
        }
        setAssignments(a => [...a, data]);
        setShowAssignment(false);
        setAssignmentForm({ title: '', type: 'standard', due: '', maxPoints: 100, description: '' });
        if (data.type === 'quiz') {
            setActiveQuizAssignment(data.id);
        }
    }
    async function addQuestion() {
        if (!activeQuizAssignment || !newQuestion.prompt)
            return;
        const payload = {
            p_assignment_id: activeQuizAssignment,
            p_type: newQuestion.type,
            p_prompt: newQuestion.prompt,
        };
        if (newQuestion.type === 'mcq') {
            payload.p_options = { choices: newQuestion.choices };
            payload.p_answer = null;
        }
        else if (newQuestion.type === 'true_false') {
            payload.p_answer = { value: newQuestion.answer === 'true' };
        }
        else if (newQuestion.type === 'fill_blank') {
            payload.p_answer = { value: newQuestion.answer };
        }
        else {
            payload.p_answer = null;
        }
        const { data, error } = await supabase.rpc('add_quiz_question', payload);
        if (error || !data) {
            setError(error?.message || 'Failed');
            return;
        }
        setQuizQuestions(q => ({ ...q, [activeQuizAssignment]: [...(q[activeQuizAssignment] || []), data] }));
        setNewQuestion({ type: newQuestion.type, prompt: '', choices: [''], answer: '' });
    }
    async function generateAIQuiz() {
        if (!aiQuizForm.topic.trim()) {
            setError('Please enter a topic for AI quiz generation');
            return;
        }
        setAiQuizLoading(true);
        setError(null);
        try {
            // First create a quiz assignment
            const assignmentData = await supabase.rpc('create_assignment', {
                p_course_id: courseId,
                p_title: `Quiz: ${aiQuizForm.topic}`,
                p_type: 'quiz',
                p_description: `AI-generated quiz on ${aiQuizForm.topic}`,
                p_due_at: null,
                p_max_points: aiQuizForm.questionCount * 10,
                p_settings: {}
            });
            if (assignmentData.error || !assignmentData.data) {
                throw new Error(assignmentData.error?.message || 'Failed to create assignment');
            }
            const newAssignment = assignmentData.data;
            setAssignments(a => [...a, newAssignment]);
            // Generate questions with AI
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-quiz`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
                },
                body: JSON.stringify({
                    topic: aiQuizForm.topic,
                    difficulty: aiQuizForm.difficulty,
                    count: aiQuizForm.questionCount,
                    gradeLevel: aiQuizForm.gradeLevel || undefined,
                    types: aiQuizForm.questionTypes.length > 0 ? aiQuizForm.questionTypes : undefined,
                    additionalPrompt: aiQuizForm.additionalPrompt || undefined
                })
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const quizData = await response.json();
            // Add each generated question
            if (quizData?.questions && Array.isArray(quizData.questions)) {
                const generatedQuestions = [];
                for (let i = 0; i < quizData.questions.length; i++) {
                    const q = quizData.questions[i];
                    const payload = {
                        p_assignment_id: newAssignment.id,
                        p_type: q.type,
                        p_prompt: q.prompt,
                    };
                    if (q.type === 'mcq' && q.options) {
                        payload.p_options = { choices: q.options };
                        payload.p_answer = q.answer ? { value: q.answer } : null;
                    }
                    else if (q.type === 'true_false') {
                        payload.p_answer = { value: q.answer === 'true' || q.answer === true };
                    }
                    else if (q.type === 'fill_blank') {
                        payload.p_answer = { value: q.answer };
                    }
                    else {
                        payload.p_answer = null;
                    }
                    const { data: questionData, error: questionError } = await supabase.rpc('add_quiz_question', payload);
                    if (!questionError && questionData) {
                        generatedQuestions.push(questionData);
                    }
                }
                setQuizQuestions(q => ({ ...q, [newAssignment.id]: generatedQuestions }));
                setActiveQuizAssignment(newAssignment.id);
            }
            // Close form and reset
            setShowAIQuizForm(false);
            setAiQuizForm({
                topic: '',
                gradeLevel: '',
                difficulty: 'intermediate',
                questionCount: 5,
                questionTypes: [],
                additionalPrompt: ''
            });
        }
        catch (e) {
            setError(e.message || 'AI quiz generation failed');
        }
        finally {
            setAiQuizLoading(false);
        }
    }
    useEffect(() => {
        (async () => {
            const { data: lessonRows } = await supabase.from('lessons').select('*').eq('course_id', courseId).order('lesson_date');
            setLessons((lessonRows || []));
            const { data: outlineRows } = await supabase.from('lesson_outlines').select('*').eq('course_id', courseId).order('created_at');
            setLessonOutlines((outlineRows || []));
            const { data: assignmentRows } = await supabase.from('assignments').select('*').eq('course_id', courseId).order('due_at');
            setAssignments((assignmentRows || []));
        })();
    }, [courseId]);
    function handleLessonCreated(lesson) {
        setLessons(l => [...l, lesson]);
        setShowLessonModal(false);
    }
    function handleLessonOutlineCreated(outline) {
        setLessonOutlines(l => [...l, outline]);
        setShowLessonOutlineModal(false);
    }
    return (_jsxs("div", { className: "space-y-8", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h2", { className: "text-xl font-semibold", children: "Instructor Tools" }), _jsxs("div", { className: "flex gap-2", children: [_jsxs("button", { onClick: () => setShowLessonModal(true), className: "flex items-center gap-1 bg-brand-600 text-white px-3 py-1.5 rounded hover:bg-brand-500 text-sm", children: [_jsx(Plus, { size: 16 }), " Lesson"] }), _jsxs("button", { onClick: () => setShowLessonOutlineModal(true), className: "flex items-center gap-1 bg-indigo-600 text-white px-3 py-1.5 rounded hover:bg-indigo-500 text-sm", children: [_jsx(BookOpen, { size: 16 }), " Outline"] }), _jsxs("button", { onClick: () => setShowAssignment(true), className: "flex items-center gap-1 bg-neutral-800 text-white px-3 py-1.5 rounded hover:bg-neutral-700 text-sm", children: [_jsx(Plus, { size: 16 }), " Assignment"] }), _jsxs("button", { onClick: () => setShowAIQuizForm(true), className: "flex items-center gap-1 bg-purple-600 text-white px-3 py-1.5 rounded hover:bg-purple-500 text-sm", children: [_jsx(Sparkles, { size: 16 }), " AI Quiz"] })] })] }), _jsxs("section", { className: "space-y-3", children: [_jsxs("h3", { className: "font-medium text-neutral-700", children: ["Lesson Outlines ", _jsx("span", { className: "text-xs px-2 py-1 rounded bg-purple-100 text-purple-700", children: "Instructor Only" })] }), _jsxs("div", { className: "grid gap-2", children: [lessonOutlines.map(o => (_jsx("div", { className: "rounded border border-purple-200 bg-purple-50 p-3 text-sm", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("span", { className: "font-medium", children: o.title }), _jsxs("div", { className: "text-xs text-purple-600 mt-1", children: ["Topic: ", o.topic] }), o.grade_level && _jsxs("div", { className: "text-xs text-neutral-500", children: ["Grade: ", o.grade_level] })] }), _jsx("div", { className: "text-xs text-neutral-400", children: new Date(o.created_at).toLocaleDateString() })] }) }, o.id))), lessonOutlines.length === 0 && _jsx("div", { className: "text-sm text-neutral-500", children: "No lesson outlines yet. Create comprehensive teaching plans with AI assistance." })] })] }), _jsxs("section", { className: "space-y-3", children: [_jsx("h3", { className: "font-medium text-neutral-700", children: "Student Lessons" }), _jsxs("div", { className: "grid gap-2", children: [lessons.map(l => _jsxs("div", { className: "rounded border border-neutral-200 bg-white p-3 text-sm", children: [_jsx("span", { className: "font-medium", children: l.title }), " ", _jsxs("span", { className: "text-neutral-500", children: ["(", l.lesson_date, ")"] })] }, l.id)), lessons.length === 0 && _jsx("div", { className: "text-sm text-neutral-500", children: "No student lessons yet." })] })] }), _jsxs("section", { className: "space-y-3", children: [_jsx("h3", { className: "font-medium text-neutral-700", children: "Assignments" }), _jsxs("div", { className: "grid gap-2", children: [assignments.map(a => _jsxs("div", { className: "rounded border border-neutral-200 bg-white p-3 text-sm", children: [_jsx("span", { className: "font-medium", children: a.title }), a.due_at && _jsxs("span", { className: "text-neutral-500", children: [" (due ", a.due_at.substring(0, 10), ")"] })] }, a.id)), assignments.length === 0 && _jsx("div", { className: "text-sm text-neutral-500", children: "No assignments yet." })] })] }), _jsx(LessonEditorModal, { courseId: courseId, open: showLessonModal, onClose: () => setShowLessonModal(false), onCreated: handleLessonCreated }), _jsx(LessonOutlineModal, { courseId: courseId, open: showLessonOutlineModal, onClose: () => setShowLessonOutlineModal(false), onCreated: handleLessonOutlineCreated }), showAssignment && (_jsx("div", { className: "fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-40", children: _jsxs("div", { className: "bg-white w-full max-w-2xl rounded-xl shadow p-6 space-y-5 max-h-[95vh] overflow-y-auto", children: [_jsx("h3", { className: "text-lg font-semibold", children: "New Assignment" }), _jsxs("div", { className: "grid gap-4 text-sm md:grid-cols-2", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Title" }), _jsx("input", { value: assignmentForm.title, onChange: e => setAssignmentForm(f => ({ ...f, title: e.target.value })), className: "w-full border rounded px-3 py-2" })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Type" }), _jsxs("select", { value: assignmentForm.type, onChange: e => setAssignmentForm(f => ({ ...f, type: e.target.value })), className: "w-full border rounded px-3 py-2", children: [_jsx("option", { value: "standard", children: "Standard" }), _jsx("option", { value: "quiz", children: "Quiz" }), _jsx("option", { value: "teach_ai", children: "Teach AI" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Due (optional)" }), _jsx("input", { type: "datetime-local", value: assignmentForm.due, onChange: e => setAssignmentForm(f => ({ ...f, due: e.target.value })), className: "w-full border rounded px-3 py-2" })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Max Points" }), _jsx("input", { type: "number", value: assignmentForm.maxPoints, onChange: e => setAssignmentForm(f => ({ ...f, maxPoints: parseInt(e.target.value) || 0 })), className: "w-full border rounded px-3 py-2" })] })] }), _jsxs("div", { className: "space-y-1 text-sm", children: [_jsx("label", { className: "text-xs font-medium uppercase tracking-wide text-neutral-500", children: "Description" }), _jsx("textarea", { rows: 4, value: assignmentForm.description, onChange: e => setAssignmentForm(f => ({ ...f, description: e.target.value })), className: "w-full border rounded px-3 py-2" })] }), error && _jsx("div", { className: "text-sm text-red-600", children: error }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { onClick: () => setShowAssignment(false), className: "px-4 py-2 border rounded", children: "Cancel" }), _jsx("button", { disabled: !assignmentForm.title || creatingAssignment, onClick: createAssignment, className: "px-4 py-2 rounded bg-neutral-800 text-white disabled:opacity-50", children: creatingAssignment ? 'Creating...' : 'Create' })] })] }) })), activeQuizAssignment && (_jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50", children: _jsxs("div", { className: "bg-white w-full max-w-3xl rounded-xl shadow p-6 space-y-5 max-h-[95vh] overflow-y-auto", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "text-lg font-semibold", children: "Quiz Questions" }), _jsx("button", { onClick: () => setActiveQuizAssignment(null), className: "px-3 py-1 text-sm rounded border", children: "Close" })] }), _jsxs("div", { className: "space-y-4 border rounded p-4 bg-neutral-50", children: [_jsxs("div", { className: "grid md:grid-cols-4 gap-3 text-sm", children: [_jsxs("select", { value: newQuestion.type, onChange: e => setNewQuestion(q => ({ ...q, type: e.target.value })), className: "border rounded px-2 py-1 md:col-span-1", children: [_jsx("option", { value: "mcq", children: "MCQ" }), _jsx("option", { value: "true_false", children: "True/False" }), _jsx("option", { value: "fill_blank", children: "Fill Blank" }), _jsx("option", { value: "free_response", children: "Free Response" })] }), _jsx("input", { value: newQuestion.prompt, onChange: e => setNewQuestion(q => ({ ...q, prompt: e.target.value })), placeholder: "Prompt", className: "border rounded px-2 py-1 md:col-span-3" })] }), newQuestion.type === 'mcq' && (_jsxs("div", { className: "space-y-2 text-xs", children: [newQuestion.choices.map((c, i) => (_jsxs("div", { className: "flex gap-2", children: [_jsx("input", { value: c, onChange: e => setNewQuestion(q => { const choices = [...q.choices]; choices[i] = e.target.value; return { ...q, choices }; }), placeholder: `Choice ${i + 1}`, className: "flex-1 border rounded px-2 py-1" }), _jsx("button", { onClick: () => setNewQuestion(q => { const choices = q.choices.filter((_, ci) => ci !== i); return { ...q, choices }; }), className: "text-xs px-2 border rounded", children: "X" })] }, i))), _jsx("button", { onClick: () => setNewQuestion(q => ({ ...q, choices: [...q.choices, ''] })), className: "text-xs px-2 py-1 border rounded", children: "Add Choice" })] })), newQuestion.type === 'true_false' && (_jsxs("div", { className: "text-xs flex gap-2", children: [_jsx("button", { onClick: () => setNewQuestion(q => ({ ...q, answer: 'true' })), className: `px-3 py-1 border rounded ${newQuestion.answer === 'true' ? 'bg-green-600 text-white' : ''}`, children: "True" }), _jsx("button", { onClick: () => setNewQuestion(q => ({ ...q, answer: 'false' })), className: `px-3 py-1 border rounded ${newQuestion.answer === 'false' ? 'bg-red-600 text-white' : ''}`, children: "False" })] })), newQuestion.type === 'fill_blank' && (_jsx("input", { value: newQuestion.answer, onChange: e => setNewQuestion(q => ({ ...q, answer: e.target.value })), placeholder: "Expected answer", className: "border rounded px-2 py-1 text-xs" })), newQuestion.type === 'free_response' && (_jsx("div", { className: "text-xs text-neutral-500", children: "Free response has no predefined answer." })), _jsx("div", { className: "flex justify-end", children: _jsx("button", { onClick: addQuestion, disabled: !newQuestion.prompt, className: "px-4 py-1.5 rounded bg-brand-600 text-white text-sm disabled:opacity-50", children: "Add Question" }) })] }), _jsxs("div", { className: "space-y-3", children: [(quizQuestions[activeQuizAssignment] || []).map(q => (_jsxs("div", { className: "border rounded p-3 text-sm bg-white", children: [_jsxs("div", { className: "font-medium", children: [q.position, ". ", q.prompt] }), _jsx("div", { className: "text-xs text-neutral-500", children: q.type })] }, q.id))), (quizQuestions[activeQuizAssignment] || []).length === 0 && _jsx("div", { className: "text-sm text-neutral-500", children: "No questions yet." })] })] }) })), showAIQuizForm && (_jsx("div", { className: "fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50", children: _jsxs("div", { className: "bg-white w-full max-w-lg rounded-xl shadow-lg", children: [_jsxs("div", { className: "flex items-center justify-between border-b px-6 py-4", children: [_jsx("h3", { className: "text-lg font-semibold", children: "AI Quiz Generation" }), _jsx("button", { onClick: () => setShowAIQuizForm(false), className: "p-2 rounded hover:bg-neutral-100", children: _jsx(X, { size: 18 }) })] }), _jsxs("div", { className: "px-6 py-5 space-y-4", children: [_jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Topic *" }), _jsx("input", { value: aiQuizForm.topic, onChange: e => setAiQuizForm(f => ({ ...f, topic: e.target.value })), placeholder: "e.g., Photosynthesis, World War 2", className: "w-full px-3 py-2 border rounded" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Grade Level" }), _jsxs("select", { value: aiQuizForm.gradeLevel, onChange: e => setAiQuizForm(f => ({ ...f, gradeLevel: e.target.value })), className: "w-full px-3 py-2 border rounded", children: [_jsx("option", { value: "", children: "Select grade level" }), _jsx("option", { value: "Elementary (K-5)", children: "Elementary (K-5)" }), _jsx("option", { value: "Middle School (6-8)", children: "Middle School (6-8)" }), _jsx("option", { value: "High School (9-12)", children: "High School (9-12)" }), _jsx("option", { value: "College", children: "College" }), _jsx("option", { value: "Adult Education", children: "Adult Education" })] })] })] }), _jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Difficulty" }), _jsxs("select", { value: aiQuizForm.difficulty, onChange: e => setAiQuizForm(f => ({ ...f, difficulty: e.target.value })), className: "w-full px-3 py-2 border rounded", children: [_jsx("option", { value: "beginner", children: "Beginner" }), _jsx("option", { value: "intermediate", children: "Intermediate" }), _jsx("option", { value: "advanced", children: "Advanced" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Number of Questions" }), _jsxs("select", { value: aiQuizForm.questionCount, onChange: e => setAiQuizForm(f => ({ ...f, questionCount: parseInt(e.target.value) })), className: "w-full px-3 py-2 border rounded", children: [_jsx("option", { value: "3", children: "3 questions" }), _jsx("option", { value: "5", children: "5 questions" }), _jsx("option", { value: "10", children: "10 questions" }), _jsx("option", { value: "15", children: "15 questions" }), _jsx("option", { value: "20", children: "20 questions" })] })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Question Types (optional)" }), _jsx("div", { className: "flex flex-wrap gap-2", children: [
                                                { value: 'mcq', label: 'Multiple Choice' },
                                                { value: 'true_false', label: 'True/False' },
                                                { value: 'fill_blank', label: 'Fill in Blank' },
                                                { value: 'free_response', label: 'Free Response' }
                                            ].map(type => (_jsxs("label", { className: "flex items-center gap-1 text-sm", children: [_jsx("input", { type: "checkbox", checked: aiQuizForm.questionTypes.includes(type.value), onChange: e => {
                                                            if (e.target.checked) {
                                                                setAiQuizForm(f => ({ ...f, questionTypes: [...f.questionTypes, type.value] }));
                                                            }
                                                            else {
                                                                setAiQuizForm(f => ({ ...f, questionTypes: f.questionTypes.filter(t => t !== type.value) }));
                                                            }
                                                        } }), type.label] }, type.value))) }), _jsx("p", { className: "text-xs text-neutral-500", children: "Leave unchecked to let AI choose question types" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium", children: "Additional Requirements" }), _jsx("textarea", { value: aiQuizForm.additionalPrompt, onChange: e => setAiQuizForm(f => ({ ...f, additionalPrompt: e.target.value })), placeholder: "e.g., Focus on practical applications, include diagrams, test critical thinking...", rows: 3, className: "w-full px-3 py-2 border rounded resize-none" })] }), error && _jsx("div", { className: "text-sm text-red-600", children: error })] }), _jsxs("div", { className: "flex justify-end gap-2 border-t px-6 py-4 bg-neutral-50 rounded-b-xl", children: [_jsx("button", { onClick: () => setShowAIQuizForm(false), className: "px-4 py-2 text-sm rounded border", disabled: aiQuizLoading, children: "Cancel" }), _jsx("button", { onClick: generateAIQuiz, className: "px-4 py-2 text-sm rounded bg-purple-600 text-white disabled:opacity-50", disabled: !aiQuizForm.topic.trim() || aiQuizLoading, children: aiQuizLoading ? 'Generating...' : 'Generate Quiz' })] })] }) }))] }));
}
