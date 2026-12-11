import { apiFetch } from '../api.js';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { X, GraduationCap, CheckCircle2 } from 'lucide-react';

export const AddCollegeStudentModal = ({ onClose, onSuccess, initialStudent = null }) => {
  const { token } = useAuth();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    studentName: initialStudent?.studentName || '',
    rollNo: initialStudent?.rollNo || '',
    department: initialStudent?.department || 'Computer Science & Engineering',
    batch: initialStudent?.batch || '2021-2025',
    cgpa: initialStudent?.cgpa || 8.0,
    isEligible: initialStudent ? initialStudent.isEligible : true,
    placementStatus: initialStudent?.placementStatus || 'Unplaced',
    companyPlaced: initialStudent?.companyPlaced || '',
    packageOffer: initialStudent?.packageOffer || '',
    email: initialStudent?.email || '',
    phone: initialStudent?.phone || '',
  });

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.studentName || !formData.rollNo || !formData.department || formData.cgpa === '') {
      addToast('Please fill in student name, roll number, department, and CGPA.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const url = initialStudent ? `/api/college/students/${initialStudent.id || initialStudent._id}` : '/api/college/students';
      const method = initialStudent ? 'PUT' : 'POST';

      const res = await apiFetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          cgpa: parseFloat(formData.cgpa),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Action failed');

      addToast(initialStudent ? 'Student record updated!' : 'Student added to placement records!', 'success');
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
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {initialStudent ? 'Edit Student Placement Record' : 'Register Student in Placement Ledger'}
              </h3>
              <p className="text-xs text-slate-500">Track eligibility, company offers, and packages</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Student Full Name *</label>
              <input
                type="text"
                value={formData.studentName}
                onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                required
                placeholder="e.g. Aman Verma"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">College Roll Number *</label>
              <input
                type="text"
                value={formData.rollNo}
                onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                required
                placeholder="e.g. 21CS014"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Department / Branch *</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
              >
                <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics & Communication">Electronics & Communication</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">CGPA (Out of 10) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={formData.cgpa}
                onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                required
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Placement Status</label>
              <select
                value={formData.placementStatus}
                onChange={(e) => setFormData({ ...formData, placementStatus: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
              >
                <option value="Unplaced">Unplaced</option>
                <option value="In Process">In Process</option>
                <option value="Placed">Placed</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Drive Eligibility</label>
              <select
                value={formData.isEligible ? 'true' : 'false'}
                onChange={(e) => setFormData({ ...formData, isEligible: e.target.value === 'true' })}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
              >
                <option value="true">Eligible for Campus Drives</option>
                <option value="false">Ineligible / Backlogs</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Company Placed (if Placed)</label>
              <input
                type="text"
                value={formData.companyPlaced}
                onChange={(e) => setFormData({ ...formData, companyPlaced: e.target.value })}
                placeholder="e.g. Google Cloud"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Package Offer (CTC)</label>
              <input
                type="text"
                value={formData.packageOffer}
                onChange={(e) => setFormData({ ...formData, packageOffer: e.target.value })}
                placeholder="e.g. ₹28.0 LPA"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Student Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="student@dtu.ac.in"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-brand-500"
              />
            </div>
          </div>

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
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-sm flex items-center gap-2 transition disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Saving...' : initialStudent ? 'Save Changes' : 'Add Student to Ledger'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
