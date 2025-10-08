// Edge Function: generate-quiz
// Description: Placeholder quiz question generation.
// Deploy: supabase functions deploy generate-quiz

interface GenerateQuizRequest {
  topic: string;
  count?: number;
  types?: string[]; // e.g. ['mcq','true_false']
  difficulty?: 'easy' | 'medium' | 'hard';
}

const defaultTypes = ['mcq','true_false','fill_blank'];

Deno.serve(async (req: Request) => {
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
  
  let body: GenerateQuizRequest;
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
  
  const { topic, count = 5, types = defaultTypes, difficulty = 'medium' } = body;
  if (!topic) {
    return new Response(JSON.stringify({ error: 'topic required' }), { 
      status: 400,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    });
  }

  // Placeholder deterministic pseudo-generation
  const questions = Array.from({ length: count }).map((_, i) => {
    const t = types[i % types.length];
    if (t === 'mcq') {
      return {
        type: 'mcq',
        prompt: `(${difficulty}) Which statement about ${topic} is correct? (#${i+1})`,
        options: [
          `${topic} fact A`,
          `${topic} fact B`,
          `${topic} fact C`,
          `${topic} fact D`
        ],
        answer: `${topic} fact A`
      };
    } else if (t === 'true_false') {
      return {
        type: 'true_false',
        prompt: `(${difficulty}) ${topic} is related to concept ${i+1}?`,
        answer: true
      };
    } else if (t === 'fill_blank') {
      return {
        type: 'fill_blank',
        prompt: `(${difficulty}) ${topic} ________ blank ${i+1}`,
        answer: `concept ${i+1}`
      };
    }
    return { type: 'free_response', prompt: `Explain ${topic} aspect #${i+1}`, answer: null };
  });

  return new Response(
    JSON.stringify({ 
      topic, 
      difficulty, 
      count: questions.length, 
      questions, 
      generated_at: new Date().toISOString() 
    }), 
    { 
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      } 
    }
  );
});
