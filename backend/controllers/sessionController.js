import { db } from '../config/db.js';
import { evaluateAnswer, generateCandidateReport } from '../ai/aiEngine.js';

export async function startSession(req, res) {
  try {
    const { interview_id, candidate_name, candidate_email, ai_mode = 'mock' } = req.body;

    if (!interview_id) {
      return res.status(400).json({ error: 'interview_id is required.' });
    }

    const interview = db.collection('interviews').findById(interview_id);
    if (!interview) {
      return res.status(404).json({ error: 'Interview configuration not found.' });
    }

    // Get candidate id if logged in
    const candidateId = req.user?.id || 'cand_guest_' + Math.random().toString(36).substr(2, 6);
    const candidateName = candidate_name || req.user?.name || 'Candidate';
    const candidateEmail = candidate_email || req.user?.email || 'candidate@example.com';

    // Find initial question
    const questions = db.collection('questions').find({ interview_id });
    let firstQuestion = questions[0]?.question_text;
    let initialTopic = questions[0]?.topic || interview.topic || 'javascript';

    if (!firstQuestion) {
      firstQuestion = `Welcome ${candidateName}. To begin our technical discussion, can you introduce yourself and describe a recent complex software challenge you resolved?`;
    }

    const validMode = ['mock', 'gemini'].includes((ai_mode || '').toLowerCase())
      ? ai_mode.toLowerCase()
      : (process.env.AI_MODE || 'mock');

    const newSession = db.collection('interview_sessions').insertOne({
      interview_id,
      interview_title: interview.title,
      candidate_id: candidateId,
      candidate_name: candidateName,
      candidate_email: candidateEmail,
      start_time: new Date().toISOString(),
      end_time: null,
      status: 'in_progress',
      current_topic: initialTopic,
      difficulty_level: interview.difficulty_level || 'medium',
      ai_mode: validMode,
      current_question: firstQuestion,
      question_count: 1
    });

    res.status(201).json({
      message: 'Interview session started',
      session: newSession,
      first_question: firstQuestion
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function submitAnswer(req, res) {
  try {
    const { id } = req.params;
    const { answer_text } = req.body;

    if (!answer_text || !answer_text.trim()) {
      return res.status(400).json({ error: 'Candidate answer_text is required.' });
    }

    const sessionsCol = db.collection('interview_sessions');
    const session = sessionsCol.findById(id);

    if (!session) {
      return res.status(404).json({ error: 'Interview session not found.' });
    }

    if (session.status === 'completed') {
      return res.status(400).json({ error: 'This interview session has already concluded.' });
    }

    const currentQuestion = session.current_question || "Please explain your technical approach.";
    const responsesCol = db.collection('responses');
    const previousResponses = responsesCol.find({ session_id: id });

    // AI Evaluation & Dynamic Next Step Decision
    const evaluation = await evaluateAnswer({
      questionText: currentQuestion,
      candidateAnswer: answer_text,
      topic: session.current_topic || 'javascript',
      difficulty: session.difficulty_level || 'medium',
      previousResponses,
      mode: session.ai_mode || 'mock'
    });

    // Record response in database
    const savedResponse = responsesCol.insertOne({
      session_id: id,
      question_text: currentQuestion,
      answer_text,
      topic: session.current_topic,
      score_correctness: evaluation.scores.correctness,
      score_relevance: evaluation.scores.relevance,
      score_depth: evaluation.scores.depth,
      score_clarity: evaluation.scores.clarity,
      score_problem_solving: evaluation.scores.problem_solving,
      average_score: evaluation.average_score,
      adaptive_action_taken: evaluation.adaptive_action,
      ai_feedback: evaluation.feedback,
      engine_used: evaluation.signals?.engine || session.ai_mode
    });

    // Update session state
    const nextQuestionCount = (session.question_count || 1) + 1;
    let nextQuestion = evaluation.next_question;
    const nextTopic = evaluation.next_topic || session.current_topic;

    // Check if session reached standard target length (6 questions answered)
    const totalAnswered = previousResponses.length + 1;
    const isTargetReached = totalAnswered >= 6;

    sessionsCol.updateOne({ id }, {
      status: 'in_progress',
      current_topic: isTargetReached ? session.current_topic : nextTopic,
      current_question: isTargetReached ? null : nextQuestion,
      question_count: nextQuestionCount,
      last_active: new Date().toISOString()
    });

    res.json({
      message: 'Answer evaluated successfully',
      evaluation: {
        scores: evaluation.scores,
        average_score: evaluation.average_score,
        adaptive_action: evaluation.adaptive_action,
        next_topic: nextTopic,
        feedback: evaluation.feedback,
        engine: evaluation.signals?.engine
      },
      next_question: isTargetReached ? null : nextQuestion,
      next_topic: isTargetReached ? null : nextTopic,
      is_interview_complete: isTargetReached,
      response_id: savedResponse.id,
      total_answered: totalAnswered
    });
  } catch (error) {
    console.error('Error submitting answer:', error);
    res.status(500).json({ error: error.message });
  }
}

export async function finishSession(req, res) {
  try {
    const { id } = req.params;
    const sessionsCol = db.collection('interview_sessions');
    const session = sessionsCol.findById(id);

    if (!session) {
      return res.status(404).json({ error: 'Interview session not found.' });
    }

    const responsesCol = db.collection('responses');
    const reportsCol = db.collection('reports');

    const responses = responsesCol.find({ session_id: id });

    // Generate comprehensive evaluation report
    const reportData = generateCandidateReport({ session, responses });

    // Check if report already exists
    let report = reportsCol.findOne({ session_id: id });
    if (!report) {
      report = reportsCol.insertOne({
        session_id: id,
        interview_id: session.interview_id,
        candidate_name: session.candidate_name,
        candidate_email: session.candidate_email,
        ...reportData
      });
    } else {
      report = reportsCol.updateOne({ session_id: id }, {
        ...reportData
      });
    }

    // Mark session completed
    sessionsCol.updateOne({ id }, {
      status: 'completed',
      end_time: new Date().toISOString()
    });

    res.json({
      message: 'Interview session completed',
      session: { ...session, status: 'completed' },
      report,
      responses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function getSessionDetails(req, res) {
  try {
    const { id } = req.params;
    const session = db.collection('interview_sessions').findById(id);
    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    const responses = db.collection('responses').find({ session_id: id });
    const report = db.collection('reports').findOne({ session_id: id });

    res.json({
      session,
      responses,
      report
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function listSessions(req, res) {
  try {
    const sessionsCol = db.collection('interview_sessions');
    const reportsCol = db.collection('reports');

    const allSessions = sessionsCol.find();
    const enriched = allSessions.map(sess => {
      const report = reportsCol.findOne({ session_id: sess.id });
      return {
        ...sess,
        report: report || null,
        overall_score: report?.overall_score || null
      };
    });

    res.json({ sessions: enriched.reverse() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
