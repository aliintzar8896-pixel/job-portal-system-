import { apiFetch, apiUrl } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  CheckCircle2,
  Clock,
  Video,
  Award,
  XCircle,
  Building2,
  Calendar,
  Download,
  Filter,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

export const ApplicationTrackingPage = ({ setView }) => {
  const { user, token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await apiFetch('/api/applications/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setApplications(data.applications || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchApps();
  }, [token]);

  const filteredApps = applications.filter((app) => {
    if (statusFilter === 'All') return true;
    return app.status === statusFilter;
  });

  const getStepNumber = (status) => {
    switch (status) {
      case 'applied':
        return 1;
      case 'shortlisted':
        return 2;
      case 'interview_scheduled':
        return 3;
      case 'selected':
        return 4;
      case 'rejected':
        return 2;
      default:
        return 1;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-xs">
      {/* Header */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider">
            Candidate Pipeline
          </span>
          <h1 className="text-xl sm:text-2xl font-black mt-1">Application Lifecycle Tracker</h1>
          <p className="text-white/80 text-xs mt-0.5">
            Monitor the real-time review, shortlisting, and interview schedule of all your applied roles.
          </p>
        </div>

        <button
          onClick={() => setView('jobs')}
          className="px-4 py-2 rounded-xl bg-white text-brand-700 font-bold text-xs shadow-md transition flex items-center gap-1.5 flex-shrink-0"
        >
          <span>Find More Openings</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white rounded-xl border border-slate-200">
        <div className="flex flex-wrap gap-1.5 font-bold">
          {['All', 'applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg capitalize transition ${
                statusFilter === st
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <span className="text-slate-400 font-semibold px-2">
          {filteredApps.length} applications found
        </span>
      </div>

      {/* Applications Timeline Cards */}
      {loading ? (
        <div className="p-12 text-center text-slate-500">Loading your applications...</div>
      ) : filteredApps.length === 0 ? (
        <div className="p-12 bg-white rounded-2xl border border-slate-200 text-center space-y-3">
          <p className="font-bold text-slate-800 text-sm">No applications found in this category</p>
          <button
            onClick={() => setView('jobs')}
            className="px-4 py-2 rounded-xl bg-brand-600 text-white font-bold"
          >
            Browse Available Jobs
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const step = getStepNumber(app.status);
            const isRejected = app.status === 'rejected';

            return (
              <div
                key={app.id || app._id}
                className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4 hover:border-brand-200 transition"
              >
                {/* Job Title & Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Applied on {new Date(app.appliedAt).toLocaleDateString()}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{app.jobTitle}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-brand-600" /> {app.company}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                        app.status === 'selected'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : app.status === 'interview_scheduled'
                          ? 'bg-purple-50 text-purple-800 border-purple-300 animate-pulse'
                          : app.status === 'shortlisted'
                          ? 'bg-indigo-50 text-indigo-800 border-indigo-300'
                          : app.status === 'rejected'
                          ? 'bg-rose-50 text-rose-800 border-rose-300'
                          : 'bg-blue-50 text-blue-800 border-blue-300'
                      }`}
                    >
                      {app.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Visual Progress Stepper */}
                <div className="py-2">
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {/* Step 1: Applied */}
                    <div className="space-y-1.5">
                      <div className="h-1.5 rounded-full bg-emerald-500"></div>
                      <p className="text-[11px] font-bold text-emerald-700">1. Applied</p>
                      <span className="text-[10px] text-slate-400 block">Submitted</span>
                    </div>

                    {/* Step 2: In Review / Shortlisted */}
                    <div className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          step >= 2 ? (isRejected ? 'bg-rose-500' : 'bg-emerald-500') : 'bg-slate-200'
                        }`}
                      ></div>
                      <p
                        className={`text-[11px] font-bold ${
                          step >= 2 ? (isRejected ? 'text-rose-700' : 'text-emerald-700') : 'text-slate-400'
                        }`}
                      >
                        {isRejected ? '2. Closed' : '2. Shortlisted'}
                      </p>
                      <span className="text-[10px] text-slate-400 block">Screening</span>
                    </div>

                    {/* Step 3: Interview */}
                    <div className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          step >= 3 ? 'bg-purple-500' : 'bg-slate-200'
                        }`}
                      ></div>
                      <p
                        className={`text-[11px] font-bold ${
                          step >= 3 ? 'text-purple-700' : 'text-slate-400'
                        }`}
                      >
                        3. Interview
                      </p>
                      <span className="text-[10px] text-slate-400 block">Technical Rounds</span>
                    </div>

                    {/* Step 4: Offer */}
                    <div className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          step >= 4 ? 'bg-emerald-600' : 'bg-slate-200'
                        }`}
                      ></div>
                      <p
                        className={`text-[11px] font-bold ${
                          step >= 4 ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        4. Offer Extended
                      </p>
                      <span className="text-[10px] text-slate-400 block">Final Selection</span>
                    </div>
                  </div>
                </div>

                {/* Interview Information Banner (if scheduled) */}
                {app.status === 'interview_scheduled' && app.interviewDetails?.date && (
                  <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Video className="w-4 h-4 text-purple-600" />
                        <span className="font-bold text-purple-950 text-xs">
                          {app.interviewDetails.roundName || 'Technical Interview'} Scheduled
                        </span>
                      </div>
                      <span className="text-purple-800 font-bold text-xs flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {app.interviewDetails.date} at {app.interviewDetails.time}
                      </span>
                    </div>

                    {app.interviewDetails.notes && (
                      <p className="text-[11px] text-purple-900 italic">
                        Notes: "{app.interviewDetails.notes}"
                      </p>
                    )}

                    {app.interviewDetails.link && (
                      <div className="pt-1">
                        <a
                          href={app.interviewDetails.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition shadow-xs"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Video Interview</span>
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Selected / Offer Celebration Banner */}
                {app.status === 'selected' && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Award className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-emerald-950 text-xs">Offer Extended! Congratulations!</h4>
                        <p className="text-[11px] text-emerald-800">
                          {app.company} has officially extended a campus placement offer letter.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Attached Resume */}
                <div className="flex items-center justify-between pt-2 text-[11px] text-slate-500 border-t border-slate-100">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>Attached Resume: {app.resumeOriginalName || 'Priya_Resume.pdf'}</span>
                  </span>
                  <a
                    href={apiUrl(app.resumeUrl || '/uploads/resumes/sample-priya-sharma-resume.pdf')}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="text-brand-600 font-bold hover:underline flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
