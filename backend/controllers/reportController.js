import { db } from '../config/db.js';

export function getReportBySessionId(req, res) {
  try {
    const { sessionId } = req.params;
    const report = db.collection('reports').findOne({ session_id: sessionId });

    if (!report) {
      return res.status(404).json({ error: 'Report not found for this session.' });
    }

    const session = db.collection('interview_sessions').findById(sessionId);
    const responses = db.collection('responses').find({ session_id: sessionId });
    const interview = session ? db.collection('interviews').findById(session.interview_id) : null;

    res.json({
      report,
      session,
      interview,
      responses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function getAnalyticsSummary(req, res) {
  try {
    const reportsCol = db.collection('reports');
    const sessionsCol = db.collection('interview_sessions');
    const allReports = reportsCol.find();
    const allSessions = sessionsCol.find();

    const totalSessions = allSessions.length;
    const completedSessions = allSessions.filter(s => s.status === 'completed').length;
    const inProgressSessions = allSessions.filter(s => s.status === 'in_progress').length;

    let totalScoreSum = 0;
    const dimensionSums = {
      correctness: 0,
      relevance: 0,
      depth: 0,
      clarity: 0,
      problem_solving: 0
    };
    const recommendationCounts = {
      'Strong Hire': 0,
      'Hire': 0,
      'Lean Hire / Re-evaluate': 0,
      'Not Recommended': 0
    };

    allReports.forEach(r => {
      totalScoreSum += Number(r.overall_score || 0);
      if (r.scores_summary) {
        dimensionSums.correctness += Number(r.scores_summary.correctness || 0);
        dimensionSums.relevance += Number(r.scores_summary.relevance || 0);
        dimensionSums.depth += Number(r.scores_summary.depth || 0);
        dimensionSums.clarity += Number(r.scores_summary.clarity || 0);
        dimensionSums.problem_solving += Number(r.scores_summary.problem_solving || 0);
      }
      if (r.recommendation) {
        recommendationCounts[r.recommendation] = (recommendationCounts[r.recommendation] || 0) + 1;
      }
    });

    const reportCount = allReports.length || 1;
    const averageOverallScore = Number((totalScoreSum / reportCount).toFixed(1));

    const dimensionAverages = {
      correctness: Number((dimensionSums.correctness / reportCount).toFixed(1)),
      relevance: Number((dimensionSums.relevance / reportCount).toFixed(1)),
      depth: Number((dimensionSums.depth / reportCount).toFixed(1)),
      clarity: Number((dimensionSums.clarity / reportCount).toFixed(1)),
      problem_solving: Number((dimensionSums.problem_solving / reportCount).toFixed(1))
    };

    res.json({
      totalSessions,
      completedSessions,
      inProgressSessions,
      totalReports: allReports.length,
      averageOverallScore,
      dimensionAverages,
      recommendationCounts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
