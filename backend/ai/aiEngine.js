import { mockEvaluateAnswer } from './mockEngine.js';
import { geminiEvaluateAnswer } from './geminiEngine.js';

export async function evaluateAnswer({
  questionText,
  candidateAnswer,
  topic = 'Software Engineering',
  difficulty = 'medium',
  previousResponses = [],
  mode = process.env.AI_MODE || 'mock'
}) {
  const selectedMode = (mode || '').toLowerCase();

  if (selectedMode === 'gemini') {
    return await geminiEvaluateAnswer({
      questionText,
      candidateAnswer,
      topic,
      difficulty,
      previousResponses
    });
  }

  // Default heuristic mock engine
  return mockEvaluateAnswer({
    questionText,
    candidateAnswer,
    topic,
    difficulty,
    previousResponses
  });
}

/**
 * Generate final candidate evaluation report aggregating all question responses
 */
export function generateCandidateReport({ session, responses = [] }) {
  if (!responses || responses.length === 0) {
    return {
      overall_score: 0,
      scores_summary: {
        correctness: 0,
        relevance: 0,
        depth: 0,
        clarity: 0,
        problem_solving: 0
      },
      strengths: ["No responses recorded"],
      weaknesses: ["Interview ended without answering questions"],
      recommendation: "Not Recommended",
      total_questions: 0
    };
  }

  const totals = {
    correctness: 0,
    relevance: 0,
    depth: 0,
    clarity: 0,
    problem_solving: 0
  };

  responses.forEach(r => {
    totals.correctness += Number(r.score_correctness || 0);
    totals.relevance += Number(r.score_relevance || 0);
    totals.depth += Number(r.score_depth || 0);
    totals.clarity += Number(r.score_clarity || 0);
    totals.problem_solving += Number(r.score_problem_solving || 0);
  });

  const count = responses.length;
  const scores_summary = {
    correctness: Number((totals.correctness / count).toFixed(1)),
    relevance: Number((totals.relevance / count).toFixed(1)),
    depth: Number((totals.depth / count).toFixed(1)),
    clarity: Number((totals.clarity / count).toFixed(1)),
    problem_solving: Number((totals.problem_solving / count).toFixed(1))
  };

  // Overall score out of 100
  const avgDimension = (scores_summary.correctness + scores_summary.relevance + scores_summary.depth + scores_summary.clarity + scores_summary.problem_solving) / 5;
  const overall_score = Number((avgDimension * 10).toFixed(1));

  // Determine strengths & weaknesses
  const dimensionsSorted = [
    { name: 'Correctness', key: 'correctness', score: scores_summary.correctness },
    { name: 'Relevance', key: 'relevance', score: scores_summary.relevance },
    { name: 'Technical Depth', key: 'depth', score: scores_summary.depth },
    { name: 'Communication Clarity', key: 'clarity', score: scores_summary.clarity },
    { name: 'Problem Solving & Trade-offs', key: 'problem_solving', score: scores_summary.problem_solving }
  ].sort((a, b) => b.score - a.score);

  const strengths = [];
  const weaknesses = [];

  dimensionsSorted.slice(0, 2).forEach(d => {
    if (d.score >= 6.5) {
      strengths.push(`High proficiency in ${d.name} (${d.score}/10)`);
    } else {
      strengths.push(`Fair performance in ${d.name} relative to other areas`);
    }
  });

  dimensionsSorted.slice(-2).reverse().forEach(d => {
    if (d.score < 7.0) {
      weaknesses.push(`Needs improvement in ${d.name} (${d.score}/10)`);
    }
  });

  if (strengths.length === 0) strengths.push("Basic awareness of foundational software engineering principles");
  if (weaknesses.length === 0) weaknesses.push("Minor optimizations in response speed and depth");

  // Recommendation
  let recommendation = 'Not Recommended';
  if (overall_score >= 82) {
    recommendation = 'Strong Hire';
  } else if (overall_score >= 68) {
    recommendation = 'Hire';
  } else if (overall_score >= 50) {
    recommendation = 'Lean Hire / Re-evaluate';
  }

  return {
    overall_score,
    scores_summary,
    strengths,
    weaknesses,
    recommendation,
    total_questions: count,
    adaptive_actions_summary: responses.map(r => r.adaptive_action_taken).filter(Boolean)
  };
}
