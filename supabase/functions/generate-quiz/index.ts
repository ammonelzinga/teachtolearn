// Edge Function: generate-quiz
// Description: Placeholder quiz question generation.
// Deploy: supabase functions deploy generate-quiz

interface GenerateQuizRequest {
  topic: string;
  count?: number;
  types?: string[]; // e.g. ['mcq','true_false']
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  gradeLevel?: string;
  additionalPrompt?: string;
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
  
  const { topic, count = 5, types = defaultTypes, difficulty = 'intermediate', gradeLevel, additionalPrompt } = body;
  if (!topic) {
    return new Response(JSON.stringify({ error: 'topic required' }), { 
      status: 400,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    });
  }

  // Get OpenAI API key from environment
  const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
  if (!openaiApiKey) {
    return new Response(JSON.stringify({ error: 'OpenAI API key not configured' }), { 
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    });
  }

  // Map question types to descriptions
  const typeDescriptions = {
    'mcq': 'Multiple Choice Questions (with 4 options, indicate correct answer)',
    'true_false': 'True/False Questions (indicate correct answer)',
    'fill_blank': 'Fill-in-the-Blank Questions (provide the answer)',
    'free_response': 'Short Answer/Essay Questions (no specific answer required)'
  };

  const requestedTypes = types.map(t => typeDescriptions[t] || t).join(', ');

  // Construct the prompt for quiz generation
  const systemPrompt = `You are an expert educator creating assessment questions. Generate high-quality, pedagogically sound quiz questions that accurately test knowledge and understanding. Ensure questions are clear, unambiguous, and appropriate for the specified difficulty level.`;
  
  const userPrompt = `Create ${count} quiz questions about: "${topic}"

Difficulty Level: ${difficulty}
${gradeLevel ? `Grade Level: ${gradeLevel}` : ''}
Question Types: ${requestedTypes}
${additionalPrompt ? `Additional Requirements: ${additionalPrompt}` : ''}

Please return the response as a JSON object with this exact structure:
{
  "questions": [
    {
      "type": "mcq",
      "prompt": "What is the main function of chloroplasts?",
      "options": ["Energy storage", "Photosynthesis", "Protein synthesis", "Waste removal"],
      "answer": "Photosynthesis"
    },
    {
      "type": "true_false", 
      "prompt": "Photosynthesis occurs only during daylight hours.",
      "answer": true
    },
    {
      "type": "fill_blank",
      "prompt": "The process by which plants make their own food is called ________.",
      "answer": "photosynthesis"
    },
    {
      "type": "free_response",
      "prompt": "Explain the importance of photosynthesis in the ecosystem."
    }
  ]
}

Requirements:
- Create exactly ${count} questions
- Distribute question types as requested: ${requestedTypes}
- Make questions challenging but fair for ${difficulty} level
- For MCQ: provide 4 plausible options with one clearly correct answer
- For True/False: create statements that test real understanding, not trick questions
- For Fill-in-blank: use clear context clues and expect specific terminology
- For Free response: ask for explanations, analysis, or applications
- Ensure all questions directly relate to "${topic}"
- Use age-appropriate language and concepts${gradeLevel ? ` for ${gradeLevel}` : ''}

Return only the JSON object, no additional text.`;

  try {
    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 1500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const generatedContent = data.choices[0]?.message?.content;

    if (!generatedContent) {
      throw new Error('No content generated from OpenAI');
    }

    // Parse the JSON response from OpenAI
    let parsedQuestions;
    try {
      parsedQuestions = JSON.parse(generatedContent);
    } catch (parseError) {
      throw new Error(`Failed to parse OpenAI response as JSON: ${parseError.message}`);
    }

    const questions = parsedQuestions.questions || [];

    return new Response(
      JSON.stringify({ 
        topic, 
        difficulty, 
        gradeLevel: gradeLevel || 'General',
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

  } catch (error) {
    console.error('Error generating quiz:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to generate quiz questions',
        details: error.message 
      }), 
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        }
      }
    );
  }
});
