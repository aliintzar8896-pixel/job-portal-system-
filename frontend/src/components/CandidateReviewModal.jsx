import { apiFetch, apiUrl } from '../api.js';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  X,
  User,
  GraduationCap,
  FileText,
  Calendar,
  Video,
  CheckCircle,
  XCircle,
  Clock,
  Award,
  Download,
  Mail,
  Phone,
} from 'lucide-react';

export const CandidateReviewModal = ({ application, onClose, onStatusUpdated }) => {
  const { token } = useAuth();
  const { addToast } = useToast();

  const [status, setStatus] = useState(application?.status || 'applied');
  const [remarks, setRemarks] = useState('');
  const [interviewDetails, setInterviewDetails] = useState({
    date: application?.interviewDetails?.date || '2026-09-28',
    time: application?.interviewDetails?.time || '15:00 IST',
    mode: application?.interviewDetails?.mode || 'Online - Google Meet',
    link: application?.interviewDetails?.link || 'https://meet.google.com/xyz-jobportal-interview',
    roundName: application?.interviewDetails?.roundName || 'Technical Interview Round 1',
    notes: application?.interviewDetails?.notes || '',
  });
  const [updating, setUpdating] = useState(false);

  if (!application) return null;

  const handleUpdateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      const res = await apiFetch(`/api/applications/${application.id || application._id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
          remarks: remarks || `Candidate status moved to ${newStatus.replace('_', ' ').toUpperCase()}`,
          interviewDetails: newStatus === 'interview_scheduled' ? interviewDetails : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update status');

      setStatus(newStatus);
      addToast(`Status updated to ${newStatus.replace('_', ' ').toUpperCase()}`, 'success');
      onStatusUpdated?.();
      onClose();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-sm">
              {application.studentName ? application.studentName[0].toUpperCase() : 'A'}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{application.studentName}</h3>
              <p className="text-xs text-slate-500">
                Applied for: <strong>{application.jobTitle}</strong>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-5 text-xs">
          {/* Academic & Contact Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">College</span>
              <p className="font-bold text-slate-800 text-[12px] truncate">{application.collegeName || 'DTU'}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Department</span>
              <p className="font-bold text-slate-800 text-[12px] truncate">{application.department || 'CSE'}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">CGPA Score</span>
              <p className="font-bold text-emerald-700 text-[12px]">{application.cgpa ? `${application.cgpa} / 10` : 'N/A'}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Roll Number</span>
              <p className="font-bold text-slate-800 text-[12px]">{application.rollNumber || '21CS042'}</p>
            </div>
          </div>

          {/* Contact */}
          <div className="flex flex-wrap gap-4 text-slate-600 text-xs">
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" /> {application.studentEmail}
            </span>
            {application.studentPhone && (
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> {application.studentPhone}
              </span>
            )}
          </div>

          {/* Resume Document Link */}
          <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-bold text-emerald-950 text-xs truncate">
                  {application.resumeOriginalName || 'Candidate_Resume.pdf'}
                </p>
                <p className="text-[11px] text-emerald-700">Verified applicant resume document</p>
              </div>
            </div>
            <a
              href={apiUrl(application.resumeUrl || '/uploads/resumes/sample-priya-sharma-resume.pdf')}
              target="_blank"
              rel="noreferrer"
              download
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1.5 transition shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>View / Download</span>
            </a>
          </div>

          {/* Cover Note */}
          {application.coverNote && (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Candidate Cover Statement</h4>
              <p className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 italic leading-relaxed">
                "{application.coverNote}"
              </p>
            </div>
          )}

          {/* Interview Scheduling Form (active when selecting Interview Scheduled) */}
          <div className="p-4 bg-brand-50/60 border border-brand-200 rounded-xl space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-600" />
              <h4 className="font-bold text-brand-900 text-xs">Interview Scheduling Details</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Interview Date</label>
                <input
                  type="date"
                  value={interviewDetails.date}
                  onChange={(e) => setInterviewDetails({ ...interviewDetails, date: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Time & Timezone</label>
                <input
                  type="text"
                  value={interviewDetails.time}
                  onChange={(e) => setInterviewDetails({ ...interviewDetails, time: e.target.value })}
                  placeholder="e.g. 15:00 IST"
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Round Name</label>
                <input
                  type="text"
                  value={interviewDetails.roundName}
                  onChange={(e) => setInterviewDetails({ ...interviewDetails, roundName: e.target.value })}
                  placeholder="e.g. System Design & Coding"
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Meeting Link / Location</label>
                <input
                  type="text"
                  value={interviewDetails.link}
                  onChange={(e) => setInterviewDetails({ ...interviewDetails, link: e.target.value })}
                  placeholder="e.g. https://meet.google.com/..."
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Remarks input */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Recruiter Evaluation Notes / Remarks</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Impressive Go & distributed systems project. Advancing to round 2."
              className="w-full p-2 rounded-lg border border-slate-300 bg-white"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500">Current Status:</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-100 text-brand-800">
              {status.replace('_', ' ')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleUpdateStatus('shortlisted')}
              disabled={updating}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-blue-700 bg-blue-100 hover:bg-blue-200 transition"
            >
              Shortlist
            </button>
            <button
              onClick={() => handleUpdateStatus('interview_scheduled')}
              disabled={updating}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-purple-700 bg-purple-100 hover:bg-purple-200 transition flex items-center gap-1"
            >
              <Video className="w-3.5 h-3.5" />
              Schedule Interview
            </button>
            <button
              onClick={() => handleUpdateStatus('selected')}
              disabled={updating}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition flex items-center gap-1"
            >
              <Award className="w-3.5 h-3.5" />
              Extend Offer
            </button>
            <button
              onClick={() => handleUpdateStatus('rejected')}
              disabled={updating}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-rose-100 hover:bg-rose-200 transition"
            >
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
