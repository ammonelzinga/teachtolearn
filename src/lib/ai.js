// AI utility stubs - replace with actual OpenAI calls.
// Keep OpenAI key on server or use Supabase Edge Functions in production.
export async function generateLesson(topic) {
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
export async function generateQuiz(topic) {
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
export async function teachAIInteraction(topic, studentInput) {
    await wait(400);
    return {
        aiStudentResponse: `I am a younger student learning about ${topic}. I think: ${studentInput.substring(0, 120)}...`,
        hint: `Maybe clarify how ${topic} relates to everyday life.`
    };
}
function wait(ms) { return new Promise(res => setTimeout(res, ms)); }
