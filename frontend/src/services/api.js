const API_BASE = '/api';

function getHeaders() {
  const token = localStorage.getItem('its_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  // Auth
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to login');
    return data;
  },

  async register(payload) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to register');
    return data;
  },

  async getProfile() {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to get profile');
    return data.user;
  },

  async regenerateApiKey() {
    const res = await fetch(`${API_BASE}/auth/api-key/regenerate`, {
      method: 'POST',
      headers: getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to regenerate API key');
    return data;
  },

  // Interviews
  async getInterviews() {
    const res = await fetch(`${API_BASE}/interviews`);
    const data = await res.json();
    return data.interviews || [];
  },

  async getInterview(id) {
    const res = await fetch(`${API_BASE}/interviews/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Interview not found');
    return data;
  },

  async createInterview(payload) {
    const res = await fetch(`${API_BASE}/interviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create interview');
    return data.interview;
  },

  async deleteInterview(id) {
    const res = await fetch(`${API_BASE}/interviews/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete interview');
    return data;
  },

  // Sessions
  async startSession(payload) {
    const res = await fetch(`${API_BASE}/sessions/start`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to start interview');
    return data;
  },

  async submitAnswer(sessionId, answerText) {
    const res = await fetch(`${API_BASE}/sessions/${sessionId}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer_text: answerText })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit answer');
    return data;
  },

  async finishSession(sessionId) {
    const res = await fetch(`${API_BASE}/sessions/${sessionId}/finish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to conclude interview');
    return data;
  },

  async getSession(id) {
    const res = await fetch(`${API_BASE}/sessions/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Session not found');
    return data;
  },

  async getSessions() {
    const res = await fetch(`${API_BASE}/sessions`);
    const data = await res.json();
    return data.sessions || [];
  },

  // Reports
  async getReport(sessionId) {
    const res = await fetch(`${API_BASE}/reports/session/${sessionId}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Report not found');
    return data;
  },

  async getAnalyticsSummary() {
    const res = await fetch(`${API_BASE}/reports/analytics/summary`);
    const data = await res.json();
    return data;
  },

  // IaaS external API test calls
  async testIaaSSessionCreate(apiKey, payload) {
    const res = await fetch(`${API_BASE}/v1/iaas/sessions/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'IaaS Request Failed');
    return data;
  },

  async testIaaSGetReport(apiKey, sessionId) {
    const res = await fetch(`${API_BASE}/v1/iaas/sessions/${sessionId}/report`, {
      headers: { 'x-api-key': apiKey }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'IaaS Report Fetch Failed');
    return data;
  }
};
