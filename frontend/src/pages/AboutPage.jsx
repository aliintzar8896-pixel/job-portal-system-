import React from 'react';
import {
  Briefcase,
  GraduationCap,
  Building2,
  ShieldCheck,
  Award,
  Users,
  CheckCircle2,
  TrendingUp,
  Target,
  Compass,
} from 'lucide-react';

export const AboutPage = ({ setView }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-12 py-6 text-xs">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-indigo-700 to-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider">
          Our Vision & Mission
        </span>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
          Bridging the Gap Between Higher Education and Corporate Hiring
        </h1>
        <p className="text-white/80 text-sm max-w-2xl mx-auto leading-relaxed">
          NextHire was established to replace fragmented placement spreadsheets, opaque campus drives, and chaotic job boards with a single, intelligent recruitment management system.
        </p>
      </div>

      {/* 3 Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-brand-600 flex items-center justify-center font-bold">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">1. Democratized Campus Access</h3>
          <p className="text-slate-600 leading-relaxed">
            Ensuring every hardworking student, regardless of geographic location or tier, gains direct visibility to Fortune 500 tech leaders and high-growth startups.
          </p>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">2. Frictionless Recruiter Pipeline</h3>
          <p className="text-slate-600 leading-relaxed">
            Equipping talent acquisition teams with automated eligibility filtering, verified academic scores, one-click interview scheduling, and offer release tools.
          </p>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">3. College Institutional Oversight</h3>
          <p className="text-slate-600 leading-relaxed">
            Giving Training & Placement Cells (T&P) complete administrative control over batch eligibility registers, student placements, and NIRF accreditation statistics.
          </p>
        </div>
      </div>

      {/* Platform Architecture Overview */}
      <div className="p-8 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Enterprise Architecture</span>
          <h2 className="text-2xl font-bold text-slate-900">How the NextHire Engine Operates</h2>
          <p className="text-slate-500">
            A full-stack architecture engineered with React, Node.js, Express, MongoDB, and JWT authentication.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 text-xs">🎓 Candidate Profiles</span>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Stores student academic CGPA, department, technical skills chips, and verified PDF resume documents.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 text-xs">💼 Recruiter Workflows</span>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Provides vacancy posting with custom cutoff criteria, applicant review drawers, and interview meeting links.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 text-xs">🏛️ College Registers</span>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Enables placement officers to register batch cohorts, verify drive eligibility, and compute placement rates.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 text-xs">🛡️ Superadmin Control</span>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Audits institutional verifications, monitors platform job health, and moderates all portal entities.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
