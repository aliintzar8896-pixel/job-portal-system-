import { apiFetch } from '../api.js';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { X, Briefcase, Building2, MapPin, DollarSign, Calendar, GraduationCap, CheckCircle2 } from 'lucide-react';

export const PostJobModal = ({ onClose, onSuccess, initialJob = null }) => {
  const { user, token } = useAuth();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    title: initialJob?.title || '',
    company: initialJob?.company || user?.companyName || '',
    location: initialJob?.location || '',
    jobType: initialJob?.jobType || 'Full-time',
    salary: initialJob?.salary || '₹18 - ₹24 LPA',
    minCgpa: initialJob?.minCgpa || 7.0,
    experienceLevel: initialJob?.experienceLevel || 'Fresher / 0-1 yrs',
    eligibleDepartments: initialJob?.eligibleDepartments ? initialJob.eligibleDepartments.join(', ') : 'Computer Science, IT, Electronics',
    skillsRequired: initialJob?.skillsRequired ? initialJob.skillsRequired.join(', ') : 'React, Node.js, REST APIs, Git',
    description: initialJob?.description || '',
    responsibilities: initialJob?.responsibilities ? initialJob.responsibilities.join('\n') : '',
    requirements: initialJob?.requirements ? initialJob.requirements.join('\n') : '',
    deadline: initialJob?.deadline || '2026-12-31',
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.company || !formData.location || !formData.description) {
      addToast('Please fill in all mandatory job fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        minCgpa: parseFloat(formData.minCgpa) || 0,
        eligibleDepartments: formData.eligibleDepartments.split(',').map((s) => s.trim()).filter(Boolean),
        skillsRequired: formData.skillsRequired.split(',').map((s) => s.trim()).filter(Boolean),
        responsibilities: formData.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean),
        requirements: formData.requirements.split('\n').map((s) => s.trim()).filter(Boolean),
      };

      const url = initialJob ? `/api/jobs/${initialJob.id || initialJob._id}` : '/api/jobs';
      const method = initialJob ? 'PUT' : 'POST';

      const res = await apiFetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Job submission failed');

      addToast(initialJob ? 'Job opening updated successfully!' : 'Job vacancy posted and published!', 'success');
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
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {initialJob ? 'Edit Job Opening' : 'Post New Job Vacancy'}
              </h3>
              <p className="text-xs text-slate-500">Reach thousands of eligible college students and professionals</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 max-h-[75vh] overflow-y-auto space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Job Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="e.g. Cloud Software Engineer"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Company Name *</label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                placeholder="e.g. Google Cloud India"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Job Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                placeholder="e.g. Bangalore / Remote"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Job Type</label>
              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 bg-white"
              >
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Salary / CTC Package</label>
              <input
                type="text"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                placeholder="e.g. ₹20 - ₹24 LPA"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Min CGPA Cutoff</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                name="minCgpa"
                value={formData.minCgpa}
                onChange={handleChange}
                placeholder="e.g. 7.5"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Experience Level</label>
              <input
                type="text"
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleChange}
                placeholder="e.g. Fresher / 0-2 yrs"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Application Deadline</label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Eligible Departments (comma separated)</label>
            <input
              type="text"
              name="eligibleDepartments"
              value={formData.eligibleDepartments}
              onChange={handleChange}
              placeholder="e.g. Computer Science, Information Technology, Electronics"
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Required Skills (comma separated)</label>
            <input
              type="text"
              name="skillsRequired"
              value={formData.skillsRequired}
              onChange={handleChange}
              placeholder="e.g. Go, C++, Kubernetes, Algorithms, Docker"
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Job Description *</label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Provide an overview of the role, team, and high-level responsibilities..."
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            ></textarea>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Key Responsibilities (one per line)</label>
              <textarea
                name="responsibilities"
                rows={3}
                value={formData.responsibilities}
                onChange={handleChange}
                placeholder="Architect microservices&#10;Optimize database queries&#10;Collaborate with product teams"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              ></textarea>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Candidate Requirements (one per line)</label>
              <textarea
                name="requirements"
                rows={3}
                value={formData.requirements}
                onChange={handleChange}
                placeholder="Graduation in 2025&#10;Proficiency in Go or Python&#10;Strong CS fundamentals"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              ></textarea>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/30 flex items-center gap-2 transition disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Publishing...' : initialJob ? 'Save Changes' : 'Publish Job Opening'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
