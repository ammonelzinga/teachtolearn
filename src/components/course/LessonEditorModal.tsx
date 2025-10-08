import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { LessonAttachment } from '../../domain/types';
import { X, Upload, Sparkles, Eye, EyeOff, Trash2 } from 'lucide-react';
import { uploadLessonAsset } from '../../lib/storage';

interface Props {
  courseId: string;
  open: boolean;
  onClose: () => void;
  onCreated: (lesson: any) => void; // use domain Lesson upstream
}

// Simple markdown preview using naive replacements (can be replaced with a real parser later)
function renderMarkdown(md: string) {
  return md
    .replace(/^### (.*$)/gim, '<h3 class="text-base font-semibold mt-4">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-lg font-semibold mt-6">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-xl font-bold mt-6">$1</h1>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/`([^`]+)`/gim, '<code class="bg-neutral-100 px-1 rounded text-xs">$1</code>')
    .replace(/\n\n/g, '<br/><br/>' );
}

export function LessonEditorModal({ courseId, open, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<LessonAttachment[]>([]);
  const [preview, setPreview] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);

  if (!open) return null;

  async function handleCreate() {
    if (!title || !date) return;
    setError(null);
    const { data, error } = await supabase.rpc('create_lesson', {
      p_course_id: courseId,
      p_title: title,
      p_lesson_date: date,
      p_content: JSON.stringify({ markdown: content, attachments })
    });
    if (error || !data) { setError(error?.message || 'Failed'); return; }
    onCreated(data);
    // reset
    setTitle(''); setDate(''); setContent(''); setAttachments([]); setPreview(false);
  }

  async function handleLocalFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { url } = await uploadLessonAsset(file, courseId);
      let type: LessonAttachment['type'] = 'file';
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type.startsWith('video/')) type = 'video';
      setAttachments(a => [...a, { type, url, name: file.name }]);
    } catch (err:any) {
      setError(err.message || 'Upload failed');
    } finally {
      e.target.value = '';
    }
  }

  async function generateWithAI() {
    // placeholder stub (will call Edge Function later)
    setAiLoading(true);
    setError(null);
    try {
      // Simulate generation delay
      await new Promise(r => setTimeout(r, 1000));
      setContent(c => c + (c ? '\n\n' : '') + '# AI Generated Section\n\nThis is a placeholder generated outline. Replace with real content.');
    } catch (e:any) {
      setError(e.message);
    } finally {
      setAiLoading(false);
    }
  }

  function removeAttachment(idx: number) {
    setAttachments(a => a.filter((_,i)=>i!==idx));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white w-full max-w-4xl rounded-xl shadow-lg flex flex-col max-h-[95vh]">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h3 className="text-lg font-semibold">New Lesson</h3>
          <button onClick={onClose} className="p-2 rounded hover:bg-neutral-100"><X size={18}/></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Title</label>
              <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Lesson title" className="w-full px-3 py-2 border rounded" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Date</label>
              <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="w-full px-3 py-2 border rounded" />
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {(() => { const Icon = preview ? EyeOff : Eye; return (
              <button onClick={()=>setPreview(p=>!p)} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-neutral-50"><Icon size={14}/> {preview? 'Edit' : 'Preview'}</button>
            ); })()}
            <label className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-neutral-50 cursor-pointer">
              <Upload size={14}/> Attach
              <input type="file" className="hidden" onChange={handleLocalFile} />
            </label>
            <button disabled={aiLoading} onClick={generateWithAI} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-brand-50 text-brand-700 disabled:opacity-50"><Sparkles size={14}/> {aiLoading? 'Generating...' : 'AI Generate'}</button>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className={!preview? 'flex flex-col' : 'hidden'}>
              <label className="text-xs font-medium uppercase tracking-wide text-neutral-500 mb-1">Markdown Content</label>
              <textarea value={content} onChange={e=>setContent(e.target.value)} rows={14} placeholder="# Intro\nWrite your lesson here..." className="w-full flex-1 font-mono text-sm px-3 py-2 border rounded resize-y min-h-[300px]" />
            </div>
            <div className={preview? 'prose prose-sm max-w-none border rounded p-4 overflow-y-auto bg-neutral-50' : 'hidden md:block prose prose-sm max-w-none border rounded p-4 overflow-y-auto bg-neutral-50'} dangerouslySetInnerHTML={{ __html: renderMarkdown(content||'_No content_') }} />
          </div>
          {attachments.length>0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Attachments</h4>
              <ul className="space-y-1 text-sm">
                {attachments.map((a,i)=>(
                  <li key={i} className="flex items-center justify-between bg-neutral-50 border rounded px-3 py-1.5">
                    <span className="truncate">{a.name || a.url}</span>
                    <button onClick={()=>removeAttachment(i)} className="p-1 hover:text-red-600"><Trash2 size={14}/></button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {error && <div className="text-sm text-red-600">{error}</div>}
        </div>
        <div className="flex justify-end gap-2 border-t px-6 py-4 bg-neutral-50 rounded-b-xl">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded border">Cancel</button>
          <button onClick={handleCreate} className="px-4 py-2 text-sm rounded bg-brand-600 text-white disabled:opacity-50" disabled={!title || !date}>Create Lesson</button>
        </div>
      </div>
    </div>
  );
}

export default LessonEditorModal;