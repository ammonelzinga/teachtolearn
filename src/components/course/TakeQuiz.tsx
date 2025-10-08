import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { QuizQuestion } from '../../domain/types';

interface Props {
  assignmentId: string;
  onSubmitted?: () => void;
}

export function TakeQuiz({ assignmentId, onSubmitted }: Props) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(()=>{
    (async()=>{
      setLoading(true);
      setError(null);
      // ensure submission exists
      await supabase.rpc('create_or_get_submission', { p_assignment_id: assignmentId });
      const { data: qs, error } = await supabase.from('quiz_questions').select('*').eq('assignment_id', assignmentId).order('position');
      if (error) setError(error.message); else setQuestions(qs as QuizQuestion[]);
      setLoading(false);
    })();
  },[assignmentId]);

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.rpc('submit_quiz_answers', { p_assignment_id: assignmentId, p_answers: answers });
    setSubmitting(false);
    if (error) { setError(error.message); return; }
    setSubmitted(true);
    onSubmitted?.();
  }

  if (loading) return <div className="text-sm text-neutral-500">Loading quiz...</div>;
  if (submitted) return <div className="p-4 border rounded bg-green-50 text-green-700 text-sm">Submitted! Await grading.</div>;

  return (
    <div className="space-y-6">
      {questions.map(q => (
        <div key={q.id} className="border rounded p-4 bg-white space-y-2">
          <div className="font-medium text-sm">{q.position}. {q.prompt}</div>
          {q.type === 'mcq' && (
            <div className="space-y-1 text-sm">
              {(q.options?.choices||[]).map((c,i)=>(
                <label key={i} className="flex items-center gap-2">
                  <input type="radio" name={q.id} value={c} checked={answers[q.id]===c} onChange={()=>setAnswers(a=>({...a,[q.id]:c}))} />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          )}
          {q.type === 'true_false' && (
            <div className="flex gap-4 text-sm">
              {['true','false'].map(v => <label key={v} className="flex items-center gap-1"><input type="radio" name={q.id} value={v} checked={answers[q.id]===v} onChange={()=>setAnswers(a=>({...a,[q.id]:v}))}/> {v}</label>)}
            </div>
          )}
            {q.type === 'fill_blank' && (
              <input className="border rounded px-2 py-1 text-sm" value={answers[q.id]||''} onChange={e=>setAnswers(a=>({...a,[q.id]:e.target.value}))} />
            )}
          {q.type === 'free_response' && (
            <textarea className="border rounded px-2 py-1 text-sm w-full" rows={4} value={answers[q.id]||''} onChange={e=>setAnswers(a=>({...a,[q.id]:e.target.value}))} />
          )}
        </div>
      ))}
      {error && <div className="text-sm text-red-600">{error}</div>}
      <div className="flex justify-end">
        <button disabled={submitting} onClick={handleSubmit} className="px-4 py-2 rounded bg-brand-600 text-white text-sm disabled:opacity-50">{submitting? 'Submitting...' : 'Submit Quiz'}</button>
      </div>
    </div>
  );
}

export default TakeQuiz;