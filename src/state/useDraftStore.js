import { create } from 'zustand';
export const useDraftQuiz = create((set) => ({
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
