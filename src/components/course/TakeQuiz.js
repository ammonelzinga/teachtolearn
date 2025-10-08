import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
export function TakeQuiz({ assignmentId, onSubmitted }) {
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [submitted, setSubmitted] = useState(false);
    useEffect(() => {
        (async () => {
            setLoading(true);
            setError(null);
            // ensure submission exists
            await supabase.rpc('create_or_get_submission', { p_assignment_id: assignmentId });
            const { data: qs, error } = await supabase.from('quiz_questions').select('*').eq('assignment_id', assignmentId).order('position');
            if (error)
                setError(error.message);
            else
                setQuestions(qs);
            setLoading(false);
        })();
    }, [assignmentId]);
    async function handleSubmit() {
        setSubmitting(true);
        setError(null);
        const { error } = await supabase.rpc('submit_quiz_answers', { p_assignment_id: assignmentId, p_answers: answers });
        setSubmitting(false);
        if (error) {
            setError(error.message);
            return;
        }
        setSubmitted(true);
        onSubmitted?.();
    }
    if (loading)
        return _jsx("div", { className: "text-sm text-neutral-500", children: "Loading quiz..." });
    if (submitted)
        return _jsx("div", { className: "p-4 border rounded bg-green-50 text-green-700 text-sm", children: "Submitted! Await grading." });
    return (_jsxs("div", { className: "space-y-6", children: [questions.map(q => (_jsxs("div", { className: "border rounded p-4 bg-white space-y-2", children: [_jsxs("div", { className: "font-medium text-sm", children: [q.position, ". ", q.prompt] }), q.type === 'mcq' && (_jsx("div", { className: "space-y-1 text-sm", children: (q.options?.choices || []).map((c, i) => (_jsxs("label", { className: "flex items-center gap-2", children: [_jsx("input", { type: "radio", name: q.id, value: c, checked: answers[q.id] === c, onChange: () => setAnswers(a => ({ ...a, [q.id]: c })) }), _jsx("span", { children: c })] }, i))) })), q.type === 'true_false' && (_jsx("div", { className: "flex gap-4 text-sm", children: ['true', 'false'].map(v => _jsxs("label", { className: "flex items-center gap-1", children: [_jsx("input", { type: "radio", name: q.id, value: v, checked: answers[q.id] === v, onChange: () => setAnswers(a => ({ ...a, [q.id]: v })) }), " ", v] }, v)) })), q.type === 'fill_blank' && (_jsx("input", { className: "border rounded px-2 py-1 text-sm", value: answers[q.id] || '', onChange: e => setAnswers(a => ({ ...a, [q.id]: e.target.value })) })), q.type === 'free_response' && (_jsx("textarea", { className: "border rounded px-2 py-1 text-sm w-full", rows: 4, value: answers[q.id] || '', onChange: e => setAnswers(a => ({ ...a, [q.id]: e.target.value })) }))] }, q.id))), error && _jsx("div", { className: "text-sm text-red-600", children: error }), _jsx("div", { className: "flex justify-end", children: _jsx("button", { disabled: submitting, onClick: handleSubmit, className: "px-4 py-2 rounded bg-brand-600 text-white text-sm disabled:opacity-50", children: submitting ? 'Submitting...' : 'Submit Quiz' }) })] }));
}
export default TakeQuiz;
