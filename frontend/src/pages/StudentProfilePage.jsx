import { apiFetch, apiUrl } from '../api.js';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  User,
  GraduationCap,
  Briefcase,
  FileText,
  Upload,
  Download,
  Plus,
  X,
  CheckCircle2,
  ExternalLink,
  Save,
  Globe,
} from 'lucide-react';

export const StudentProfilePage = () => {
  const { user, token, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    college: user?.college || '',
    rollNumber: user?.rollNumber || '',
    department: user?.department || '',
    cgpa: user?.cgpa !== null && user?.cgpa !== undefined ? user.cgpa : '',
    graduationYear: user?.graduationYear || 2025,
    github: user?.github || '',
    linkedin: user?.linkedin || '',
  });

  const [skills, setSkills] = useState(user?.skills || ['React', 'Node.js', 'MongoDB', 'Python', 'Tailwind CSS']);
  const [newSkill, setNewSkill] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeUrl, setResumeUrl] = useState(user?.resumeUrl || '/uploads/resumes/sample-priya-sharma-resume.pdf');
  const [resumeOriginalName, setResumeOriginalName] = useState(user?.resumeOriginalName || 'Priya_Sharma_Resume_2025.pdf');
  const [saving, setSaving] = useState(false);

  const handleAddSkill = () => {
    const skillTrimmed = newSkill.trim();
    if (!skillTrimmed) return;
    if (skills.includes(skillTrimmed)) {
      addToast('Skill already added', 'info');
      return;
    }
    setSkills([...skills, skillTrimmed]);
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingResume(true);
    const body = new FormData();
    body.append('resume', file);

    try {
      const res = await apiFetch('/api/resumes/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');

      setResumeUrl(data.resumeUrl);
      setResumeOriginalName(data.resumeOriginalName);
      addToast('Resume uploaded and linked to your profile!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        ...formData,
        cgpa: formData.cgpa ? parseFloat(formData.cgpa) : null,
        skills,
        resumeUrl,
        resumeOriginalName,
      });
    } catch (err) {
      // Toast already shown
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-xs">
      {/* Profile Header Card */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md text-white border border-white/20 font-bold text-3xl flex items-center justify-center flex-shrink-0">
            {formData.name ? formData.name[0] : 'S'}
          </div>
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 text-[11px] font-bold uppercase tracking-wider">
              Student Profile & Credentials
            </span>
            <h1 className="text-xl sm:text-2xl font-black mt-1">{formData.name}</h1>
            <p className="text-emerald-100 text-xs mt-0.5">
              {formData.college || 'Engineering College'} • {formData.department || 'Computer Science'}
            </p>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs shadow-md transition flex items-center gap-1.5 flex-shrink-0 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Personal Details */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Personal Information</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Phone Contact</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Professional Headline / Bio</label>
            <textarea
              rows={2}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="e.g. Passionate full-stack developer with experience in React and Node.js..."
              className="w-full p-2.5 rounded-xl border border-slate-300"
            ></textarea>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">LinkedIn Profile URL</label>
              <input
                type="url"
                value={formData.linkedin}
                onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                placeholder="https://linkedin.com/in/username"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">GitHub Profile URL</label>
              <input
                type="url"
                value={formData.github}
                onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                placeholder="https://github.com/username"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>
        </div>

        {/* 2. Education Qualifications */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Academic Qualifications</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">College / University Name</label>
              <input
                type="text"
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Roll / Registration Number</label>
              <input
                type="text"
                value={formData.rollNumber}
                onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Department / Branch</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="e.g. Computer Science & Engineering"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Current Cumulative CGPA (0 - 10)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={formData.cgpa}
                onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Year of Graduation</label>
              <input
                type="number"
                value={formData.graduationYear}
                onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>
        </div>

        {/* 3. Technical Skills Manager */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Briefcase className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Technical Skills</h3>
          </div>

          {/* Add skill row */}
          <div className="flex items-center gap-2 max-w-md">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
              placeholder="Add skill (e.g. Docker, TypeScript, Go)..."
              className="w-full p-2 rounded-xl border border-slate-300"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {/* Skills chips */}
          <div className="flex flex-wrap gap-2 pt-2">
            {skills.map((skill, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 font-semibold"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="p-0.5 hover:text-rose-600 rounded"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* 4. Resume Document Upload & Preview */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <FileText className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Resume Document Management</h3>
          </div>

          {resumeUrl && (
            <div className="flex items-center justify-between p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold text-emerald-950 text-xs truncate">{resumeOriginalName}</p>
                  <p className="text-[11px] text-emerald-700">Official resume attached to all job applications</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={apiUrl(resumeUrl)}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Preview / Download</span>
                </a>
              </div>
            </div>
          )}

          <label className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-50 hover:bg-emerald-50/20 transition">
            <Upload className="w-7 h-7 text-emerald-600 mb-1" />
            <span className="font-bold text-slate-700">Upload New Resume Document (.pdf, .doc)</span>
            <span className="text-[11px] text-slate-500 mt-0.5">Overwrites previous version</span>
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" />
          </label>
          {uploadingResume && <p className="text-emerald-600 font-bold">Uploading file to server...</p>}
        </div>

        {/* Submit button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center gap-2 transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Complete Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
