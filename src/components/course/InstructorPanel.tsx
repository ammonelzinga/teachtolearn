import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Assignment, Lesson, QuizQuestion } from '../../domain/types';
import { Plus } from 'lucide-react';
import LessonEditorModal from './LessonEditorModal';

export function InstructorPanel({ courseId }: { courseId: string }) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAssignment, setShowAssignment] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({ title: '', type: 'standard', due: '', maxPoints: 100, description: '' });
  const [creatingAssignment, setCreatingAssignment] = useState(false);
  const [activeQuizAssignment, setActiveQuizAssignment] = useState<string | null>(null);
  const [newQuestion, setNewQuestion] = useState({ type: 'mcq', prompt: '', choices: [''], answer: '' });
  const [quizQuestions, setQuizQuestions] = useState<Record<string, QuizQuestion[]>>({});

  async function createAssignment() {
    if (!assignmentForm.title) return;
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
    if (error || !data) { setError(error?.message || 'Failed'); return; }
    setAssignments(a => [...a, data as Assignment]);
    setShowAssignment(false);
    setAssignmentForm({ title: '', type: 'standard', due: '', maxPoints: 100, description: '' });
    if ((data as Assignment).type === 'quiz') {
      setActiveQuizAssignment((data as Assignment).id);
    }
  }

  async function addQuestion() {
    if (!activeQuizAssignment || !newQuestion.prompt) return;
    const payload: any = {
      p_assignment_id: activeQuizAssignment,
      p_type: newQuestion.type,
      p_prompt: newQuestion.prompt,
    };
    if (newQuestion.type === 'mcq') {
      payload.p_options = { choices: newQuestion.choices };
      payload.p_answer = null;
    } else if (newQuestion.type === 'true_false') {
      payload.p_answer = { value: newQuestion.answer === 'true' };
    } else if (newQuestion.type === 'fill_blank') {
      payload.p_answer = { value: newQuestion.answer };
    } else {
      payload.p_answer = null;
    }
    const { data, error } = await supabase.rpc('add_quiz_question', payload);
    if (error || !data) { setError(error?.message || 'Failed'); return; }
    setQuizQuestions(q => ({ ...q, [activeQuizAssignment]: [ ...(q[activeQuizAssignment]||[]), data as QuizQuestion ] }));
    setNewQuestion({ type: newQuestion.type, prompt: '', choices: [''], answer: '' });
  }

  useEffect(() => {
    (async () => {
      const { data: lessonRows } = await supabase.from('lessons').select('*').eq('course_id', courseId).order('lesson_date');
      setLessons((lessonRows||[]) as Lesson[]);
      const { data: assignmentRows } = await supabase.from('assignments').select('*').eq('course_id', courseId).order('due_at');
      setAssignments((assignmentRows||[]) as Assignment[]);
    })();
  }, [courseId]);

  function handleLessonCreated(lesson: any) {
    setLessons(l => [...l, lesson as Lesson]);
    setShowLessonModal(false);
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Instructor Tools</h2>
        <div className="flex gap-2">
          <button onClick={()=>setShowLessonModal(true)} className="flex items-center gap-1 bg-brand-600 text-white px-3 py-1.5 rounded hover:bg-brand-500 text-sm"><Plus size={16}/> Lesson</button>
          <button onClick={()=>setShowAssignment(true)} className="flex items-center gap-1 bg-neutral-800 text-white px-3 py-1.5 rounded hover:bg-neutral-700 text-sm"><Plus size={16}/> Assignment</button>
        </div>
      </div>

      <section className="space-y-3">
        <h3 className="font-medium text-neutral-700">Lessons</h3>
        <div className="grid gap-2">
          {lessons.map(l => <div key={l.id} className="rounded border border-neutral-200 bg-white p-3 text-sm"><span className="font-medium">{l.title}</span> <span className="text-neutral-500">({l.lesson_date})</span></div>)}
          {lessons.length === 0 && <div className="text-sm text-neutral-500">No lessons yet.</div>}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-medium text-neutral-700">Assignments</h3>
        <div className="grid gap-2">
          {assignments.map(a => <div key={a.id} className="rounded border border-neutral-200 bg-white p-3 text-sm"><span className="font-medium">{a.title}</span>{a.due_at && <span className="text-neutral-500"> (due {a.due_at.substring(0,10)})</span>}</div>)}
          {assignments.length === 0 && <div className="text-sm text-neutral-500">No assignments yet.</div>}
        </div>
      </section>

      <LessonEditorModal courseId={courseId} open={showLessonModal} onClose={()=>setShowLessonModal(false)} onCreated={handleLessonCreated} />
      {showAssignment && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-40">
          <div className="bg-white w-full max-w-2xl rounded-xl shadow p-6 space-y-5 max-h-[95vh] overflow-y-auto">
            <h3 className="text-lg font-semibold">New Assignment</h3>
            <div className="grid gap-4 text-sm md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Title</label>
                <input value={assignmentForm.title} onChange={e=>setAssignmentForm(f=>({...f,title:e.target.value}))} className="w-full border rounded px-3 py-2" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Type</label>
                <select value={assignmentForm.type} onChange={e=>setAssignmentForm(f=>({...f,type:e.target.value}))} className="w-full border rounded px-3 py-2">
                  <option value="standard">Standard</option>
                  <option value="quiz">Quiz</option>
                  <option value="teach_ai">Teach AI</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Due (optional)</label>
                <input type="datetime-local" value={assignmentForm.due} onChange={e=>setAssignmentForm(f=>({...f,due:e.target.value}))} className="w-full border rounded px-3 py-2" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Max Points</label>
                <input type="number" value={assignmentForm.maxPoints} onChange={e=>setAssignmentForm(f=>({...f,maxPoints:parseInt(e.target.value)||0}))} className="w-full border rounded px-3 py-2" />
              </div>
            </div>
            <div className="space-y-1 text-sm">
              <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Description</label>
              <textarea rows={4} value={assignmentForm.description} onChange={e=>setAssignmentForm(f=>({...f,description:e.target.value}))} className="w-full border rounded px-3 py-2" />
            </div>
            {error && <div className="text-sm text-red-600">{error}</div>}
            <div className="flex justify-end gap-2">
              <button onClick={()=>setShowAssignment(false)} className="px-4 py-2 border rounded">Cancel</button>
              <button disabled={!assignmentForm.title || creatingAssignment} onClick={createAssignment} className="px-4 py-2 rounded bg-neutral-800 text-white disabled:opacity-50">{creatingAssignment? 'Creating...' : 'Create'}</button>
            </div>
          </div>
        </div>
      )}
      {activeQuizAssignment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-3xl rounded-xl shadow p-6 space-y-5 max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Quiz Questions</h3>
              <button onClick={()=>setActiveQuizAssignment(null)} className="px-3 py-1 text-sm rounded border">Close</button>
            </div>
            <div className="space-y-4 border rounded p-4 bg-neutral-50">
              <div className="grid md:grid-cols-4 gap-3 text-sm">
                <select value={newQuestion.type} onChange={e=>setNewQuestion(q=>({...q,type:e.target.value}))} className="border rounded px-2 py-1 md:col-span-1">
                  <option value="mcq">MCQ</option>
                  <option value="true_false">True/False</option>
                  <option value="fill_blank">Fill Blank</option>
                  <option value="free_response">Free Response</option>
                </select>
                <input value={newQuestion.prompt} onChange={e=>setNewQuestion(q=>({...q,prompt:e.target.value}))} placeholder="Prompt" className="border rounded px-2 py-1 md:col-span-3" />
              </div>
              {newQuestion.type==='mcq' && (
                <div className="space-y-2 text-xs">
                  {newQuestion.choices.map((c,i)=>(
                    <div key={i} className="flex gap-2">
                      <input value={c} onChange={e=>setNewQuestion(q=>{ const choices=[...q.choices]; choices[i]=e.target.value; return {...q,choices}; })} placeholder={`Choice ${i+1}`} className="flex-1 border rounded px-2 py-1" />
                      <button onClick={()=>setNewQuestion(q=>{ const choices=q.choices.filter((_,ci)=>ci!==i); return {...q,choices};})} className="text-xs px-2 border rounded">X</button>
                    </div>
                  ))}
                  <button onClick={()=>setNewQuestion(q=>({...q,choices:[...q.choices,'']}))} className="text-xs px-2 py-1 border rounded">Add Choice</button>
                </div>
              )}
              {newQuestion.type==='true_false' && (
                <div className="text-xs flex gap-2">
                  <button onClick={()=>setNewQuestion(q=>({...q,answer:'true'}))} className={`px-3 py-1 border rounded ${newQuestion.answer==='true'?'bg-green-600 text-white':''}`}>True</button>
                  <button onClick={()=>setNewQuestion(q=>({...q,answer:'false'}))} className={`px-3 py-1 border rounded ${newQuestion.answer==='false'?'bg-red-600 text-white':''}`}>False</button>
                </div>
              )}
              {newQuestion.type==='fill_blank' && (
                <input value={newQuestion.answer} onChange={e=>setNewQuestion(q=>({...q,answer:e.target.value}))} placeholder="Expected answer" className="border rounded px-2 py-1 text-xs" />
              )}
              {newQuestion.type==='free_response' && (
                <div className="text-xs text-neutral-500">Free response has no predefined answer.</div>
              )}
              <div className="flex justify-end">
                <button onClick={addQuestion} disabled={!newQuestion.prompt} className="px-4 py-1.5 rounded bg-brand-600 text-white text-sm disabled:opacity-50">Add Question</button>
              </div>
            </div>
            <div className="space-y-3">
              {(quizQuestions[activeQuizAssignment]||[]).map(q=> (
                <div key={q.id} className="border rounded p-3 text-sm bg-white">
                  <div className="font-medium">{q.position}. {q.prompt}</div>
                  <div className="text-xs text-neutral-500">{q.type}</div>
                </div>
              ))}
              {(quizQuestions[activeQuizAssignment]||[]).length===0 && <div className="text-sm text-neutral-500">No questions yet.</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Placeholder for future: quiz creation with multiple question types & AI generation.
export interface DraftQuestion extends Partial<QuizQuestion> {
  tempId?: string;
}
