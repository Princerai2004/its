/**
 * ITS (Interview Tracking System) - Heuristic Mock AI Engine
 * Fully autonomous, self-contained AI engine that evaluates candidate answers
 * across 5 dimensions and dynamically determines the next adaptive interview action.
 */

// Domain technical concepts and deep-dive question bank
const TOPIC_KNOWLEDGE_BASE = {
  javascript: {
    keywords: ['closure', 'event loop', 'promise', 'async', 'await', 'scope', 'hoisting', 'prototype', 'v8', 'microtask', 'call stack', 'callback', 'garbage collection', 'this', 'typescript', 'dom', 'mutation'],
    deepDives: [
      "Can you explain how the V8 JavaScript engine optimizes function execution and handles inline caching?",
      "How does the microtask queue (Promise callbacks) prioritize over the macrotask queue (setTimeout) in the event loop?",
      "In terms of memory management, what can lead to memory leaks when using closures, and how would you debug them?",
      "What are the concurrency implications of Node.js worker threads versus traditional single-threaded event loop architecture?"
    ],
    simplifications: [
      "Let's simplify: in everyday terms, what is the main purpose of using a Promise instead of callbacks in JavaScript?",
      "Can you describe a basic example where you used 'async' and 'await' to fetch data in an application?",
      "In simple words, what happens to variables defined with 'let' versus 'var' outside their block?"
    ],
    followUps: [
      "You mentioned asynchronous execution. How do you handle error propagation in nested async/await blocks?",
      "Could you elaborate on how variable scope behaves inside an arrow function compared to a standard function declaration?",
      "How would you ensure unhandled promise rejections don't crash your server in production?"
    ]
  },
  react: {
    keywords: ['virtual dom', 'reconciliation', 'fiber', 'hooks', 'useeffect', 'usestate', 'usememo', 'usecallback', 'props', 'state', 'context', 'redux', 'suspense', 'ssr', 'render cycle'],
    deepDives: [
      "How does React Fiber architecture enable incremental rendering and priority-based task scheduling?",
      "What is the exact reconciliation diffing algorithm React uses when updating keys in dynamic lists?",
      "How would you optimize an expensive React re-render without blindly wrapping every component in React.memo?",
      "Can you compare Client-Side Rendering with React Server Components (RSC) regarding bundle size and streaming?"
    ],
    simplifications: [
      "To break it down: why do we manage state in React instead of manually updating DOM elements with document.getElementById?",
      "Can you describe what the useEffect hook does when you give it an empty dependency array?",
      "What is the fundamental difference between 'props' and 'state' in a React component?"
    ],
    followUps: [
      "How do stale closures occur in useEffect or useCallback, and how do you prevent them?",
      "When would you choose React Context API over an external state management library like Zustand or Redux?",
      "What happens behind the scenes if you call setState multiple times synchronously inside an event handler?"
    ]
  },
  backend: {
    keywords: ['rest', 'graphql', 'grpc', 'database', 'sql', 'nosql', 'indexing', 'acid', 'transaction', 'middleware', 'jwt', 'auth', 'scaling', 'caching', 'redis', 'queue', 'kafka', 'microservices'],
    deepDives: [
      "How do B-tree and LSM-tree database indexing structures differ in read versus write amplification?",
      "How would you implement distributed idempotency for payment webhook endpoints using Redis and database transactions?",
      "Can you explain the CAP theorem trade-offs when designing a globally distributed partitioned service?",
      "How do connection pooling and keep-alive headers optimize database throughput under heavy load?"
    ],
    simplifications: [
      "Let's look at the core concept: what are the main differences between a GET request and a POST request in REST APIs?",
      "Why do we use hashing algorithms like bcrypt instead of storing plain-text passwords in databases?",
      "What is the role of an API gateway in web architecture?"
    ],
    followUps: [
      "You discussed REST API security. What defense mechanisms would you implement against CSRF and SQL injection?",
      "How do you design a database schema migration strategy with zero downtime?",
      "What caching strategy (e.g., Cache-Aside, Write-Through) would you choose for high-read, low-write user profiles?"
    ]
  },
  dsa: {
    keywords: ['time complexity', 'space complexity', 'big o', 'recursion', 'dynamic programming', 'graph', 'tree', 'bfs', 'dfs', 'binary search', 'hashmap', 'stack', 'queue', 'sorting', 'memoization'],
    deepDives: [
      "What is the mathematical proof of why comparison-based sorting algorithms cannot beat O(n log n) in the worst case?",
      "How would you detect cycles in a directed graph using Kahn's algorithm versus DFS with 3-color node state tracking?",
      "Can you analyze the amortization bound for dynamic array resizing versus linked list node allocation?",
      "How would you solve the 0/1 Knapsack problem with O(W) space optimization?"
    ],
    simplifications: [
      "In basic terms: why is searching an item in a Hash Map generally faster than searching an unsorted Array?",
      "What does Big O notation tell us about an algorithm as input size grows?",
      "Can you give an example of a situation where you would choose a Stack (LIFO) data structure?"
    ],
    followUps: [
      "What is the space complexity of the recursive call stack for that tree traversal approach?",
      "How does worst-case time complexity change if hash collisions occur frequently in your hash table?",
      "Could you walk through the two-pointer approach to detect palindromes or find pair sums?"
    ]
  },
  system_design: {
    keywords: ['load balancer', 'cdn', 'rate limiter', 'sharding', 'replication', 'high availability', 'fault tolerance', 'consistent hashing', 'message broker', 'cqrs', 'event sourcing', 'sla', 'throughput'],
    deepDives: [
      "How does consistent hashing minimize cache misses when adding or removing server nodes dynamically?",
      "Design a distributed rate limiter that avoids race conditions across multiple server instances.",
      "How would you design a write-heavy telemetry ingestion pipeline capable of ingesting 1 million events per second?",
      "What are the synchronization trade-offs between Multi-Leader and Leaderless replication under network partitions?"
    ],
    simplifications: [
      "What is the role of a Load Balancer when your web application receives traffic from thousands of users?",
      "Why do web systems use CDNs (Content Delivery Networks) for static assets?",
      "What is the difference between horizontal scaling and vertical scaling?"
    ],
    followUps: [
      "How would you handle failover if the primary database node crashes during a peak traffic surge?",
      "What metrics (e.g., p99 latency, CPU saturation, error rate) would trigger automated autoscaling?",
      "How do you ensure message delivery guarantees (At-least-once vs Exactly-once) with Apache Kafka or RabbitMQ?"
    ]
  }
};

/**
 * Normalizes text and extracts key signals
 */
function analyzeTextSignals(text, questionText, topicKey) {
  const clean = (text || '').toLowerCase().trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const topicInfo = TOPIC_KNOWLEDGE_BASE[topicKey] || TOPIC_KNOWLEDGE_BASE['javascript'];
  const matchedKeywords = topicInfo.keywords.filter(kw => clean.includes(kw));

  // Problem solving cues
  const problemSolvingCues = [
    'because', 'therefore', 'trade-off', 'tradeoff', 'complexity', 'bottleneck',
    'edge case', 'optimize', 'scalability', 'performance', 'approach', 'solution',
    'alternatively', 'for example', 'in contrast', 'efficient', 'design'
  ];
  const problemSolvingMatches = problemSolvingCues.filter(cue => clean.includes(cue));

  // Clarity signals (proper sentences, structure, formatting)
  const hasStructure = clean.includes('.') || clean.includes(';') || clean.includes('\n') || clean.includes('- ');
  const fillerRatio = ['i dont know', 'not sure', 'idk', 'maybe', 'dont know', 'no idea'].some(f => clean.includes(f));

  return {
    wordCount,
    matchedKeywords,
    keywordCount: matchedKeywords.length,
    problemSolvingMatches,
    problemSolvingCount: problemSolvingMatches.length,
    hasStructure,
    fillerRatio
  };
}

/**
 * Pick an unasked question from a pool when possible.
 */
function pickQuestion(pool, previousResponses = []) {
  const asked = new Set(
    previousResponses.map(r => (r.question_text || '').trim().toLowerCase())
  );
  const unused = pool.filter(q => !asked.has(q.trim().toLowerCase()));
  const candidates = unused.length > 0 ? unused : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/**
 * Resolve input topic string to a knowledge-base key.
 */
function resolveTopicKey(topic) {
  const norm = (topic || 'javascript').toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (norm.includes('fullstack') || norm.includes('web')) return 'javascript';
  if (norm.includes('system') || norm.includes('cloud') || norm.includes('distributed')) return 'system_design';
  if (norm.includes('node') || norm.includes('api') || norm.includes('database') || norm.includes('sql')) return 'backend';
  if (norm.includes('algorithm') || norm.includes('data')) return 'dsa';
  return Object.keys(TOPIC_KNOWLEDGE_BASE).find(k => norm.includes(k)) || 'javascript';
}

/**
 * Heuristic 5-Dimension Evaluation
 */
export function mockEvaluateAnswer({ questionText, candidateAnswer, topic = 'javascript', difficulty = 'medium', previousResponses = [] }) {
  const topicKey = resolveTopicKey(topic);
  const topicData = TOPIC_KNOWLEDGE_BASE[topicKey];

  const signals = analyzeTextSignals(candidateAnswer, questionText, topicKey);

  // If answer is empty or "I don't know"
  if (signals.wordCount < 4 || signals.fillerRatio) {
    const scores = {
      correctness: 2.0,
      relevance: 3.0,
      depth: 1.5,
      clarity: 4.0,
      problem_solving: 2.0
    };
    const avgScore = 2.5;
    return {
      scores,
      average_score: avgScore,
      feedback: "The answer provided was insufficient or indicated uncertainty. Breaking down the question into simpler core principles.",
      adaptive_action: 'simplify',
      next_topic: topicKey,
      next_question: pickQuestion(topicData.simplifications, previousResponses),
      signals: { ...signals, engine: 'Mock AI (Heuristic)' }
    };
  }

  // Calculate Dimension Scores (Scale 1 to 10)
  // 1. Correctness: based on keywords, technical depth, and length
  let correctness = Math.min(10, Math.max(3.0, 4.0 + (signals.keywordCount * 1.5) + (signals.wordCount > 40 ? 1.5 : 0.5)));
  if (signals.keywordCount === 0 && signals.wordCount < 15) correctness = 3.5;

  // 2. Relevance: alignment with topic and prompt
  let relevance = Math.min(10, Math.max(3.5, 5.0 + (signals.keywordCount * 1.2) + (signals.wordCount >= 20 ? 1.5 : 0)));

  // 3. Depth: detailed reasoning, technical specifics
  let depth = Math.min(10, Math.max(2.5, 3.5 + (signals.wordCount / 25) + (signals.keywordCount * 0.8)));

  // 4. Clarity: sentence structure, readability
  let clarity = Math.min(10, Math.max(4.0, 6.0 + (signals.hasStructure ? 2.0 : 0.5) + (signals.wordCount > 25 && signals.wordCount < 180 ? 1.5 : 0.5)));

  // 5. Problem Solving: mention of trade-offs, edge cases, solutions
  let problemSolving = Math.min(10, Math.max(3.0, 4.0 + (signals.problemSolvingCount * 1.8) + (signals.keywordCount > 1 ? 1.5 : 0.5)));

  const finalScores = {
    correctness: Number(Math.min(10, Math.max(1, correctness)).toFixed(1)),
    relevance: Number(Math.min(10, Math.max(1, relevance)).toFixed(1)),
    depth: Number(Math.min(10, Math.max(1, depth)).toFixed(1)),
    clarity: Number(Math.min(10, Math.max(1, clarity)).toFixed(1)),
    problem_solving: Number(Math.min(10, Math.max(1, problemSolving)).toFixed(1))
  };

  const avgScore = Number(((finalScores.correctness + finalScores.relevance + finalScores.depth + finalScores.clarity + finalScores.problem_solving) / 5).toFixed(1));

  // Adaptive Action Decision Matrix
  let adaptiveAction = 'follow_up';
  let nextTopic = topicKey;
  let nextQuestion = '';
  let feedback = '';

  const topicAnswersInSession = previousResponses.filter(r => resolveTopicKey(r.topic) === topicKey).length + 1;

  if (avgScore >= 7.8) {
    if (topicAnswersInSession >= 3) {
      adaptiveAction = 'topic_shift';
      const shift = getNextTopicShift(topicKey, previousResponses);
      nextTopic = shift.topic;
      nextQuestion = shift.question;
      feedback = `Strong depth and clarity demonstrated on ${topicKey.toUpperCase()}. Transitioning to ${nextTopic.replace('_', ' ').toUpperCase()} to evaluate broader coverage.`;
    } else {
      adaptiveAction = 'dive_deeper';
      feedback = `Strong technical foundation shown with sound understanding of ${signals.matchedKeywords.slice(0, 3).join(', ') || 'the topic'}. Probing deeper into architectural internals and edge cases.`;
      nextQuestion = pickQuestion(topicData.deepDives, previousResponses);
    }
  } else if (avgScore <= 4.8) {
    adaptiveAction = 'simplify';
    feedback = `The response was broad or missing critical mechanics. Simplifying the complexity to evaluate fundamental conceptual understanding.`;
    nextQuestion = pickQuestion(topicData.simplifications, previousResponses);
  } else {
    // 4.9 to 7.7
    adaptiveAction = 'follow_up';
    feedback = `Good foundational points mentioned, but key trade-offs or operational details can be explored further. Follow-up question posed to assess practical implementation.`;
    nextQuestion = pickQuestion(topicData.followUps, previousResponses);
  }

  return {
    scores: finalScores,
    average_score: avgScore,
    feedback,
    adaptive_action: adaptiveAction,
    next_topic: nextTopic,
    next_question: nextQuestion,
    signals: {
      wordCount: signals.wordCount,
      keywordsFound: signals.matchedKeywords,
      engine: 'Mock AI (Adaptive Heuristic)'
    }
  };
}

function getNextTopicShift(currentTopic, previousResponses = []) {
  const topics = Object.keys(TOPIC_KNOWLEDGE_BASE);
  const visited = new Set(previousResponses.map(r => resolveTopicKey(r.topic)));
  visited.add(currentTopic);
  const unvisited = topics.find(t => !visited.has(t));
  const currentIdx = topics.indexOf(currentTopic);
  const nextTopic = unvisited || topics[(currentIdx + 1) % topics.length];

  const questions = {
    javascript: "Moving to JavaScript: How does the asynchronous event loop coordinate with Web APIs and the microtask queue?",
    react: "Switching to React: How does the virtual DOM reconciliation algorithm determine component updates efficiently?",
    backend: "Let's explore Backend Architecture: How would you design rate limiting to protect an API from abusive traffic?",
    dsa: "Moving to Data Structures: When would you select a Hash Map over a Balanced Binary Search Tree (AVL/Red-Black), and what are the trade-offs?",
    system_design: "Transitioning to System Design: How would you design a distributed cache invalidation strategy across microservices?"
  };
  return {
    topic: nextTopic,
    question: questions[nextTopic] || questions.backend
  };
}
