import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { LessonOutline } from '../../domain/types';
import { X, Sparkles, Eye, EyeOff, BookOpen } from 'lucide-react';

interface Props {
  courseId: string;
  open: boolean;
  onClose: () => void;
  onCreated: (outline: LessonOutline) => void;
}

export function LessonOutlineModal({ courseId, open, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [duration, setDuration] = useState('');
  const [additionalPrompt, setAdditionalPrompt] = useState('');
  const [outlineContent, setOutlineContent] = useState<any>({});
  const [preview, setPreview] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);

  // AI Generation form state
  const [showAIForm, setShowAIForm] = useState(false);

  if (!open) return null;

  async function handleCreate() {
    if (!title || !topic) return;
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
    } catch (err: any) {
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
      
    } catch (e: any) {
      console.error('AI generation error:', e);
      setError(e.message || 'AI generation failed');
    } finally {
      setAiLoading(false);
    }
  }

  // Simple markdown-like rendering for preview
  function renderOutlineSection(content: string) {
    return content
      .replace(/^### (.*$)/gim, '<h3 class="text-base font-semibold mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-lg font-semibold mt-6 mb-3">$1</h2>')
      .replace(/^\*\*(.*?)\*\*/gim, '<strong class="font-semibold">$1</strong>')
      .replace(/^- (.*$)/gim, '<li class="ml-4">• $1</li>')
      .replace(/\n\n/g, '<br/><br/>');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white w-full max-w-5xl rounded-xl shadow-lg flex flex-col max-h-[95vh]">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-2">
            <BookOpen size={20} className="text-purple-600"/>
            <h3 className="text-lg font-semibold">New Lesson Outline</h3>
            <span className="text-xs px-2 py-1 rounded bg-purple-100 text-purple-700">Instructor Only</span>
          </div>
          <button onClick={onClose} className="p-2 rounded hover:bg-neutral-100"><X size={18}/></button>
        </div>
        
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Title</label>
              <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Outline title" className="w-full px-3 py-2 border rounded" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Topic</label>
              <input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Lesson topic" className="w-full px-3 py-2 border rounded" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">Grade Level</label>
              <select value={gradeLevel} onChange={e=>setGradeLevel(e.target.value)} className="w-full px-3 py-2 border rounded">
                <option value="">Select grade level</option>
                <option value="Elementary (K-5)">Elementary (K-5)</option>
                <option value="Middle School (6-8)">Middle School (6-8)</option>
                <option value="High School (9-12)">High School (9-12)</option>
                <option value="College">College</option>
                <option value="Adult Education">Adult Education</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(() => { const Icon = preview ? EyeOff : Eye; return (
              <button onClick={()=>setPreview(p=>!p)} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-neutral-50"><Icon size={14}/> {preview? 'Edit' : 'Preview'}</button>
            ); })()}
            <button disabled={aiLoading || !topic} onClick={() => setShowAIForm(true)} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border bg-purple-50 text-purple-700 disabled:opacity-50"><Sparkles size={14}/> {aiLoading? 'Generating...' : 'AI Generate'}</button>
          </div>

          {!preview && Object.keys(outlineContent).length === 0 && (
            <div className="text-center py-12 text-neutral-500">
              <BookOpen size={48} className="mx-auto mb-4 text-neutral-300"/>
              <p className="text-lg font-medium mb-2">No outline content yet</p>
              <p className="text-sm">Use AI Generate to create a comprehensive lesson outline, or manually add content.</p>
            </div>
          )}

          {preview && outlineContent && (
            <div className="space-y-6">
              {outlineContent.overview && (
                <div className="border rounded-lg p-4 bg-blue-50">
                  <h3 className="font-semibold text-blue-800 mb-2">Lesson Overview</h3>
                  <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderOutlineSection(outlineContent.overview) }} />
                </div>
              )}
              
              {outlineContent.materials && (
                <div className="border rounded-lg p-4 bg-green-50">
                  <h3 className="font-semibold text-green-800 mb-2">Materials & Preparation</h3>
                  <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderOutlineSection(outlineContent.materials) }} />
                </div>
              )}
              
              {outlineContent.structure && (
                <div className="border rounded-lg p-4 bg-orange-50">
                  <h3 className="font-semibold text-orange-800 mb-2">Lesson Structure</h3>
                  <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderOutlineSection(outlineContent.structure) }} />
                </div>
              )}
              
              {outlineContent.differentiation && (
                <div className="border rounded-lg p-4 bg-purple-50">
                  <h3 className="font-semibold text-purple-800 mb-2">Differentiation Strategies</h3>
                  <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderOutlineSection(outlineContent.differentiation) }} />
                </div>
              )}
              
              {outlineContent.assessment && (
                <div className="border rounded-lg p-4 bg-red-50">
                  <h3 className="font-semibold text-red-800 mb-2">Assessment</h3>
                  <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderOutlineSection(outlineContent.assessment) }} />
                </div>
              )}
              
              {outlineContent.teacherNotes && (
                <div className="border rounded-lg p-4 bg-yellow-50">
                  <h3 className="font-semibold text-yellow-800 mb-2">Teacher Notes & Tips</h3>
                  <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderOutlineSection(outlineContent.teacherNotes) }} />
                </div>
              )}
            </div>
          )}

          {error && <div className="text-sm text-red-600">{error}</div>}
        </div>
        
        <div className="flex justify-end gap-2 border-t px-6 py-4 bg-neutral-50 rounded-b-xl">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded border">Cancel</button>
          <button onClick={handleCreate} className="px-4 py-2 text-sm rounded bg-purple-600 text-white disabled:opacity-50" disabled={!title || !topic}>Create Outline</button>
        </div>
      </div>
      
      {/* AI Generation Form Modal */}
      {showAIForm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white w-full max-w-md rounded-xl shadow-lg">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h3 className="text-lg font-semibold">AI Lesson Outline Generation</h3>
              <button onClick={() => setShowAIForm(false)} className="p-2 rounded hover:bg-neutral-100"><X size={18}/></button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Topic *</label>
                <input 
                  value={topic} 
                  onChange={e => setTopic(e.target.value)} 
                  placeholder="e.g., Photosynthesis, World War 2, Algebra"
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Grade Level</label>
                <select 
                  value={gradeLevel} 
                  onChange={e => setGradeLevel(e.target.value)}
                  className="w-full px-3 py-2 border rounded"
                >
                  <option value="">Select grade level (optional)</option>
                  <option value="Elementary (K-5)">Elementary (K-5)</option>
                  <option value="Middle School (6-8)">Middle School (6-8)</option>
                  <option value="High School (9-12)">High School (9-12)</option>
                  <option value="College">College</option>
                  <option value="Adult Education">Adult Education</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Lesson Duration</label>
                <select 
                  value={duration} 
                  onChange={e => setDuration(e.target.value)}
                  className="w-full px-3 py-2 border rounded"
                >
                  <option value="">Select duration (optional)</option>
                  <option value="30 minutes">30 minutes</option>
                  <option value="45 minutes">45 minutes</option>
                  <option value="50 minutes">50 minutes</option>
                  <option value="1 hour">1 hour</option>
                  <option value="90 minutes">90 minutes</option>
                  <option value="2 hours">2 hours</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Additional Requirements</label>
                <textarea 
                  value={additionalPrompt} 
                  onChange={e => setAdditionalPrompt(e.target.value)}
                  placeholder="e.g., Include hands-on activities, focus on visual learners, align with state standards..."
                  rows={3}
                  className="w-full px-3 py-2 border rounded resize-none"
                />
              </div>
              {error && <div className="text-sm text-red-600">{error}</div>}
            </div>
            <div className="flex justify-end gap-2 border-t px-6 py-4 bg-neutral-50 rounded-b-xl">
              <button 
                onClick={() => setShowAIForm(false)} 
                className="px-4 py-2 text-sm rounded border"
                disabled={aiLoading}
              >
                Cancel
              </button>
              <button 
                onClick={generateWithAI} 
                className="px-4 py-2 text-sm rounded bg-purple-600 text-white disabled:opacity-50" 
                disabled={!topic.trim() || aiLoading}
              >
                {aiLoading ? 'Generating...' : 'Generate Outline'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LessonOutlineModal;