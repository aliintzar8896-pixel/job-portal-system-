import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  Award,
  ShieldCheck,
  Building,
  Phone,
  Mail,
  Globe,
  MapPin,
  TrendingUp,
  Users,
} from 'lucide-react';

export const CollegeProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-xs">
      {/* College Header */}
      <div className="bg-gradient-to-r from-amber-700 via-orange-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md text-white border border-white/20 font-bold text-3xl flex items-center justify-center flex-shrink-0">
            🏛️
          </div>
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" /> Accredited Higher Education Institution
            </span>
            <h1 className="text-xl sm:text-2xl font-black mt-1">
              {user?.name || 'Delhi Technological University (DTU)'}
            </h1>
            <p className="text-amber-100 text-xs mt-0.5 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Bawana Road, Delhi - 110042</span>
              <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> https://dtu.ac.in</span>
              <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" /> NIRF Engineering #29</span>
            </p>
          </div>
        </div>
      </div>

      {/* Accreditation & Placement Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Institution Code</span>
          <p className="font-bold text-slate-900 text-sm mt-1">{user?.institutionCode || 'DTU-DEL-1941'}</p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase">NAAC Grade</span>
          <p className="font-bold text-emerald-700 text-sm mt-1">A+ Grade (3.52 CGPA)</p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Highest CTC (2024-25)</span>
          <p className="font-bold text-amber-700 text-sm mt-1">₹82.5 LPA International</p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Median Package</span>
          <p className="font-bold text-brand-700 text-sm mt-1">₹16.4 LPA Domestic</p>
        </div>
      </div>

      {/* Placement Cell Administration */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">Training & Placement Cell Leadership</h3>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-900 text-xs">
              {user?.placementOfficer || 'Prof. S. Ramanathan, Head - Training & Placement'}
            </h4>
            <p className="text-slate-500 text-[11px] mt-0.5">Dean of Student Placement & Industry Partnerships</p>
            <div className="flex flex-wrap gap-4 mt-2 text-slate-600">
              <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> placement@dtu.ac.in</span>
              <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> +91 11 2787 1018</span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px]">
            Campus Hiring Drives Active
          </span>
        </div>
      </div>

      {/* Top Recruiting Marquee */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="font-bold text-slate-900 text-sm">Premier Recruiting Partners</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {['Google Cloud', 'Microsoft IDC', 'Amazon AWS', 'Razorpay', 'Texas Instruments', 'Tata Motors', 'Deloitte', 'Flipkart'].map((partner, i) => (
            <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-bold text-slate-800">
              {partner}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
