import { GoogleGenerativeAI } from '@google/generative-ai';
import { mockEvaluateAnswer } from './mockEngine.js';

function clampScore(value, fallback = 6.0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Number(Math.min(10, Math.max(1, num)).toFixed(1));
}

export async function geminiEvaluateAnswer({
  questionText,
  candidateAnswer,
  topic = 'Software Engineering',
  difficulty = 'medium',
  previousResponses = [],
  apiKey = process.env.GEMINI_API_KEY
}) {
  if (!apiKey) {
    console.warn('[Gemini Engine] GEMINI_API_KEY not configured. Falling back to Mock AI Engine.');
    const fallback = mockEvaluateAnswer({ questionText, candidateAnswer, topic, difficulty, previousResponses });
    fallback.feedback += ' (GEMINI_API_KEY not set; evaluated using heuristic Mock AI mode.)';
    return fallback;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const historyPrompt = previousResponses.slice(-3).map((r, i) => {
      const scoreObj = {
        correctness: r.score_correctness,
        relevance: r.score_relevance,
        depth: r.score_depth,
        clarity: r.score_clarity,
        problem_solving: r.score_problem_solving
      };
      return `Q${i + 1}: ${r.question_text}\nA${i + 1}: ${r.answer_text}\nScores: ${JSON.stringify(scoreObj)}`;
    }).join('\n---\n');

    const prompt = `
You are the AI Interviewer for ITS (Interview Tracking System), an adaptive technical interview platform.
Topic: ${topic}
Difficulty: ${difficulty}
Current Question: "${questionText}"
Candidate's Answer: "${candidateAnswer}"

Recent interview history:
${historyPrompt || 'None (First question)'}

You must evaluate the candidate's answer across five dimensions (score 1.0 to 10.0 with 1 decimal place):
1. correctness: Technical accuracy and facts
2. relevance: How directly it answered the specific question asked
3. depth: Level of technical nuance, internal mechanics, or edge cases
4. clarity: Structure, communication quality, coherence
5. problem_solving: Reasoning, trade-off awareness, analytical thinking

Next, select the adaptive action:
- "dive_deeper": If the answer is strong/satisfactory and we should probe deeper into internal architecture, trade-offs, or optimization.
- "simplify": If the candidate struggled, gave a very shallow/confused answer, or asked for a simpler explanation.
- "follow_up": If the answer is moderately good but missed key points or needs clarification.
- "topic_shift": If the candidate has sufficiently explored this topic (already answered 2+ good questions) and it is time to move to the next technical topic.

Also generate:
- feedback: 2-3 sentences evaluating the candidate's response.
- next_topic: The topic of next_question (keep "${topic}" unless adaptive_action is "topic_shift").
- next_question: The next technical question based on the selected adaptive action.

Return strictly valid JSON matching this schema:
{
  "scores": {
    "correctness": 8.5,
    "relevance": 9.0,
    "depth": 7.5,
    "clarity": 8.0,
    "problem_solving": 8.0
  },
  "average_score": 8.2,
  "feedback": "...",
  "adaptive_action": "dive_deeper",
  "next_topic": "${topic}",
  "next_question": "..."
}
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(text);

    const scores = {
      correctness: clampScore(parsed.scores?.correctness),
      relevance: clampScore(parsed.scores?.relevance),
      depth: clampScore(parsed.scores?.depth),
      clarity: clampScore(parsed.scores?.clarity),
      problem_solving: clampScore(parsed.scores?.problem_solving)
    };
    const average_score = Number(
      ((scores.correctness + scores.relevance + scores.depth + scores.clarity + scores.problem_solving) / 5).toFixed(1)
    );

    return {
      scores,
      average_score,
      feedback: parsed.feedback || "Evaluated by Google Gemini.",
      adaptive_action: ['dive_deeper', 'simplify', 'follow_up', 'topic_shift'].includes(parsed.adaptive_action)
        ? parsed.adaptive_action
        : 'follow_up',
      next_topic: parsed.next_topic || topic,
      next_question: parsed.next_question || "Could you expand on your technical approach?",
      signals: {
        engine: `Google Gemini (${modelName})`
      }
    };
  } catch (error) {
    console.error('[Gemini Engine Error]', error.message, 'Falling back to Mock AI Engine.');
    const fallback = mockEvaluateAnswer({ questionText, candidateAnswer, topic, difficulty, previousResponses });
    fallback.feedback += ` (Gemini fallback note: ${error.message})`;
    return fallback;
  }
}
