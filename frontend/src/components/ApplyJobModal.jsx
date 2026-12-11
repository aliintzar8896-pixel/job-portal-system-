import { apiFetch, apiUrl } from '../api.js';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { X, Upload, FileText, CheckCircle2, AlertCircle, Building2, Send } from 'lucide-react';

export const ApplyJobModal = ({ job, onClose, onSuccess }) => {
  const { user, token } = useAuth();
  const { addToast } = useToast();

  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeUrl, setResumeUrl] = useState(user?.resumeUrl || '');
  const [resumeName, setResumeName] = useState(user?.resumeOriginalName || 'Uploaded_Resume.pdf');

  if (!job) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setResumeFile(file);
    setUploadingResume(true);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await apiFetch('/api/resumes/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');

      setResumeUrl(data.resumeUrl);
      setResumeName(data.resumeOriginalName);
      addToast('Resume uploaded and attached to application!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      addToast('Please login as a student to apply.', 'error');
      return;
    }

    if (user.role !== 'student') {
      addToast('Only registered students can apply for jobs.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          jobId: job.id || String(job._id),
          coverNote,
          resumeUrl: resumeUrl || user.resumeUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Application failed');

      addToast('Application submitted successfully! Track progress in dashboard.', 'success');
      onSuccess?.();
      onClose();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Apply for Job Vacancy</h3>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-brand-600" /> {job.title} at <strong>{job.company}</strong>
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Candidate Profile Summary */}
          <div className="p-3 bg-brand-50/50 border border-brand-100 rounded-xl space-y-1 text-slate-700">
            <p className="font-bold text-brand-900 text-xs flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-600" /> Candidate Academic Profile
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
              <div><strong>Name:</strong> {user?.name}</div>
              <div><strong>College:</strong> {user?.college || 'University'}</div>
              <div><strong>Department:</strong> {user?.department || 'Engineering'}</div>
              <div><strong>CGPA:</strong> {user?.cgpa !== null ? user?.cgpa : 'Not specified'}</div>
            </div>
          </div>

          {/* Resume Selection / Upload */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[11px]">
              Attached Resume Document <span className="text-rose-500">*</span>
            </label>

            {resumeUrl ? (
              <div className="flex items-center justify-between p-3 rounded-xl border border-emerald-200 bg-emerald-50/60 mb-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-emerald-900 truncate text-xs">{resumeName}</p>
                    <a
                      href={apiUrl(resumeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-emerald-700 underline font-semibold"
                    >
                      Preview resume file
                    </a>
                  </div>
                </div>
                <label className="cursor-pointer px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-100 transition">
                  Change
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-300 hover:border-brand-500 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer bg-slate-50 hover:bg-brand-50/20 transition">
                <Upload className="w-6 h-6 text-brand-600 mb-1" />
                <span className="font-bold text-slate-700">Upload Resume (.pdf, .doc)</span>
                <span className="text-[11px] text-slate-500 mt-0.5">Maximum file size 10MB</span>
                <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} className="hidden" />
              </label>
            )}
            {uploadingResume && <p className="text-[11px] text-brand-600 font-semibold mt-1">Uploading resume document...</p>}
          </div>

          {/* Cover Note / Pitch */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[11px]">
              Cover Note & Statement of Interest
            </label>
            <textarea
              rows={4}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Highlight your key projects, technical strengths, and why you are excited to join this role..."
              className="w-full p-3 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-xs"
            ></textarea>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingResume}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/30 flex items-center gap-2 transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Submitting Application...' : 'Confirm & Submit Application'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
