import { apiFetch, apiUrl } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Briefcase,
  Users,
  CheckCircle2,
  Award,
  PlusCircle,
  Edit3,
  Trash2,
  FileText,
  Calendar,
  Building2,
  Download,
  Filter,
  Eye,
} from 'lucide-react';
import { CandidateReviewModal } from '../components/CandidateReviewModal';
import { PostJobModal } from '../components/PostJobModal';

export const RecruiterDashboard = () => {
  const { user, token } = useAuth();
  const { addToast } = useToast();

  const [stats, setStats] = useState({
    postedJobs: 0,
    totalApplicants: 0,
    shortlisted: 0,
    selected: 0,
  });
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [postJobModalOpen, setPostJobModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('applications'); // 'applications' or 'jobs'
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [statsRes, jobsRes, appsRes] = await Promise.all([
        apiFetch('/api/stats/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch(`/api/jobs?recruiterId=${user?.id || user?._id}`),
        apiFetch('/api/applications/recruiter', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (statsRes.ok) {
        const s = await statsRes.json();
        setStats(s.stats || {});
      }
      if (jobsRes.ok) {
        const j = await jobsRes.json();
        setJobs(j.jobs || []);
      }
      if (appsRes.ok) {
        const a = await appsRes.json();
        setApplications(a.applications || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job vacancy?')) return;
    try {
      const res = await apiFetch(`/api/jobs/${jobId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        addToast('Job deleted successfully.', 'info');
        loadData();
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const statusBadge = {
    applied: 'bg-blue-50 text-blue-700 border-blue-200',
    shortlisted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    interview_scheduled: 'bg-purple-50 text-purple-700 border-purple-200',
    selected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider">
            Recruitment & Hiring Desk
          </span>
          <h1 className="text-xl sm:text-2xl font-black mt-1">{user?.name || 'Recruiter'}</h1>
          <p className="text-white/80 text-xs mt-0.5">
            {user?.designation || 'Senior Talent Partner'} • {user?.companyName || 'Google Cloud India'}
          </p>
        </div>

        <button
          onClick={() => {
            setEditingJob(null);
            setPostJobModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-white text-blue-800 hover:bg-slate-50 font-bold text-xs shadow-md transition flex items-center gap-1.5 flex-shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-blue-700" />
          <span>Post New Vacancy</span>
        </button>
      </div>

      {/* 4 Required KPI Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Posted Jobs</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.postedJobs || jobs.length}</p>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Applicants</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.totalApplicants || applications.length}</p>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Shortlisted</span>
            <p className="text-2xl font-black text-purple-600 mt-0.5">
              {stats.shortlisted || applications.filter((a) => a.status === 'shortlisted').length}
            </p>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Selected / Hired</span>
            <p className="text-2xl font-black text-emerald-600 mt-0.5">
              {stats.selected || applications.filter((a) => a.status === 'selected').length}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs for Candidates vs Posted Jobs */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('applications')}
          className={`pb-2.5 transition flex items-center gap-2 ${
            activeTab === 'applications'
              ? 'text-brand-600 border-b-2 border-brand-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Candidate Applications ({applications.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('jobs')}
          className={`pb-2.5 transition flex items-center gap-2 ${
            activeTab === 'jobs'
              ? 'text-brand-600 border-b-2 border-brand-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>My Job Postings ({jobs.length})</span>
        </button>
      </div>

      {/* Tab 1: Candidates Management Table */}
      {activeTab === 'applications' && (
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Applicant Roster</h3>
              <p className="text-xs text-slate-500">Review student profiles, download resumes, and schedule interviews</p>
            </div>
          </div>

          {applications.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500">
              No applications received for your posted jobs yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="pb-2.5">Candidate Name</th>
                    <th className="pb-2.5">Applied Position</th>
                    <th className="pb-2.5">College & CGPA</th>
                    <th className="pb-2.5">Resume</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id || app._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5">
                        <p className="font-bold text-slate-900">{app.studentName}</p>
                        <p className="text-[11px] text-slate-500">{app.studentEmail}</p>
                      </td>
                      <td className="py-3.5">
                        <p className="font-bold text-slate-800">{app.jobTitle}</p>
                        <p className="text-[11px] text-slate-400">{new Date(app.appliedAt).toLocaleDateString()}</p>
                      </td>
                      <td className="py-3.5">
                        <p className="text-slate-800 font-semibold">{app.collegeName || 'DTU'}</p>
                        <p className="text-[11px] text-emerald-700 font-bold">CGPA: {app.cgpa || '8.92'}</p>
                      </td>
                      <td className="py-3.5">
                        <a
                          href={apiUrl(app.resumeUrl || '/uploads/resumes/sample-priya-sharma-resume.pdf')}
                          target="_blank"
                          rel="noreferrer"
                          download
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 hover:bg-emerald-100 transition"
                        >
                          <Download className="w-3 h-3" />
                          <span>PDF Resume</span>
                        </a>
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            statusBadge[app.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {app.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => setSelectedApplication(app)}
                          className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-[11px] transition shadow-xs"
                        >
                          Review & Schedule
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Posted Jobs Management */}
      {activeTab === 'jobs' && (
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Active Job Postings</h3>
              <p className="text-xs text-slate-500">Manage vacancies, requirements, and candidate pipelines</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="pb-2.5">Job Title</th>
                  <th className="pb-2.5">Type & Location</th>
                  <th className="pb-2.5">Salary Package</th>
                  <th className="pb-2.5">Cutoff CGPA</th>
                  <th className="pb-2.5">Applicants</th>
                  <th className="pb-2.5 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id || job._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 font-bold text-slate-900">{job.title}</td>
                    <td className="py-3.5 text-slate-600">
                      {job.jobType} • {job.location}
                    </td>
                    <td className="py-3.5 font-bold text-slate-800">{job.salary || 'Competitive'}</td>
                    <td className="py-3.5 text-slate-600">{job.minCgpa ? `${job.minCgpa} CGPA` : 'Open'}</td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold text-[11px]">
                        {job.applicantsCount || 0} applied
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEditingJob(job);
                            setPostJobModalOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition"
                          title="Edit Job"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteJob(job.id || job._id)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete Job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Candidate Review Modal */}
      {selectedApplication && (
        <CandidateReviewModal
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onStatusUpdated={loadData}
        />
      )}

      {/* Post/Edit Job Modal */}
      {postJobModalOpen && (
        <PostJobModal
          initialJob={editingJob}
          onClose={() => {
            setPostJobModalOpen(false);
            setEditingJob(null);
          }}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
