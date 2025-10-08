// Edge Function: generate-lesson
// Description: Placeholder AI lesson generation. Replace OpenAI call with real integration.
// Deploy with: supabase functions deploy generate-lesson
// Invoke (local dev): supabase functions serve generate-lesson

import type { ServeHandler } from "https://deno.land/std@0.192.0/http/server.ts";

interface GenerateLessonRequest {
  topic: string;
  gradeLevel?: string;
  outlineOnly?: boolean;
}

const handler: ServeHandler = async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { 
      status: 405,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    });
  }

  let body: GenerateLessonRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { 
      status: 400,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    });
  }

  const { topic, gradeLevel, outlineOnly } = body;
  if (!topic) {
    return new Response(JSON.stringify({ error: 'topic required' }), { 
      status: 400,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    });
  }

  // Placeholder AI logic - substitute with real OpenAI call.
  const outline = [
    'Introduction',
    'Core Concepts',
    'Guided Practice',
    'Independent Practice',
    'Assessment & Reflection'
  ];

  const markdown = `# Lesson: ${topic}\n\n**Grade Level:** ${gradeLevel || 'General'}\n\n## Objectives\n- Understand key ideas about ${topic}.\n\n## Outline\n${outline.map((s,i)=>`${i+1}. ${s}`).join('\n')}\n\n## Content\nWrite detailed instructional material here...\n`;

  return new Response(
    JSON.stringify({
      topic,
      outline,
      mode: outlineOnly ? 'outline' : 'full',
      markdown: outlineOnly ? undefined : markdown,
      generated_at: new Date().toISOString()
    }),
    { 
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      } 
    }
  );
};

Deno.serve(handler);
