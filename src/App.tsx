import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

// Learner pages (18)
import { DashboardPage } from './pages/learner/DashboardPage';
import { CommunityPage } from './pages/learner/CommunityPage';
import { LearningPage } from './pages/learner/LearningPage';
import { ContinueLearningPage } from './pages/learner/ContinueLearningPage';
import { RecommendationsPage } from './pages/learner/RecommendationsPage';
import { ExplorePage } from './pages/learner/ExplorePage';
import { AssessmentsPage } from './pages/learner/AssessmentsPage';
import { AssessmentTakePage } from './pages/learner/AssessmentTakePage';
import { QuizPage } from './pages/learner/QuizPage';
import { ProjectsPage } from './pages/learner/ProjectsPage';
import { PeerReviewPage } from './pages/learner/PeerReviewPage';
import { PeerToPeerLearningPage } from './pages/learner/PeerToPeerLearningPage';
import { ShortsPage } from './pages/learner/ShortsPage';
import { MyShortsPage } from './pages/learner/MyShortsPage';
import { CareerMapPage } from './pages/learner/CareerMapPage';
import { CareerPage } from './pages/learner/CareerPage';
import { ProfilePage } from './pages/learner/ProfilePage';
import { SettingsPage } from './pages/learner/SettingsPage';

// HR pages (9)
import { HrDashboardPage } from './pages/hr/HrDashboardPage';
import { HrJobsPage } from './pages/hr/HrJobsPage';
import { HrCandidatesPage } from './pages/hr/HrCandidatesPage';
import { HrCandidateProfilePage } from './pages/hr/HrCandidateProfilePage';
import { HrPipelinePage } from './pages/hr/HrPipelinePage';
import { HrInterviewsPage } from './pages/hr/HrInterviewsPage';
import { HrTalentPoolPage } from './pages/hr/HrTalentPoolPage';
import { HrAnalyticsPage } from './pages/hr/HrAnalyticsPage';
import { HrReportsPage } from './pages/hr/HrReportsPage';

// Admin pages (12)
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminModerationPage } from './pages/admin/AdminModerationPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminCoursesPage } from './pages/admin/AdminCoursesPage';
import { AdminShortsPage } from './pages/admin/AdminShortsPage';
import { AdminAssessmentsPage } from './pages/admin/AdminAssessmentsPage';
import { AdminJobsPage } from './pages/admin/AdminJobsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminAuditPage } from './pages/admin/AdminAuditPage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Learner portal (17 in Shell + 1 distraction-free exam runner) */}
            <Route path="/dashboard" element={<Shell portal="learner"><DashboardPage /></Shell>} />
            <Route path="/community" element={<Shell portal="learner"><CommunityPage /></Shell>} />
            <Route path="/learning" element={<Shell portal="learner"><LearningPage /></Shell>} />
            <Route path="/continue-learning" element={<Shell portal="learner"><ContinueLearningPage /></Shell>} />
            <Route path="/recommendations" element={<Shell portal="learner"><RecommendationsPage /></Shell>} />
            <Route path="/explore" element={<Shell portal="learner"><ExplorePage /></Shell>} />
            <Route path="/assessments" element={<Shell portal="learner"><AssessmentsPage /></Shell>} />
            <Route path="/assessment-take" element={<AssessmentTakePage />} />
            <Route path="/quiz" element={<Shell portal="learner"><QuizPage /></Shell>} />
            <Route path="/projects" element={<Shell portal="learner"><ProjectsPage /></Shell>} />
            <Route path="/peer-review" element={<Shell portal="learner"><PeerReviewPage /></Shell>} />
            <Route path="/peer-to-peer-learning" element={<Shell portal="learner"><PeerToPeerLearningPage /></Shell>} />
            <Route path="/shorts" element={<Shell portal="learner"><ShortsPage /></Shell>} />
            <Route path="/my-shorts" element={<Shell portal="learner"><MyShortsPage /></Shell>} />
            <Route path="/career-map" element={<Shell portal="learner"><CareerMapPage /></Shell>} />
            <Route path="/career" element={<Shell portal="learner"><CareerPage /></Shell>} />
            <Route path="/profile" element={<Shell portal="learner"><ProfilePage /></Shell>} />
            <Route path="/settings" element={<Shell portal="learner"><SettingsPage /></Shell>} />

            {/* HR portal (9) */}
            <Route path="/hr" element={<Shell portal="hr"><HrDashboardPage /></Shell>} />
            <Route path="/hr/jobs" element={<Shell portal="hr"><HrJobsPage /></Shell>} />
            <Route path="/hr/candidates" element={<Shell portal="hr"><HrCandidatesPage /></Shell>} />
            <Route path="/hr/candidate-profile" element={<Shell portal="hr"><HrCandidateProfilePage /></Shell>} />
            <Route path="/hr/pipeline" element={<Shell portal="hr"><HrPipelinePage /></Shell>} />
            <Route path="/hr/interviews" element={<Shell portal="hr"><HrInterviewsPage /></Shell>} />
            <Route path="/hr/talent-pool" element={<Shell portal="hr"><HrTalentPoolPage /></Shell>} />
            <Route path="/hr/analytics" element={<Shell portal="hr"><HrAnalyticsPage /></Shell>} />
            <Route path="/hr/reports" element={<Shell portal="hr"><HrReportsPage /></Shell>} />

            {/* Admin portal (12) */}
            <Route path="/admin" element={<Shell portal="admin"><AdminDashboardPage /></Shell>} />
            <Route path="/admin/users" element={<Shell portal="admin"><AdminUsersPage /></Shell>} />
            <Route path="/admin/content" element={<Shell portal="admin"><AdminContentPage /></Shell>} />
            <Route path="/admin/moderation" element={<Shell portal="admin"><AdminModerationPage /></Shell>} />
            <Route path="/admin/projects" element={<Shell portal="admin"><AdminProjectsPage /></Shell>} />
            <Route path="/admin/courses" element={<Shell portal="admin"><AdminCoursesPage /></Shell>} />
            <Route path="/admin/shorts" element={<Shell portal="admin"><AdminShortsPage /></Shell>} />
            <Route path="/admin/assessments" element={<Shell portal="admin"><AdminAssessmentsPage /></Shell>} />
            <Route path="/admin/jobs" element={<Shell portal="admin"><AdminJobsPage /></Shell>} />
            <Route path="/admin/analytics" element={<Shell portal="admin"><AdminAnalyticsPage /></Shell>} />
            <Route path="/admin/settings" element={<Shell portal="admin"><AdminSettingsPage /></Shell>} />
            <Route path="/admin/audit" element={<Shell portal="admin"><AdminAuditPage /></Shell>} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </HashRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}
