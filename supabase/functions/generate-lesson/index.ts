// Edge Function: generate-lesson
// Description: Placeholder AI lesson generation. Replace OpenAI call with real integration.
// Deploy with: supabase functions deploy generate-lesson
// Invoke (local dev): supabase functions serve generate-lesson

import type { ServeHandler } from "https://deno.land/std@0.192.0/http/server.ts";

interface GenerateLessonRequest {
  topic: string;
  gradeLevel?: string;
  additionalPrompt?: string;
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

  const { topic, gradeLevel, additionalPrompt, outlineOnly } = body;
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

  // Construct the prompt for lesson generation (student-focused learning content)
  const systemPrompt = `You are an expert educational content creator specializing in creating engaging, interactive learning materials for students. Create content that directly teaches students the material in an accessible, engaging way with clear explanations, examples, and interactive elements.`;
  
  const userPrompt = `Create engaging learning content to teach students about: "${topic}"

${gradeLevel ? `Grade Level: ${gradeLevel}` : ''}
${additionalPrompt ? `Additional Requirements: ${additionalPrompt}` : ''}

Create comprehensive student-facing learning content in markdown format that includes:

# ${topic}

## **What You'll Learn**
- 3-5 clear learning goals written for students ("By the end of this lesson, you will be able to...")

## **Let's Get Started!**
- An engaging hook or interesting fact to capture student interest
- Connection to what they already know

## **Key Concepts**
- Core concepts explained in student-friendly language
- Use analogies, real-world examples, and relatable comparisons
- Break complex ideas into digestible chunks
- Include "Think About This:" callout boxes with thought-provoking questions

## **Examples & Practice**
- Step-by-step examples with clear explanations
- "Try This:" interactive activities students can do
- Multiple examples showing different scenarios or applications

## **Real-World Connections**
- How this topic relates to students' daily lives
- Career connections and practical applications
- Current events or popular culture references where appropriate

## **Check Your Understanding**
- Self-assessment questions throughout
- "Quick Check" boxes with immediate feedback
- Reflection prompts

## **Key Takeaways**
- Summary of the most important points
- Visual or memorable way to remember key concepts

## **What's Next?**
- Preview of how this connects to future learning
- Suggested further exploration or practice

Make this content:
- Direct and conversational (speak TO the student, not ABOUT them)
- Age-appropriate for ${gradeLevel || 'the intended grade level'}
- Interactive with embedded questions and activities
- Visually organized with clear headings and callout boxes
- Engaging with real-world examples and analogies
- Scaffolded from simple to complex concepts

Write as if you're an enthusiastic teacher speaking directly to students, making the content come alive!`;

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
        max_tokens: 2000,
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

    // Parse the outline from the generated content (simple extraction)
    const outlineRegex = /(?:^|\n)(?:\d+\.\s*\*\*|##\s*)([^\n]*?)(?:\*\*|$)/gm;
    const outline = [];
    let match;
    while ((match = outlineRegex.exec(generatedContent)) !== null) {
      outline.push(match[1].trim());
    }

    return new Response(
      JSON.stringify({
        topic,
        gradeLevel: gradeLevel || 'General',
        outline: outline.length > 0 ? outline : ['Introduction', 'Main Content', 'Practice', 'Assessment'],
        mode: outlineOnly ? 'outline' : 'full',
        markdown: outlineOnly ? undefined : generatedContent,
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
    console.error('Error generating lesson:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to generate lesson content',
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
};

Deno.serve(handler);
