import React, { useState } from 'react';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { JobsPage } from './pages/JobsPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { RecruiterDashboard } from './pages/RecruiterDashboard';
import { CompanyDashboard } from './pages/CompanyDashboard';
import { CollegeDashboard } from './pages/CollegeDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { CompanyProfilePage } from './pages/CompanyProfilePage';
import { CollegeProfilePage } from './pages/CollegeProfilePage';
import { ApplicationTrackingPage } from './pages/ApplicationTrackingPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { JobDetailsModal } from './components/JobDetailsModal';
import { ApplyJobModal } from './components/ApplyJobModal';
import { PostJobModal } from './components/PostJobModal';

function MainApp() {
  const { user } = useAuth();
  const [currentView, setView] = useState('home');
  const [selectedJobForDetails, setSelectedJobForDetails] = useState(null);
  const [selectedJobForApply, setSelectedJobForApply] = useState(null);
  const [postJobModalOpen, setPostJobModalOpen] = useState(false);
  const [jobSearchFilter, setJobSearchFilter] = useState(null);

  const isDashboardView =
    user &&
    [
      'student-dashboard',
      'recruiter-dashboard',
      'company-dashboard',
      'college-dashboard',
      'admin-dashboard',
      'student-profile',
      'application-tracking',
    ].includes(currentView);

  const handleApplyClick = (job) => {
    if (!user) {
      setView('login');
      return;
    }
    setSelectedJobForApply(job);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-brand-600 selection:text-white">
      {/* Top Navbar */}
      <Navbar currentView={currentView} setView={setView} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {isDashboardView ? (
          <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto">
            {/* Role Sidebar */}
            <Sidebar currentView={currentView} setView={setView} />

            {/* Dashboard Inner Screen */}
            <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
              {currentView === 'student-dashboard' && (
                <StudentDashboard setView={setView} onSelectJob={setSelectedJobForDetails} />
              )}
              {currentView === 'recruiter-dashboard' && <RecruiterDashboard setView={setView} />}
              {currentView === 'company-dashboard' && <CompanyDashboard setView={setView} />}
              {currentView === 'college-dashboard' && <CollegeDashboard setView={setView} />}
              {currentView === 'admin-dashboard' && <AdminDashboard />}
              {currentView === 'student-profile' && <StudentProfilePage />}
              {currentView === 'application-tracking' && <ApplicationTrackingPage setView={setView} />}
            </main>
          </div>
        ) : (
          <main className="flex-1">
            {currentView === 'home' && (
              <HomePage
                setView={setView}
                onSelectJob={setSelectedJobForDetails}
                setJobSearchFilter={setJobSearchFilter}
              />
            )}
            {currentView === 'jobs' && (
              <JobsPage
                onSelectJob={setSelectedJobForDetails}
                onApplyClick={handleApplyClick}
                initialFilter={jobSearchFilter}
              />
            )}
            {currentView === 'about' && <AboutPage setView={setView} />}
            {currentView === 'contact' && <ContactPage />}
            {currentView === 'login' && <AuthPage initialMode="login" setView={setView} />}
            {currentView === 'register' && <AuthPage initialMode="register" setView={setView} />}
            {currentView === 'company-profile' && (
              <div className="p-4 sm:p-6 lg:p-8">
                <CompanyProfilePage onSelectJob={setSelectedJobForDetails} />
              </div>
            )}
            {currentView === 'college-profile' && (
              <div className="p-4 sm:p-6 lg:p-8">
                <CollegeProfilePage />
              </div>
            )}
            {currentView === 'notifications' && (
              <div className="p-4 sm:p-6 lg:p-8">
                <NotificationsPage setView={setView} />
              </div>
            )}
            {currentView === 'post-job' && (
              <div className="max-w-3xl mx-auto p-6">
                <PostJobModal
                  onClose={() => setView('recruiter-dashboard')}
                  onSuccess={() => setView('recruiter-dashboard')}
                />
              </div>
            )}
          </main>
        )}
      </div>

      {/* Global Footer */}
      <Footer setView={setView} />

      {/* Global Modals */}
      {selectedJobForDetails && (
        <JobDetailsModal
          job={selectedJobForDetails}
          onClose={() => setSelectedJobForDetails(null)}
          onApplyClick={handleApplyClick}
        />
      )}

      {selectedJobForApply && (
        <ApplyJobModal
          job={selectedJobForApply}
          onClose={() => setSelectedJobForApply(null)}
          onSuccess={() => {
            setSelectedJobForApply(null);
            setView('application-tracking');
          }}
        />
      )}

      {postJobModalOpen && (
        <PostJobModal
          onClose={() => setPostJobModalOpen(false)}
          onSuccess={() => {
            setPostJobModalOpen(false);
            setView('recruiter-dashboard');
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ToastProvider>
  );
}
