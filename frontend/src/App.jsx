import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CandidateChatPage from './pages/CandidateChatPage';
import CandidateReportPage from './pages/CandidateReportPage';
import RecruiterDashboardPage from './pages/RecruiterDashboardPage';
import InterviewBuilderPage from './pages/InterviewBuilderPage';
import IaaSDocsPage from './pages/IaaSDocsPage';
import ExternalAtsDemoPage from './pages/ExternalAtsDemoPage';
import EmbedInterviewPage from './pages/EmbedInterviewPage';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/interview" element={<CandidateChatPage />} />
          <Route path="/interview/:sessionId" element={<CandidateChatPage />} />
          <Route path="/report/:sessionId" element={<CandidateReportPage />} />
          <Route path="/recruiter" element={<RecruiterDashboardPage />} />
          <Route path="/recruiter/new-interview" element={<InterviewBuilderPage />} />
          <Route path="/iaas-docs" element={<IaaSDocsPage />} />
          <Route path="/ats-demo" element={<ExternalAtsDemoPage />} />
          <Route path="/embed/:sessionId" element={<EmbedInterviewPage />} />
        </Routes>
      </main>
    </div>
  );
}
