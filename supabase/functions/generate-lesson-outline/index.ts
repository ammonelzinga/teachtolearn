// Edge Function: generate-lesson-outline
// Description: Generate comprehensive lesson outlines for instructors
// Deploy: supabase functions deploy generate-lesson-outline

import type { ServeHandler } from "https://deno.land/std@0.192.0/http/server.ts";

interface GenerateLessonOutlineRequest {
  topic: string;
  gradeLevel?: string;
  additionalPrompt?: string;
  duration?: string; // e.g., "50 minutes", "1 hour"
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

  let body: GenerateLessonOutlineRequest;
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

  const { topic, gradeLevel, additionalPrompt, duration } = body;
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

  // Construct the prompt for lesson outline generation (instructor-focused)
  const systemPrompt = `You are an expert curriculum designer and master teacher trainer. Create comprehensive, detailed lesson outlines that help instructors deliver effective, engaging lessons. Focus on pedagogical strategies, timing, differentiation, and practical implementation tips.`;
  
  const userPrompt = `Create a detailed instructor lesson outline for teaching: "${topic}"

${gradeLevel ? `Grade Level: ${gradeLevel}` : ''}
${duration ? `Lesson Duration: ${duration}` : 'Lesson Duration: 50 minutes (adjust as needed)'}
${additionalPrompt ? `Additional Requirements: ${additionalPrompt}` : ''}

Please provide a comprehensive instructor-focused lesson outline in markdown format that includes:

## **LESSON OVERVIEW**
- **Learning Objectives** (3-5 clear, measurable SMART goals)
- **Standards Alignment** (if applicable)
- **Key Vocabulary Terms**
- **Prerequisites/Prior Knowledge**

## **MATERIALS & PREPARATION**
- Required materials and resources
- Technology needs
- Advance preparation tasks
- Handouts or worksheets needed

## **LESSON STRUCTURE** (with specific timing)
### Opening/Hook (5-8 minutes)
- Engaging starter activity
- Connection to prior learning
- Preview of lesson objectives

### Direct Instruction (15-20 minutes)
- Key concepts to teach
- Teaching strategies and methods
- Examples and demonstrations
- Checks for understanding

### Guided Practice (10-15 minutes)
- Structured practice activities
- Scaffolding strategies
- How to support struggling learners

### Independent Practice (10-12 minutes)
- Individual or small group work
- Practice opportunities
- Extension activities for advanced learners

### Closure (3-5 minutes)
- Summary and reflection
- Exit ticket or quick assessment

## **DIFFERENTIATION STRATEGIES**
- For English Language Learners
- For students with special needs
- For advanced/gifted learners
- Multiple learning modalities addressed

## **ASSESSMENT**
- Formative assessment checkpoints
- Summative assessment options
- Rubrics or success criteria
- How to gauge student understanding

## **EXTENSION & ENRICHMENT**
- Follow-up activities
- Homework suggestions
- Cross-curricular connections
- Real-world applications

## **TEACHER NOTES & TIPS**
- Common student misconceptions
- Troubleshooting tips
- Time management suggestions
- Classroom management considerations

Make this a practical, actionable guide that a teacher can follow step-by-step to deliver an effective lesson on ${topic}.`;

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
        max_tokens: 2500,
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

    // Extract key sections for structured response
    const sections = {
      overview: '',
      materials: '',
      structure: '',
      differentiation: '',
      assessment: '',
      extension: '',
      teacherNotes: ''
    };

    // Simple section extraction (you could make this more sophisticated)
    const sectionRegex = /## \*\*(.*?)\*\*([\s\S]*?)(?=## \*\*|$)/g;
    let match;
    while ((match = sectionRegex.exec(generatedContent)) !== null) {
      const title = match[1].toLowerCase().replace(/[^a-z]/g, '');
      if (title.includes('overview')) sections.overview = match[2].trim();
      else if (title.includes('material')) sections.materials = match[2].trim();
      else if (title.includes('structure')) sections.structure = match[2].trim();
      else if (title.includes('different')) sections.differentiation = match[2].trim();
      else if (title.includes('assessment')) sections.assessment = match[2].trim();
      else if (title.includes('extension')) sections.extension = match[2].trim();
      else if (title.includes('teacher') || title.includes('notes')) sections.teacherNotes = match[2].trim();
    }

    return new Response(
      JSON.stringify({
        topic,
        gradeLevel: gradeLevel || 'General',
        duration: duration || '50 minutes',
        outline: sections,
        fullOutline: generatedContent,
        generated_at: new Date().toISOString()
      }),
      { 
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        } 
      }
    );

  } catch (error: any) {
    console.error('Error generating lesson outline:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to generate lesson outline',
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