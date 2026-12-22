import { db } from '../config/db.js';

export function requireApiKey(req, res, next) {
  const apiKey = req.headers['x-api-key'] || req.query.apiKey;

  if (!apiKey) {
    return res.status(401).json({
      error: 'Unauthorized: Missing API Key.',
      hint: 'Provide your API key via the x-api-key HTTP header or apiKey query parameter.'
    });
  }

  const user = db.collection('users').findOne({ api_key: apiKey });
  if (!user) {
    return res.status(403).json({
      error: 'Forbidden: Invalid API Key provided.'
    });
  }

  req.recruiter = user;
  next();
}
