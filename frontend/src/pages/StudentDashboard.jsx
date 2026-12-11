import { apiFetch, apiUrl } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  CheckCircle2,
  Video,
  Award,
  Clock,
  ArrowRight,
  ExternalLink,
  Calendar,
  Building2,
  Upload,
  User,
  Sparkles,
} from 'lucide-react';

export const StudentDashboard = ({ setView, onSelectJob }) => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    applied: 0,
    shortlisted: 0,
    interviews: 0,
    selected: 0,
  });
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [statsRes, appsRes] = await Promise.all([
          apiFetch('/api/stats/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
          apiFetch('/api/applications/my', { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (statsRes.ok) {
          const sData = await statsRes.json();
          setStats(sData.stats || {});
        }

        if (appsRes.ok) {
          const aData = await appsRes.json();
          setApplications(aData.applications || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (token) loadDashboardData();
  }, [token]);

  // Find upcoming interview
  const upcomingInterview = applications.find(
    (a) => a.status === 'interview_scheduled' && a.interviewDetails?.date
  );

  const statusBadge = {
    applied: 'bg-blue-50 text-blue-700 border-blue-200',
    shortlisted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    interview_scheduled: 'bg-purple-50 text-purple-700 border-purple-200 animate-pulse',
    selected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider">
            Student Recruitment Portal
          </span>
          <h1 className="text-xl sm:text-2xl font-black mt-1">Welcome, {user?.name || 'Student'}!</h1>
          <p className="text-white/80 text-xs mt-0.5">
            {user?.college || 'College of Engineering'} • {user?.department || 'Computer Science'} • CGPA {user?.cgpa || '8.92'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setView('student-profile')}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition flex items-center gap-1.5"
          >
            <User className="w-3.5 h-3.5" />
            <span>Edit Profile & Resume</span>
          </button>
          <button
            onClick={() => setView('jobs')}
            className="px-4 py-2 rounded-xl bg-white text-brand-700 hover:bg-slate-50 font-bold text-xs shadow-md transition flex items-center gap-1.5"
          >
            <span>Browse Openings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4 Required Student Dashboard Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Applied */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Applied Jobs</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.applied || 0}</p>
          </div>
        </div>

        {/* Shortlisted */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Shortlisted</span>
            <p className="text-2xl font-black text-indigo-600 mt-0.5">{stats.shortlisted || 0}</p>
          </div>
        </div>

        {/* Interviews */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Interviews</span>
            <p className="text-2xl font-black text-purple-600 mt-0.5">{stats.interviews || 0}</p>
          </div>
        </div>

        {/* Selected */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Selected / Offers</span>
            <p className="text-2xl font-black text-emerald-600 mt-0.5">{stats.selected || 0}</p>
          </div>
        </div>
      </div>

      {/* Upcoming Interview Alert (if present) */}
      {upcomingInterview && (
        <div className="p-5 bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-2xl shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-400/20 text-purple-200 font-bold text-[11px] uppercase tracking-wider">
                Upcoming Live Interview
              </span>
              <span className="text-xs text-purple-200 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {upcomingInterview.interviewDetails.date} at {upcomingInterview.interviewDetails.time}
              </span>
            </div>
            <h3 className="text-lg font-bold">
              {upcomingInterview.jobTitle} • {upcomingInterview.company}
            </h3>
            <p className="text-xs text-purple-200">
              Round: <strong>{upcomingInterview.interviewDetails.roundName || 'Technical Round'}</strong>
              {upcomingInterview.interviewDetails.notes && ` — "${upcomingInterview.interviewDetails.notes}"`}
            </p>
          </div>

          {upcomingInterview.interviewDetails.link && (
            <a
              href={upcomingInterview.interviewDetails.link}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-2 shadow-md transition flex-shrink-0"
            >
              <Video className="w-4 h-4" />
              <span>Join Interview Call</span>
            </a>
          )}
        </div>
      )}

      {/* Grid: Recent Applications & Quick Profile Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications Table */}
        <div className="lg:col-span-2 p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Recent Job Applications</h3>
              <p className="text-xs text-slate-500">Live recruitment status and stage history</p>
            </div>
            <button
              onClick={() => setView('application-tracking')}
              className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
            >
              <span>View Full Tracker</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {applications.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              You haven't submitted any applications yet. Browse active openings to apply!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="pb-2">Role & Company</th>
                    <th className="pb-2">Applied Date</th>
                    <th className="pb-2">Current Status</th>
                    <th className="pb-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.slice(0, 5).map((app) => (
                    <tr key={app.id || app._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3">
                        <p className="font-bold text-slate-900">{app.jobTitle}</p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-400" /> {app.company}
                        </p>
                      </td>
                      <td className="py-3 text-slate-500 text-[11px]">
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            statusBadge[app.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {app.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => setView('application-tracking')}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Profile Card & Resume Status */}
        <div className="space-y-4">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-base">
                {user?.name ? user.name[0].toUpperCase() : 'S'}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm leading-tight">{user?.name}</h4>
                <p className="text-xs text-slate-500">{user?.department || 'B.Tech CSE'}</p>
                <span className="inline-block mt-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Profile 95% Complete
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>College:</span>
                <span className="font-bold text-slate-800 text-right">{user?.college || 'DTU'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Roll Number:</span>
                <span className="font-bold text-slate-800">{user?.rollNumber || '21CS042'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Current CGPA:</span>
                <span className="font-bold text-emerald-700">{user?.cgpa ? `${user.cgpa} / 10` : '8.92'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Active Resume:</span>
                <a
                  href={apiUrl(user?.resumeUrl || '/uploads/resumes/sample-priya-sharma-resume.pdf')}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-brand-600 underline truncate max-w-[130px]"
                >
                  {user?.resumeOriginalName || 'Priya_Resume.pdf'}
                </a>
              </div>
            </div>

            <button
              onClick={() => setView('student-profile')}
              className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition flex items-center justify-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" />
              <span>Update Profile & Skills</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
