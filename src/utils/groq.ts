// Groq API integration for AI coaching
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

interface GroqResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

// Generic Groq API call
async function callGroq(prompt: string, systemPrompt: string): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_GROQ_API_KEY || process.env.GROQ_API_KEY || 'gsk_your_actual_groq_api_key_here';

  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    throw new Error('Groq API key not configured. Please add your API key to .env.local');
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'mixtral-8x7b-32768',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to get AI response');
    }

    const data: GroqResponse = await response.json();
    return data.choices[0]?.message?.content || 'No response generated';
  } catch (error) {
    console.error('Groq API Error:', error);
    throw error;
  }
}

// Generate Coach Response
export async function generateCoachResponse(skill: string, question: string): Promise<any> {
  const systemPrompt = `You are an expert ${skill} coach. Provide structured, actionable guidance for engineers.`;

  const prompt = `For the skill "${skill}", provide detailed guidance about "${question}".

Return ONLY valid JSON with these exact keys:
{
  "concept": "${question}",
  "dayToDayActivities": ["4-5 specific daily tasks"],
  "commonStruggles": ["4-5 common difficulties engineers face"],
  "howToFix": ["4-5 practical solutions"],
  "coreConcepts": ["4-5 essential concepts to understand"],
  "troubleshooting": ["4-5 common issues and fixes"],
  "proTips": ["4-5 expert tips"],
  "mistakes": ["4-5 common mistakes to avoid"]
}

Ensure all responses are specific to ${skill} and technically accurate.`;

  const response = await callGroq(prompt, systemPrompt);

  try {
    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid JSON response');
  } catch (e) {
    // Fallback structure if parsing fails
    return {
      concept: question,
      dayToDayActivities: [`Working with ${skill} in daily development`],
      commonStruggles: [`Understanding ${skill} concepts`],
      howToFix: [`Practice with ${skill} documentation`],
      coreConcepts: [`${skill} fundamentals`],
      troubleshooting: [`Common ${skill} issues`],
      proTips: [`Follow ${skill} best practices`],
      mistakes: [`Avoid common ${skill} pitfalls`]
    };
  }
}

// Generate Scenario Questions
export async function generateScenario(skill: string): Promise<any> {
  const systemPrompt = `You are creating realistic ${skill} interview scenarios.`;

  const prompt = `Create a realistic scenario about "${skill}" that engineers commonly face.

Return ONLY valid JSON:
{
  "title": "Brief scenario title",
  "description": "What problem is occurring",
  "difficulty": "Easy/Medium/Hard",
  "context": "Detailed situation description",
  "options": [
    {"id": "a", "text": "Solution option", "isCorrect": true, "feedback": "Why this is correct"},
    {"id": "b", "text": "Alternative", "isCorrect": false, "feedback": "Why not"},
    {"id": "c", "text": "Another option", "isCorrect": false, "feedback": "Why not"},
    {"id": "d", "text": "Last option", "isCorrect": false, "feedback": "Why not"}
  ]
}`;

  const response = await callGroq(prompt, systemPrompt);

  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid JSON');
  } catch (e) {
    return {
      title: `${skill} Challenge`,
      description: "A common issue encountered",
      difficulty: "Medium",
      context: `You're working on a ${skill} project and encounter an issue.`,
      options: [
        { id: 'a', text: 'Correct approach', isCorrect: true, feedback: 'This solves the problem effectively.' },
        { id: 'b', text: 'Incorrect approach', isCorrect: false, feedback: 'This misses the root cause.' },
        { id: 'c', text: 'Partial solution', isCorrect: false, feedback: 'This is incomplete.' },
        { id: 'd', text: 'Wrong direction', isCorrect: false, feedback: 'This won\'t help.' }
      ]
    };
  }
}

// Generate MCQ Questions
export async function generateMCQ(skill: string): Promise<any> {
  const systemPrompt = `You create technically accurate certification questions for ${skill}.`;

  const prompt = `Create an exam-style multiple choice question about "${skill}".

Return ONLY valid JSON:
{
  "question": "Clear, specific technical question",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0,
  "explanation": "Detailed technical explanation of why the correct answer is right and why others are wrong"
}`;

  const response = await callGroq(prompt, systemPrompt);

  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid JSON');
  } catch (e) {
    return {
      question: `What is a key concept in ${skill}?`,
      options: [`Understanding ${skill}`, "Random option", "Incorrect choice", "Wrong answer"],
      correctAnswer: 0,
      explanation: `Understanding ${skill} fundamentals is essential for proficiency.`
    };
  }
}

// Generate Voice Coach Response
export async function generateVoiceCoachResponse(skill: string, question: string, mode: string): Promise<string> {
  const systemPrompt = mode === 'learning'
    ? `You are a patient ${skill} teacher explaining concepts clearly.`
    : `You are conducting a technical interview for a ${skill} position.`;

  const prompt = mode === 'learning'
    ? `As a ${skill} learning coach, answer this question thoughtfully: "${question}". Provide clear explanations suitable for learning.`
    : `As an interviewer asking about ${skill}, respond professionally to: "${question}". Ask follow-up if needed.`;

  return await callGroq(prompt, systemPrompt);
}

// Generate Resume Content
export async function generateResumeContent(skill: string, role: string, experience: string): Promise<any> {
  const systemPrompt = `You are an expert ATS-optimized resume writer specializing in ${skill} roles.`;

  const prompt = `Create ATS-optimized resume content for a ${role} position requiring ${skill} skills.

Experience level: ${experience}

Return ONLY valid JSON:
{
  "summary": "Compelling 3-4 sentence professional summary with keywords",
  "skills": ["8-10 relevant technical skills"],
  "achievements": ["4-5 quantified achievements"],
  "suggestions": ["3-4 specific improvements for ATS scoring"],
  "score": 85
}`;

  const response = await callGroq(prompt, systemPrompt);

  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid JSON');
  } catch (e) {
    return {
      summary: `Experienced ${role} with strong ${skill} expertise.`,
      skills: [skill, "Problem Solving", "Team Collaboration"],
      achievements: ["Improved system performance", "Led successful projects"],
      suggestions: ["Add more metrics", "Include certifications"],
      score: 75
    };
  }
}