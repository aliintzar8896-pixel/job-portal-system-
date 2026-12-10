import React from 'react';
import { Briefcase, Heart, Shield, Award, Users, Building, Mail, Phone } from 'lucide-react';

export const Footer = ({ setView }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl text-white tracking-tight">
                NextHire <span className="text-brand-400 text-sm font-semibold">Portal</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              A unified recruitment and campus placement ecosystem connecting students, corporate recruiters, enterprise companies, and academic institutions on one integrated platform.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2">
              <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-400" /> ISO Certified</span>
              <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-amber-400" /> AICTE Aligned</span>
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-blue-400" /> 100K+ Students</span>
            </div>
          </div>

          {/* Column 1: For Students */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100 mb-4">Job Seekers</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => setView('jobs')} className="hover:text-white transition">
                  Browse Openings
                </button>
              </li>
              <li>
                <button onClick={() => setView('student-profile')} className="hover:text-white transition">
                  Resume Builder
                </button>
              </li>
              <li>
                <button onClick={() => setView('application-tracking')} className="hover:text-white transition">
                  Track Applications
                </button>
              </li>
              <li>
                <button onClick={() => setView('jobs')} className="hover:text-white transition">
                  Campus Drives
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: For Recruiters & Institutions */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100 mb-4">Ecosystem</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => setView('post-job')} className="hover:text-white transition">
                  Post a Vacancy
                </button>
              </li>
              <li>
                <button onClick={() => setView('company-profile')} className="hover:text-white transition">
                  Enterprise Partners
                </button>
              </li>
              <li>
                <button onClick={() => setView('college-dashboard')} className="hover:text-white transition">
                  Campus Placement Cells
                </button>
              </li>
              <li>
                <button onClick={() => setView('about')} className="hover:text-white transition">
                  Recruitment Insights
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100 mb-4">Support</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-400" /> support@nexthire.edu
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400" /> +91 1800 123 4567
              </li>
              <li>
                <button onClick={() => setView('contact')} className="hover:text-white transition text-left">
                  Placement Cell Helpdesk
                </button>
              </li>
              <li>
                <button onClick={() => setView('about')} className="hover:text-white transition text-left">
                  Privacy & Terms
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} NextHire Job Portal – Student & Employee Recruitment Management System.</p>
          <p className="flex items-center gap-1 text-slate-400">
            Engineered for modern college placements and corporate hiring.
          </p>
        </div>
      </div>
    </footer>
  );
};
