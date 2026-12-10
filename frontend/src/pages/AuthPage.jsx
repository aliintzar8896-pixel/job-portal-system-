import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  GraduationCap,
  Briefcase,
  Building2,
  ShieldCheck,
  Zap,
  Lock,
  Mail,
  User,
  ArrowRight,
  Eye,
  EyeOff,
} from 'lucide-react';

export const AuthPage = ({ initialMode = 'login', setView }) => {
  const { login, register, demoLogin } = useAuth();
  const { addToast } = useToast();

  const [mode, setMode] = useState(initialMode); // 'login' or 'register'
  const [role, setRole] = useState('student'); // 'student', 'recruiter', 'company', 'college' (admin registration disabled)
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    // Student
    college: '',
    rollNumber: '',
    department: '',
    cgpa: '',
    // Recruiter / Company
    companyName: '',
    designation: '',
    // College
    institutionCode: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (selectedRole) => {
    if (selectedRole === 'admin') {
      addToast('Admin self-registration is disabled. Please log in directly.', 'error');
      setMode('login');
      return;
    }
    setRole(selectedRole);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        redirectToDashboard(user.role);
      } else {
        if (role === 'admin') {
          addToast('Admin self-registration is disabled. Please log in directly.', 'error');
          setMode('login');
          return;
        }
        const user = await register({
          ...form,
          role,
        });
        redirectToDashboard(user.role);
      }
    } catch (err) {
      // Toast already shown in context
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoClick = async (demoRole) => {
    setSubmitting(true);
    try {
      const user = await demoLogin(demoRole);
      redirectToDashboard(user.role);
    } catch (err) {
      // Toast shown
    } finally {
      setSubmitting(false);
    }
  };

  const redirectToDashboard = (userRole) => {
    if (userRole === 'student') setView('student-dashboard');
    else if (userRole === 'recruiter') setView('recruiter-dashboard');
    else if (userRole === 'company') setView('company-dashboard');
    else if (userRole === 'college') setView('college-dashboard');
    else if (userRole === 'admin') setView('admin-dashboard');
    else setView('home');
  };

  const rolesList = [
    { id: 'student', label: 'Student / Seeker', icon: GraduationCap, color: 'text-emerald-600 bg-emerald-50 border-emerald-300' },
    { id: 'recruiter', label: 'Recruiter', icon: Briefcase, color: 'text-blue-600 bg-blue-50 border-blue-300' },
    { id: 'company', label: 'Company', icon: Building2, color: 'text-purple-600 bg-purple-50 border-purple-300' },
    { id: 'college', label: 'College / Institute', icon: GraduationCap, color: 'text-amber-600 bg-amber-50 border-amber-300' },
  ];

  return (
    <div className="max-w-xl mx-auto py-8 px-4 text-xs">
      {/* 1-Click Presentation Demos Card */}
      <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-amber-500/10 border border-amber-300 shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-amber-600 fill-amber-500" />
          <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">
            Evaluation & Presentation 1-Click Logins
          </span>
        </div>
        <p className="text-slate-600 text-[11px] mb-3">
          Click any role below to immediately authenticate and demonstrate the complete live portal with realistic data:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 font-bold">
          <button
            type="button"
            onClick={() => handleDemoClick('student')}
            className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition text-center shadow-xs"
          >
            🎓 Student
          </button>
          <button
            type="button"
            onClick={() => handleDemoClick('recruiter')}
            className="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 transition text-center shadow-xs"
          >
            💼 Recruiter
          </button>
          <button
            type="button"
            onClick={() => handleDemoClick('company')}
            className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 transition text-center shadow-xs"
          >
            🏢 Company
          </button>
          <button
            type="button"
            onClick={() => handleDemoClick('college')}
            className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition text-center shadow-xs"
          >
            🏛️ College
          </button>
          <button
            type="button"
            onClick={() => handleDemoClick('admin')}
            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 transition text-center shadow-xs col-span-2 sm:col-span-1"
          >
            🛡️ Admin
          </button>
        </div>
      </div>

      {/* Main Auth Form Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Toggle Mode Header */}
        <div className="grid grid-cols-2 p-1.5 bg-slate-100 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2.5 rounded-2xl font-bold transition text-xs ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Account Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2.5 rounded-2xl font-bold transition text-xs ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          {/* Informative Note for Login */}
          {mode === 'login' && (
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5 text-[11px] text-slate-600">
              <ShieldCheck className="w-4 h-4 text-brand-600 flex-shrink-0" />
              <span>
                Registered Students, Recruiters, Companies, Colleges, and Platform Administrators sign in using their registered email and password.
              </span>
            </div>
          )}

          {/* Role Selection on Registration */}
          {mode === 'register' && (
            <div>
              <label className="block font-bold text-slate-700 mb-2 uppercase tracking-wider text-[10px]">
                Select Your System Role <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {rolesList.map((r) => {
                  const Icon = r.icon;
                  const isSelected = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleRoleSelect(r.id)}
                      className={`p-2.5 rounded-xl border text-left transition flex flex-col items-center justify-center gap-1.5 text-center ${
                        isSelected
                          ? 'border-brand-600 bg-brand-50 text-brand-900 ring-2 ring-brand-500/20 font-bold'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 font-semibold'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isSelected ? 'text-brand-600' : 'text-slate-400'}`} />
                      <span className="text-[11px] leading-tight">{r.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Security Notice: Admin Registration Restricted */}
              <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center gap-2 text-[11px] text-amber-900">
                <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>
                  <strong>Admin Security:</strong> System Administrator self-registration is disabled. Platform Admins must authenticate via{' '}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-brand-700 underline font-bold hover:text-brand-800"
                  >
                    Account Login
                  </button>.
                </span>
              </div>
            </div>
          )}

          {/* Registration Name */}
          {mode === 'register' && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {role === 'company'
                  ? 'Company / Brand Name *'
                  : role === 'college'
                  ? 'Institution Full Name *'
                  : 'Your Full Name *'}
              </label>
              <div className="flex items-center gap-2 px-3 py-2.5 border border-slate-300 rounded-xl focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500">
                <User className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder={role === 'company' ? 'Microsoft India' : role === 'college' ? 'Delhi Technological University' : 'Priya Sharma'}
                  className="w-full bg-transparent focus:outline-hidden text-slate-800"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
            <div className="flex items-center gap-2 px-3 py-2.5 border border-slate-300 rounded-xl focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500">
              <Mail className="w-4 h-4 text-slate-400" />
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@domain.com"
                className="w-full bg-transparent focus:outline-hidden text-slate-800"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Password *</label>
            <div className="flex items-center gap-2 px-3 py-2.5 border border-slate-300 rounded-xl focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500">
              <Lock className="w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full bg-transparent focus:outline-hidden text-slate-800"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Role-Specific Registration Fields */}
          {mode === 'register' && role === 'student' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1">College Name</label>
                <input
                  type="text"
                  name="college"
                  value={form.college}
                  onChange={handleChange}
                  placeholder="e.g. DTU / IIT Delhi"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Roll Number</label>
                <input
                  type="text"
                  name="rollNumber"
                  value={form.rollNumber}
                  onChange={handleChange}
                  placeholder="e.g. 21CS042"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Department / Branch</label>
                <input
                  type="text"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  placeholder="e.g. Computer Science"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Current CGPA (0 - 10)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  name="cgpa"
                  value={form.cgpa}
                  onChange={handleChange}
                  placeholder="e.g. 8.92"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (role === 'recruiter' || role === 'company') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Company / Firm Name</label>
                <input
                  type="text"
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="e.g. Google Cloud / Razorpay"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Your Designation</label>
                <input
                  type="text"
                  name="designation"
                  value={form.designation}
                  onChange={handleChange}
                  placeholder="e.g. Talent Acquisition Lead"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
            </div>
          )}

          {mode === 'register' && role === 'college' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Institution AISHE/Code</label>
                <input
                  type="text"
                  name="institutionCode"
                  value={form.institutionCode}
                  onChange={handleChange}
                  placeholder="e.g. DTU-DEL-1941"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Placement Officer Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 11 2787 1018"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold flex items-center justify-center gap-2 shadow-md shadow-brand-500/20 transition disabled:opacity-50 text-xs mt-2"
          >
            <span>{submitting ? 'Processing...' : mode === 'login' ? 'Sign In to Portal' : 'Complete Registration'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
