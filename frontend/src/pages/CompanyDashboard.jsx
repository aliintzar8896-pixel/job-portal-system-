import { apiFetch } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Building2,
  Briefcase,
  Users,
  CheckCircle2,
  Award,
  PlusCircle,
  Globe,
  MapPin,
  FileText,
  Search,
  ExternalLink,
} from 'lucide-react';
import { CandidateReviewModal } from '../components/CandidateReviewModal';
import { PostJobModal } from '../components/PostJobModal';

export const CompanyDashboard = ({ setView }) => {
  const { user, token, updateProfile } = useAuth();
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
  const [postJobModalOpen, setPostJobModalOpen] = useState(false);
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    companyName: user?.companyName || 'Microsoft Corporation India',
    companyWebsite: user?.companyWebsite || 'https://careers.microsoft.com',
    companyIndustry: user?.companyIndustry || 'Software, Enterprise Cloud & AI',
    companySize: user?.companySize || '100,000+ Global Employees',
    companyLocation: user?.companyLocation || 'Hyderabad, Bangalore & Noida',
    companyAbout: user?.companyAbout || 'Microsoft enables digital transformation for the era of an intelligent cloud.',
  });

  const loadData = async () => {
    try {
      const [statsRes, jobsRes, appsRes] = await Promise.all([
        apiFetch('/api/stats/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/jobs'),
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
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileForm);
      setProfileEditing(false);
    } catch (err) {
      // toast shown in context
    }
  };

  return (
    <div className="space-y-6">
      {/* Enterprise Company Banner */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md text-white border border-white/20 font-bold text-2xl flex items-center justify-center flex-shrink-0">
            {profileForm.companyName ? profileForm.companyName[0] : 'C'}
          </div>
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-400/20 text-purple-200 text-xs font-bold uppercase tracking-wider">
              Corporate Recruitment Partner
            </span>
            <h1 className="text-xl sm:text-2xl font-black mt-1">{profileForm.companyName}</h1>
            <p className="text-purple-200 text-xs mt-0.5 flex items-center gap-3">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profileForm.companyLocation}</span>
              <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> {profileForm.companyWebsite}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setProfileEditing(!profileEditing)}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
          >
            {profileEditing ? 'Cancel Edit' : 'Edit Company Brand'}
          </button>
          <button
            onClick={() => setPostJobModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-white text-purple-900 hover:bg-purple-50 font-bold text-xs shadow-md transition flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4 text-purple-700" />
            <span>Post Opportunity</span>
          </button>
        </div>
      </div>

      {/* Editable Company Profile Details (if toggled) */}
      {profileEditing && (
        <form onSubmit={handleProfileSave} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3 text-xs">
          <h3 className="font-bold text-slate-900 text-sm">Update Corporate Overview</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Company Trade Name</label>
              <input
                type="text"
                value={profileForm.companyName}
                onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Careers / Official Website</label>
              <input
                type="text"
                value={profileForm.companyWebsite}
                onChange={(e) => setProfileForm({ ...profileForm, companyWebsite: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Industry Domain</label>
              <input
                type="text"
                value={profileForm.companyIndustry}
                onChange={(e) => setProfileForm({ ...profileForm, companyIndustry: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Organization Size</label>
              <input
                type="text"
                value={profileForm.companySize}
                onChange={(e) => setProfileForm({ ...profileForm, companySize: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">HQ / Campus Location</label>
              <input
                type="text"
                value={profileForm.companyLocation}
                onChange={(e) => setProfileForm({ ...profileForm, companyLocation: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">About Company & Mission</label>
            <textarea
              rows={2}
              value={profileForm.companyAbout}
              onChange={(e) => setProfileForm({ ...profileForm, companyAbout: e.target.value })}
              className="w-full p-2 rounded-lg border border-slate-300"
            ></textarea>
          </div>
          <button type="submit" className="px-4 py-1.5 rounded-lg bg-purple-600 text-white font-bold">
            Save Company Profile
          </button>
        </form>
      )}

      {/* 4 Required KPI Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Posted Jobs</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.postedJobs || jobs.length}</p>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Applicants</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.totalApplicants || applications.length}</p>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Shortlisted</span>
            <p className="text-2xl font-black text-indigo-600 mt-0.5">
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

      {/* Applications & Candidate Evaluation */}
      <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Active Job Applicants</h3>
            <p className="text-xs text-slate-500">Coordinate interviews and finalize corporate offers</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                <th className="pb-2.5">Applicant Name</th>
                <th className="pb-2.5">Applied Position</th>
                <th className="pb-2.5">College & CGPA</th>
                <th className="pb-2.5">Status</th>
                <th className="pb-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app.id || app._id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3 font-bold text-slate-900">{app.studentName}</td>
                  <td className="py-3 text-slate-700">{app.jobTitle}</td>
                  <td className="py-3 text-slate-600">{app.collegeName} (CGPA: {app.cgpa})</td>
                  <td className="py-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-800 border border-purple-200">
                      {app.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => setSelectedApplication(app)}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] transition"
                    >
                      Review Candidate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Candidate Review Modal */}
      {selectedApplication && (
        <CandidateReviewModal
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onStatusUpdated={loadData}
        />
      )}

      {/* Post Job Modal */}
      {postJobModalOpen && (
        <PostJobModal
          onClose={() => setPostJobModalOpen(false)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
