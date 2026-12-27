import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { ToastProvider } from './context/ToastContext.tsx';

// Public pages (Home + role-based Auth)
import { HomePage } from './pages/HomePage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';

// Learner pages (18)
import { DashboardPage } from './pages/learner/DashboardPage.tsx';
import { LearningPage } from './pages/learner/LearningPage.tsx';
import { ContinueLearningPage } from './pages/learner/ContinueLearningPage.tsx';
import { RecommendationsPage } from './pages/learner/RecommendationsPage.tsx';
import { ExplorePage } from './pages/learner/ExplorePage.tsx';
import { AssessmentsPage } from './pages/learner/AssessmentsPage.tsx';
import { AssessmentTakePage } from './pages/learner/AssessmentTakePage.tsx';
import { QuizPage } from './pages/learner/QuizPage.tsx';
import { ProjectsPage } from './pages/learner/ProjectsPage.tsx';
import { PeerReviewPage } from './pages/learner/PeerReviewPage.tsx';
import { PeerToPeerLearningPage } from './pages/learner/PeerToPeerLearningPage.tsx';
import { ShortsPage } from './pages/learner/ShortsPage.tsx';
import { MyShortsPage } from './pages/learner/MyShortsPage.tsx';
import { CareerMapPage } from './pages/learner/CareerMapPage.tsx';
import { CareerPage } from './pages/learner/CareerPage.tsx';
import { ProfilePage } from './pages/learner/ProfilePage.tsx';
import { SettingsPage } from './pages/learner/SettingsPage.tsx';

// HR pages (9)
import { HrDashboardPage } from './pages/hr/HrDashboardPage.tsx';
import { HrJobsPage } from './pages/hr/HrJobsPage.tsx';
import { HrCandidatesPage } from './pages/hr/HrCandidatesPage.tsx';
import { HrCandidateProfilePage } from './pages/hr/HrCandidateProfilePage.tsx';
import { HrPipelinePage } from './pages/hr/HrPipelinePage.tsx';
import { HrInterviewsPage } from './pages/hr/HrInterviewsPage.tsx';
import { HrTalentPoolPage } from './pages/hr/HrTalentPoolPage.tsx';
import { HrAnalyticsPage } from './pages/hr/HrAnalyticsPage.tsx';
import { HrReportsPage } from './pages/hr/HrReportsPage.tsx';

// Admin pages (12)
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';
import { AdminUsersPage } from './pages/admin/AdminUsersPage.tsx';
import { AdminContentPage } from './pages/admin/AdminContentPage.tsx';
import { AdminModerationPage } from './pages/admin/AdminModerationPage.tsx';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage.tsx';
import { AdminCoursesPage } from './pages/admin/AdminCoursesPage.tsx';
import { AdminShortsPage } from './pages/admin/AdminShortsPage.tsx';
import { AdminAssessmentsPage } from './pages/admin/AdminAssessmentsPage.tsx';
import { AdminJobsPage } from './pages/admin/AdminJobsPage.tsx';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage.tsx';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage.tsx';
import { AdminAuditPage } from './pages/admin/AdminAuditPage.tsx';
import { AdminProfilePage } from './pages/admin/AdminProfilePage.tsx';
import { AdminUsersNewPage } from './pages/admin/AdminUsersNewPage.tsx';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <HashRouter>
            <Routes>
              {/* Public Home & Role-Based Auth */}
              <Route path="/" element={<HomePage />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

            {/* Learner portal (17 in Shell + 1 distraction-free exam runner) */}
            <Route path="/dashboard" element={<Shell portal="learner"><DashboardPage /></Shell>} />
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
            <Route path="/admin/profile" element={<AdminProfilePage />} />
            <Route path="/admin/users/new" element={<AdminUsersNewPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </HashRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
