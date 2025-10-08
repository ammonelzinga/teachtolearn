import { create } from 'zustand';
import { DraftQuestion } from '../components/course/InstructorPanel';

interface DraftQuizState {
  topic: string;
  title: string;
  questions: DraftQuestion[];
  setTopic: (t: string) => void;
  setTitle: (t: string) => void;
  addQuestion: (q: DraftQuestion) => void;
  updateQuestion: (tempId: string, q: Partial<DraftQuestion>) => void;
  removeQuestion: (tempId: string) => void;
  reset: () => void;
}

export const useDraftQuiz = create<DraftQuizState>((set) => ({
  topic: '',
  title: '',
  questions: [],
  setTopic: topic => set({ topic }),
  setTitle: title => set({ title }),
  addQuestion: q => set(s => ({ questions: [...s.questions, { ...q, tempId: q.tempId || crypto.randomUUID() }] })),
  updateQuestion: (tempId, q) => set(s => ({ questions: s.questions.map(x => x.tempId === tempId ? { ...x, ...q } : x) })),
  removeQuestion: tempId => set(s => ({ questions: s.questions.filter(x => x.tempId !== tempId) })),
  reset: () => set({ topic: '', title: '', questions: [] })
}));
