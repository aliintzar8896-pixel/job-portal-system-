import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  X,
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  GraduationCap,
  Calendar,
  CheckCircle,
  AlertCircle,
  Share2,
  Bookmark,
} from 'lucide-react';

export const JobDetailsModal = ({ job, onClose, onApplyClick }) => {
  const { user, toggleSaveJob } = useAuth();
  if (!job) return null;

  const isSaved = user?.savedJobs?.includes(job.id || String(job._id));
  const isStudent = user?.role === 'student';
  const meetsCgpa = isStudent && user?.cgpa !== null ? (user.cgpa >= (job.minCgpa || 0)) : true;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 my-8 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white text-brand-700 font-bold text-2xl flex items-center justify-center shadow-lg flex-shrink-0">
              {job.company ? job.company[0].toUpperCase() : 'J'}
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider mb-2">
                {job.jobType}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{job.title}</h2>
              <p className="text-white/90 text-sm flex items-center gap-2 mt-1">
                <Building2 className="w-4 h-4" /> {job.company} • <MapPin className="w-4 h-4" /> {job.location}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
              <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> Package / Salary
              </span>
              <p className="font-bold text-slate-900 text-sm mt-1">{job.salary || 'Competitive'}</p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
              <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-brand-600" /> Min CGPA Criteria
              </span>
              <p className="font-bold text-slate-900 text-sm mt-1">{job.minCgpa ? `${job.minCgpa} CGPA` : 'No cutoff'}</p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
              <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-indigo-600" /> Experience
              </span>
              <p className="font-bold text-slate-900 text-sm mt-1">{job.experienceLevel || 'Fresher'}</p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
              <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-600" /> Deadline
              </span>
              <p className="font-bold text-slate-900 text-sm mt-1">{job.deadline || 'Open / Rolling'}</p>
            </div>
          </div>

          {/* Department Eligibility */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Eligible Departments</h4>
            <div className="flex flex-wrap gap-1.5">
              {job.eligibleDepartments && job.eligibleDepartments.length > 0 ? (
                job.eligibleDepartments.map((dept, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 text-xs font-semibold border border-blue-200">
                    {dept}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-600">Open to all eligible disciplines</span>
              )}
            </div>
          </div>

          {/* Required Skills */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Required Technical Skills</h4>
            <div className="flex flex-wrap gap-1.5">
              {job.skillsRequired && job.skillsRequired.length > 0 ? (
                job.skillsRequired.map((skill, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-medium border border-slate-200">
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">General software engineering skills</span>
              )}
            </div>
          </div>

          {/* Job Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">About The Opportunity</h4>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>

          {/* Responsibilities */}
          {job.responsibilities && job.responsibilities.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Core Responsibilities</h4>
              <ul className="space-y-1.5">
                {job.responsibilities.map((resp, i) => (
                  <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-brand-600 mt-0.5 flex-shrink-0" />
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Requirements */}
          {job.requirements && job.requirements.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Candidate Requirements</h4>
              <ul className="space-y-1.5">
                {job.requirements.map((req, i) => (
                  <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CGPA Eligibility Warning for Students */}
          {isStudent && !meetsCgpa && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-xs text-amber-800 font-semibold">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>
                Your profile CGPA ({user.cgpa}) is below the required cutoff ({job.minCgpa}). You may still submit, but recruiter priority may vary.
              </span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={() => toggleSaveJob(job.id || String(job._id))}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              isSaved
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-500 text-amber-600' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save Job'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onApplyClick(job);
              }}
              className="px-6 py-2 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/30 transition"
            >
              Apply For Position
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
