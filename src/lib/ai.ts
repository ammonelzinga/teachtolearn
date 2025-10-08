// AI utility stubs - replace with actual OpenAI calls.
// Keep OpenAI key on server or use Supabase Edge Functions in production.

export interface GeneratedLesson {
  title: string;
  content: string; // markdown
  suggestedAssignments: { title: string; description: string }[];
}

export interface GeneratedQuiz {
  title: string;
  questions: Array<{
    type: 'mcq' | 'true_false' | 'fill_blank' | 'free_response';
    prompt: string;
    options?: string[];
    answer?: any;
  }>;
}

export async function generateLesson(topic: string): Promise<GeneratedLesson> {
  // Placeholder implementation
  await wait(600);
  return {
    title: `Intro to ${topic}`,
    content: `# ${topic}\n\nThis AI-generated lesson introduces **${topic}**. Edit to refine content.`,
    suggestedAssignments: [
      { title: `${topic} Reflection`, description: `Write a short paragraph explaining ${topic}.` },
      { title: `${topic} Quiz`, description: `Auto-generated quiz for ${topic}.` }
    ]
  };
}

export async function generateQuiz(topic: string): Promise<GeneratedQuiz> {
  await wait(600);
  return {
    title: `${topic} Quick Check`,
    questions: [
      { type: 'true_false', prompt: `${topic} is important for modern computing.`, answer: true },
      { type: 'mcq', prompt: `Select a key concept of ${topic}.`, options: ['Concept A', 'Concept B', 'Concept C'], answer: 0 },
      { type: 'fill_blank', prompt: `${topic} enables __________.`, answer: 'learning' }
    ]
  };
}

export async function teachAIInteraction(topic: string, studentInput: string): Promise<{ aiStudentResponse: string; hint?: string }> {
  await wait(400);
  return {
    aiStudentResponse: `I am a younger student learning about ${topic}. I think: ${studentInput.substring(0,120)}...` ,
    hint: `Maybe clarify how ${topic} relates to everyday life.`
  };
}

function wait(ms: number) { return new Promise(res => setTimeout(res, ms)); }
