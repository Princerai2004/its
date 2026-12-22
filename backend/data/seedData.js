import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';

export function seedDatabase() {
  const usersCol = db.collection('users');
  const interviewsCol = db.collection('interviews');
  const questionsCol = db.collection('questions');
  const sessionsCol = db.collection('interview_sessions');
  const responsesCol = db.collection('responses');
  const reportsCol = db.collection('reports');

  // Check if already seeded
  if (usersCol.count() > 0) {
    return;
  }

  console.log('[Seed] Seeding initial database records...');

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync('password123', salt);

  // 1. Recruiter User
  const recruiter = usersCol.insertOne({
    id: 'user_recruiter_01',
    name: 'Technical Recruiter',
    email: 'recruiter@its.com',
    password: passwordHash,
    role: 'recruiter',
    api_key: 'its_live_recruiter_key_9999',
    organization: 'ITS Talent Cloud'
  });

  // 2. Candidate Users
  usersCol.insertOne({
    id: 'user_cand_demo',
    name: 'Demo Candidate',
    email: 'candidate@its.com',
    password: passwordHash,
    role: 'candidate'
  });

  const candidate1 = usersCol.insertOne({
    id: 'user_cand_01',
    name: 'Prince Kumar Rai',
    email: 'prince@recruitment.com',
    password: passwordHash,
    role: 'candidate'
  });

  const candidate2 = usersCol.insertOne({
    id: 'user_cand_02',
    name: 'Vinay Chandra Nayak',
    email: 'vinay@recruitment.com',
    password: passwordHash,
    role: 'candidate'
  });

  const candidate3 = usersCol.insertOne({
    id: 'user_cand_03',
    name: 'Sanjana Kumari',
    email: 'sanjana@recruitment.com',
    password: passwordHash,
    role: 'candidate'
  });

  // 3. Sample Interviews
  const interview1 = interviewsCol.insertOne({
    id: 'int_fullstack_01',
    title: 'Full-Stack Software Engineer (React & Node.js)',
    description: 'Technical evaluation covering asynchronous JavaScript, React lifecycle & hooks, Node.js architecture, and REST API design.',
    topic: 'Full-Stack Web Development',
    difficulty_level: 'medium',
    duration_minutes: 25,
    created_by: recruiter.id,
    status: 'active'
  });

  const interview2 = interviewsCol.insertOne({
    id: 'int_dsa_02',
    title: 'Data Structures & Algorithms Screening',
    description: 'Algorithmic problem-solving, time-space complexity analysis, and graph/tree traversal techniques.',
    topic: 'dsa',
    difficulty_level: 'hard',
    duration_minutes: 30,
    created_by: recruiter.id,
    status: 'active'
  });

  const interview3 = interviewsCol.insertOne({
    id: 'int_sysdesign_03',
    title: 'Backend & Distributed Systems Architecture',
    description: 'Scalable system design, caching strategies, database partitioning, and high-availability microservices.',
    topic: 'system_design',
    difficulty_level: 'hard',
    duration_minutes: 30,
    created_by: recruiter.id,
    status: 'active'
  });

  // 4. Initial Questions for Interview 1
  questionsCol.insertOne({
    id: 'q_01',
    interview_id: interview1.id,
    topic: 'javascript',
    difficulty_level: 'medium',
    question_text: 'Can you explain how the JavaScript event loop works, specifically how asynchronous callbacks and Promises are prioritized?',
    expected_answer: 'Event loop coordinates call stack, Web APIs, microtask queue (Promises), and macrotask queue (setTimeout). Microtasks execute before next macrotask.'
  });

  questionsCol.insertOne({
    id: 'q_02',
    interview_id: interview1.id,
    topic: 'react',
    difficulty_level: 'medium',
    question_text: 'How does React Virtual DOM reconciliation work, and why should you avoid using array indexes as component keys in dynamic lists?',
    expected_answer: 'React computes diff between virtual DOM trees. Index keys cause re-rendering bugs and state leakage when items are reordered or deleted.'
  });

  questionsCol.insertOne({
    id: 'q_03',
    interview_id: interview1.id,
    topic: 'backend',
    difficulty_level: 'medium',
    question_text: 'What are the main security considerations when designing authentication using JSON Web Tokens (JWT) in a REST API?',
    expected_answer: 'Secure storage (httpOnly cookies vs localStorage), short expiration, token revocation with refresh tokens, signature validation, secret key strength.'
  });

  // 5. Seed a completed sample session with realistic responses and report
  const sessionCompleted = sessionsCol.insertOne({
    id: 'sess_sample_done_01',
    interview_id: interview1.id,
    candidate_id: candidate1.id,
    candidate_name: 'Prince Kumar Rai',
    candidate_email: 'prince@recruitment.com',
    start_time: new Date(Date.now() - 3600000).toISOString(),
    end_time: new Date(Date.now() - 1800000).toISOString(),
    status: 'completed',
    current_topic: 'backend',
    difficulty_level: 'medium',
    ai_mode: 'mock'
  });

  // Responses for the completed session
  responsesCol.insertOne({
    id: 'resp_01',
    session_id: sessionCompleted.id,
    question_text: 'Can you explain how the JavaScript event loop works, specifically how asynchronous callbacks and Promises are prioritized?',
    answer_text: 'JavaScript is single threaded. The event loop continuously checks if the call stack is empty. When asynchronous tasks finish, Promise callbacks are placed in the microtask queue, while timers like setTimeout go to the macrotask queue. Microtasks have higher priority and drain completely before the next macrotask is processed.',
    score_correctness: 9.0,
    score_relevance: 9.5,
    score_depth: 8.5,
    score_clarity: 9.0,
    score_problem_solving: 8.0,
    adaptive_action_taken: 'dive_deeper',
    ai_feedback: 'Clear and technically accurate breakdown of microtask vs macrotask execution order.',
    created_at: new Date(Date.now() - 3200000).toISOString()
  });

  responsesCol.insertOne({
    id: 'resp_02',
    session_id: sessionCompleted.id,
    question_text: 'How does the microtask queue (Promise callbacks) prioritize over the macrotask queue (setTimeout) in the event loop?',
    answer_text: 'Between each browser rendering frame or after each macrotask completes, the microtask queue is emptied completely. If a microtask schedules another microtask, it runs right away, which can starve macrotasks if not handled carefully.',
    score_correctness: 8.5,
    score_relevance: 9.0,
    score_depth: 8.5,
    score_clarity: 8.5,
    score_problem_solving: 8.5,
    adaptive_action_taken: 'topic_shift',
    ai_feedback: 'Demonstrated solid grasp of starvation risk and event loop dynamics.',
    created_at: new Date(Date.now() - 2500000).toISOString()
  });

  responsesCol.insertOne({
    id: 'resp_03',
    session_id: sessionCompleted.id,
    question_text: 'How does React Virtual DOM reconciliation work, and why should you avoid using array indexes as component keys in dynamic lists?',
    answer_text: 'React uses Fiber reconciliation to compare the previous and current Virtual DOM trees. Keys provide a stable identity. Using array index causes React to mistake newly inserted items for existing ones, resulting in unnecessary re-renders or corrupted input state.',
    score_correctness: 8.5,
    score_relevance: 9.0,
    score_depth: 8.0,
    score_clarity: 8.5,
    score_problem_solving: 8.0,
    adaptive_action_taken: 'follow_up',
    ai_feedback: 'Good practical explanation of UI state corruption when using array indices as keys.',
    created_at: new Date(Date.now() - 2000000).toISOString()
  });

  // Report for completed session
  reportsCol.insertOne({
    id: 'rep_sample_01',
    session_id: sessionCompleted.id,
    overall_score: 86.0,
    scores_summary: {
      correctness: 8.7,
      relevance: 9.2,
      depth: 8.3,
      clarity: 8.7,
      problem_solving: 8.2
    },
    strengths: [
      'High proficiency in Relevance (9.2/10)',
      'High proficiency in Correctness (8.7/10)',
      'Clear articulation of internal concurrency models and React Fiber'
    ],
    weaknesses: [
      'Could provide more numeric benchmarks and system trade-off metrics'
    ],
    recommendation: 'Strong Hire',
    created_at: new Date(Date.now() - 1700000).toISOString()
  });

  console.log('[Seed] Database initialized successfully!');
}
