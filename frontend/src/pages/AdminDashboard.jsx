import { apiFetch } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ShieldCheck,
  Users,
  Building2,
  GraduationCap,
  Briefcase,
  FileText,
  CheckCircle,
  XCircle,
  Trash2,
  Search,
  Activity,
  AlertTriangle,
} from 'lucide-react';

export const AdminDashboard = () => {
  const { token } = useAuth();
  const { addToast } = useToast();

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCompanies: 0,
    totalRecruiters: 0,
    totalColleges: 0,
    totalJobs: 0,
    totalApplications: 0,
  });
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [roleFilter, setRoleFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'jobs'

  const loadData = async () => {
    try {
      const [statsRes, usersRes, jobsRes] = await Promise.all([
        apiFetch('/api/stats/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/jobs'),
      ]);

      if (statsRes.ok) {
        const s = await statsRes.json();
        setStats(s.stats || {});
      }
      if (usersRes.ok) {
        const u = await usersRes.json();
        setUsers(u.users || []);
      }
      if (jobsRes.ok) {
        const j = await jobsRes.json();
        setJobs(j.jobs || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const toggleVerify = async (userId) => {
    try {
      const res = await apiFetch(`/api/admin/users/${userId}/verify`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message, 'success');
        loadData();
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to remove this job post as administrator?')) return;
    try {
      const res = await apiFetch(`/api/jobs/${jobId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        addToast('Job post removed by platform administrator.', 'info');
        loadData();
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const matchesSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-rose-800 via-rose-700 to-slate-900 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider">
            Superadmin Governance Center
          </span>
          <h1 className="text-xl sm:text-2xl font-black mt-1">Platform Administration & Compliance</h1>
          <p className="text-rose-100 text-xs mt-0.5">
            Oversee user verifications, enterprise recruiting partnerships, college records, and job moderation.
          </p>
        </div>
      </div>

      {/* 5 Required Admin Dashboard Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Students</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalStudents || 1}</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Companies</span>
            <Building2 className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalCompanies || 1}</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Colleges</span>
            <GraduationCap className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalColleges || 1}</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Jobs</span>
            <Briefcase className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalJobs || jobs.length}</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Applications</span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.totalApplications || 3}</p>
        </div>
      </div>

      {/* Tabs: Users vs Jobs Moderation */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-2.5 transition flex items-center gap-1.5 ${
            activeTab === 'users' ? 'text-rose-600 border-b-2 border-rose-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Verification & Moderation ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('jobs')}
          className={`pb-2.5 transition flex items-center gap-1.5 ${
            activeTab === 'jobs' ? 'text-rose-600 border-b-2 border-rose-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Job Postings Moderation ({jobs.length})</span>
        </button>
      </div>

      {/* Tab 1: User Management Table */}
      {activeTab === 'users' && (
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Registered Platform Users</h3>
              <p className="text-slate-500">Verify company & recruiter credentials or manage access privileges</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search user name or email..."
                  className="bg-transparent focus:outline-hidden text-slate-800"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-medium"
              >
                <option value="All">All Roles</option>
                <option value="student">Students</option>
                <option value="recruiter">Recruiters</option>
                <option value="company">Companies</option>
                <option value="college">Colleges</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="pb-2.5">User Identity</th>
                  <th className="pb-2.5">Assigned Role</th>
                  <th className="pb-2.5">Affiliation / College</th>
                  <th className="pb-2.5">Verification Status</th>
                  <th className="pb-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id || u._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3">
                      <p className="font-bold text-slate-900">{u.name}</p>
                      <p className="text-[11px] text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 text-slate-600">
                      {u.college || u.companyName || u.institutionCode || 'Platform User'}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          u.verified ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {u.verified ? <CheckCircle className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                        <span>{u.verified ? 'Verified' : 'Pending'}</span>
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => toggleVerify(u.id || u._id)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold transition ${
                          u.verified
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                        }`}
                      >
                        {u.verified ? 'Revoke Verification' : 'Verify Account'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Job Moderation Table */}
      {activeTab === 'jobs' && (
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Platform Job Postings</h3>
              <p className="text-slate-500">Remove inappropriate, fraudulent, or expired listings</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="pb-2.5">Title & Company</th>
                  <th className="pb-2.5">Type</th>
                  <th className="pb-2.5">Salary Package</th>
                  <th className="pb-2.5">Applicants</th>
                  <th className="pb-2.5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id || job._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3">
                      <p className="font-bold text-slate-900">{job.title}</p>
                      <p className="text-[11px] text-slate-500">{job.company}</p>
                    </td>
                    <td className="py-3 text-slate-700">{job.jobType}</td>
                    <td className="py-3 font-bold text-slate-800">{job.salary || 'Competitive'}</td>
                    <td className="py-3 text-slate-600">{job.applicantsCount || 0} candidates</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleDeleteJob(job.id || job._id)}
                        className="px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 font-bold flex items-center gap-1 ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Post</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
