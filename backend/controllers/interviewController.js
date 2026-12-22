import { db } from '../config/db.js';

export function listInterviews(req, res) {
  try {
    const interviewsCol = db.collection('interviews');
    const questionsCol = db.collection('questions');
    const sessionsCol = db.collection('interview_sessions');

    const all = interviewsCol.find();
    const enriched = all.map(intv => {
      const qCount = questionsCol.find({ interview_id: intv.id }).length;
      const sCount = sessionsCol.find({ interview_id: intv.id }).length;
      return {
        ...intv,
        questionCount: qCount,
        sessionCount: sCount
      };
    });

    res.json({ interviews: enriched });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function getInterviewById(req, res) {
  try {
    const { id } = req.params;
    const interview = db.collection('interviews').findById(id);
    if (!interview) {
      return res.status(404).json({ error: 'Interview not found.' });
    }

    const questions = db.collection('questions').find({ interview_id: id });
    res.json({
      interview,
      questions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function createInterview(req, res) {
  try {
    const { title, description, topic = 'Full-Stack', difficulty_level = 'medium', duration_minutes = 20, initial_questions = [] } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Interview title is required.' });
    }

    const interviewsCol = db.collection('interviews');
    const questionsCol = db.collection('questions');

    const newInterview = interviewsCol.insertOne({
      title,
      description: description || `Technical interview for ${title}`,
      topic,
      difficulty_level,
      duration_minutes: Number(duration_minutes) || 20,
      created_by: req.user?.id || 'system',
      status: 'active'
    });

    // Add initial questions if provided
    if (Array.isArray(initial_questions) && initial_questions.length > 0) {
      initial_questions.forEach(q => {
        questionsCol.insertOne({
          interview_id: newInterview.id,
          topic: q.topic || topic,
          difficulty_level: q.difficulty_level || difficulty_level,
          question_text: q.question_text,
          expected_answer: q.expected_answer || ''
        });
      });
    }

    res.status(201).json({
      message: 'Interview created successfully',
      interview: newInterview
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function addQuestion(req, res) {
  try {
    const { id } = req.params;
    const { question_text, expected_answer, topic, difficulty_level } = req.body;

    if (!question_text) {
      return res.status(400).json({ error: 'question_text is required.' });
    }

    const interview = db.collection('interviews').findById(id);
    if (!interview) {
      return res.status(404).json({ error: 'Interview not found.' });
    }

    const q = db.collection('questions').insertOne({
      interview_id: id,
      topic: topic || interview.topic,
      difficulty_level: difficulty_level || interview.difficulty_level,
      question_text,
      expected_answer: expected_answer || ''
    });

    res.status(201).json({ message: 'Question added successfully', question: q });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function deleteInterview(req, res) {
  try {
    const { id } = req.params;
    const interview = db.collection('interviews').findById(id);
    if (!interview) {
      return res.status(404).json({ error: 'Interview not found.' });
    }
    const questions = db.collection('questions').find({ interview_id: id });
    questions.forEach(q => db.collection('questions').deleteOne({ id: q.id }));
    db.collection('interviews').deleteOne({ id });
    res.json({ message: 'Interview deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
