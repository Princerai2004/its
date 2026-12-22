import { db } from '../config/db.js';

export function listIaaSInterviews(req, res) {
  try {
    const interviews = db.collection('interviews').find();
    res.json({
      success: true,
      recruiter: req.recruiter.name,
      interviews: interviews.map(i => ({
        id: i.id,
        title: i.title,
        description: i.description,
        topic: i.topic,
        difficulty_level: i.difficulty_level,
        duration_minutes: i.duration_minutes
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function createIaaSSession(req, res) {
  try {
    const { interview_id, candidate_name, candidate_email, metadata = {}, ai_mode = 'mock' } = req.body;

    if (!interview_id) {
      return res.status(400).json({ error: 'interview_id is required.' });
    }

    const interview = db.collection('interviews').findById(interview_id);
    if (!interview) {
      return res.status(404).json({ error: 'Interview not found.' });
    }

    const questions = db.collection('questions').find({ interview_id });
    const firstQuestion = questions[0]?.question_text || `Welcome ${candidate_name || 'Candidate'}. Can you briefly walk us through your software engineering background?`;

    const validMode = ['mock', 'gemini'].includes((ai_mode || '').toLowerCase())
      ? ai_mode.toLowerCase()
      : (process.env.AI_MODE || 'mock');

    const session = db.collection('interview_sessions').insertOne({
      interview_id,
      interview_title: interview.title,
      candidate_id: 'iaas_' + Math.random().toString(36).substr(2, 8),
      candidate_name: candidate_name || 'External ATS Candidate',
      candidate_email: candidate_email || 'candidate@external-ats.com',
      created_by_recruiter_id: req.recruiter.id,
      metadata,
      start_time: new Date().toISOString(),
      end_time: null,
      status: 'pending',
      current_topic: questions[0]?.topic || interview.topic || 'javascript',
      difficulty_level: interview.difficulty_level || 'medium',
      ai_mode: validMode,
      current_question: firstQuestion,
      question_count: 1,
      source: 'iaas_api'
    });

    const host = req.get('host');
    const protocol = req.protocol;
    const embedUrl = `${protocol}://${host}/embed/${session.id}`;

    res.status(201).json({
      success: true,
      message: 'IaaS interview session provisioned successfully',
      session_id: session.id,
      embed_url: embedUrl,
      embed_iframe_code: `<iframe src="${embedUrl}" width="100%" height="700px" frameborder="0"></iframe>`,
      status: session.status
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function getIaaSSessionStatus(req, res) {
  try {
    const { id } = req.params;
    const session = db.collection('interview_sessions').findById(id);

    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    const report = db.collection('reports').findOne({ session_id: id });

    res.json({
      success: true,
      session_id: session.id,
      status: session.status,
      candidate_name: session.candidate_name,
      candidate_email: session.candidate_email,
      interview_title: session.interview_title,
      start_time: session.start_time,
      end_time: session.end_time,
      has_report: !!report,
      overall_score: report?.overall_score || null,
      recommendation: report?.recommendation || null
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function getIaaSSessionReport(req, res) {
  try {
    const { id } = req.params;
    const report = db.collection('reports').findOne({ session_id: id });

    if (!report) {
      return res.status(404).json({
        error: 'Report not available yet. The candidate interview may still be in progress or pending.'
      });
    }

    const responses = db.collection('responses').find({ session_id: id });

    res.json({
      success: true,
      session_id: id,
      candidate_name: report.candidate_name,
      overall_score: report.overall_score,
      recommendation: report.recommendation,
      scores_summary: report.scores_summary,
      strengths: report.strengths,
      weaknesses: report.weaknesses,
      responses_transcript: responses.map(r => ({
        question: r.question_text,
        candidate_answer: r.answer_text,
        scores: {
          correctness: r.score_correctness,
          relevance: r.score_relevance,
          depth: r.score_depth,
          clarity: r.score_clarity,
          problem_solving: r.score_problem_solving
        },
        adaptive_action: r.adaptive_action_taken,
        ai_feedback: r.ai_feedback
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
