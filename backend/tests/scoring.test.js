import assert from 'assert';
import { mockEvaluateAnswer } from '../ai/mockEngine.js';
import { generateCandidateReport } from '../ai/aiEngine.js';

console.log('[Test Suite] Starting ITS Unit Tests: Scoring & Adaptive Decision Logic...');

// Test 1: Empty or very short answer should trigger 'simplify'
{
  const result = mockEvaluateAnswer({
    questionText: "Explain how React reconciliation works.",
    candidateAnswer: "idk",
    topic: "react"
  });

  assert.strictEqual(result.adaptive_action, 'simplify', 'Expected adaptive action to be simplify for shallow answer');
  assert.ok(result.scores.correctness <= 3.0, 'Expected correctness score to be low');
  console.log('  ✓ Test 1 Passed: Weak answer correctly triggers simplify action');
}

// Test 2: Strong answer with technical keywords should trigger 'dive_deeper'
{
  const result = mockEvaluateAnswer({
    questionText: "How does the JavaScript event loop handle microtasks versus macrotasks?",
    candidateAnswer: "The event loop coordinates the single-threaded execution stack with the Web APIs and callback queues. Microtasks like Promise resolutions and MutationObserver callbacks take precedence over macrotasks like setTimeout. After each task, the microtask queue is completely drained before yielding back or picking the next macrotask.",
    topic: "javascript"
  });

  assert.strictEqual(result.adaptive_action, 'dive_deeper', 'Expected adaptive action to be dive_deeper for thorough answer');
  assert.ok(result.scores.correctness >= 7.5, 'Expected correctness score >= 7.5');
  assert.ok(result.scores.relevance >= 8.0, 'Expected relevance score >= 8.0');
  console.log('  ✓ Test 2 Passed: Strong technical answer correctly triggers dive_deeper action');
}

// Test 3: Multiple thorough answers in same topic should trigger 'topic_shift'
{
  const previousResponses = [
    { topic: 'javascript', scores: { correctness: 8 } },
    { topic: 'javascript', scores: { correctness: 9 } }
  ];

  const result = mockEvaluateAnswer({
    questionText: "How do closures retain lexical scope?",
    candidateAnswer: "A closure is created when an inner function references variables from an outer enclosing lexical scope even after the outer function has executed. V8 allocates these on the heap to avoid premature garbage collection.",
    topic: "javascript",
    previousResponses
  });

  assert.strictEqual(result.adaptive_action, 'topic_shift', 'Expected adaptive action to be topic_shift after depth limit reached');
  assert.ok(result.next_topic && result.next_topic !== 'javascript', 'Expected next_topic to change on topic_shift');
  console.log('  ✓ Test 3 Passed: Reaching depth threshold triggers topic_shift to next subject');
}

// Test 4: Final candidate report aggregation across 5 dimensions
{
  const mockResponses = [
    { score_correctness: 8, score_relevance: 9, score_depth: 8, score_clarity: 9, score_problem_solving: 8, adaptive_action_taken: 'dive_deeper' },
    { score_correctness: 9, score_relevance: 8, score_depth: 9, score_clarity: 8, score_problem_solving: 9, adaptive_action_taken: 'topic_shift' }
  ];

  const report = generateCandidateReport({ session: { candidate_name: 'Test Candidate' }, responses: mockResponses });
  assert.strictEqual(report.total_questions, 2);
  assert.ok(report.overall_score >= 80, 'Expected overall score >= 80%');
  assert.strictEqual(report.recommendation, 'Strong Hire');
  assert.strictEqual(report.scores_summary.correctness, 8.5);
  console.log('  ✓ Test 4 Passed: Candidate 5-dimension report aggregated and recommendation computed correctly');
}

console.log('[Test Suite] All ITS Unit Tests Passed Successfully.\n');
