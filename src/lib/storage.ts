import { supabase } from './supabaseClient';

// EXPECTED buckets (create in Supabase dashboard or via SQL):
//  - lesson-assets (public)
//  - submissions (private)

export async function ensureBucketsNote(): Promise<void> {
  // Placeholder: bucket creation should be handled manually or via migration.
}

export async function uploadLessonAsset(file: File, courseId: string): Promise<{ url: string; path: string; }> {
  const ext = file.name.split('.').pop();
  const path = `${courseId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from('lesson-assets').upload(path, file, { upsert: false });
  if (error) throw error;
  const { data: pub } = supabase.storage.from('lesson-assets').getPublicUrl(path);
  return { url: pub.publicUrl, path };
}

export async function uploadSubmissionFile(file: File, assignmentId: string, userId: string): Promise<{ path: string; }> {
  const ext = file.name.split('.').pop();
  const path = `${assignmentId}/${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from('submissions').upload(path, file, { upsert: false });
  if (error) throw error;
  return { path };
}

export function getSubmissionSignedUrl(path: string, expiresInSeconds = 3600) {
  return supabase.storage.from('submissions').createSignedUrl(path, expiresInSeconds);
}
