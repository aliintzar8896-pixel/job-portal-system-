import { apiFetch } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  GraduationCap,
  Building2,
  ShieldCheck,
  Search,
  MapPin,
  ArrowRight,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Award,
  Users,
  Building,
  Zap,
} from 'lucide-react';

export const HomePage = ({ setView, onSelectJob, setJobSearchFilter }) => {
  const { user, demoLogin } = useAuth();
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const res = await apiFetch('/api/jobs');
        if (res.ok) {
          const data = await res.json();
          setFeaturedJobs((data.jobs || []).slice(0, 6));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setJobSearchFilter?.({ keyword, location });
    setView('jobs');
  };

  const partnerLogos = [
    { name: 'Google Cloud', tag: 'Tech Giant' },
    { name: 'Microsoft IDC', tag: 'Enterprise Cloud' },
    { name: 'Amazon Web Services', tag: 'Cloud & AI' },
    { name: 'Razorpay', tag: 'FinTech Unicorn' },
    { name: 'Tata Consultancy Services', tag: 'Global IT' },
    { name: 'Deloitte Advisory', tag: 'Consulting' },
    { name: 'Zomato', tag: 'Consumer Tech' },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-white to-slate-50 pt-12 pb-20 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 fill-brand-600 text-brand-600" />
              Unified Recruitment & Placement Ecosystem
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-tight">
              Connect Students, Employers & Colleges on{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">
                One Central Platform
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Empowering college students with curated career opportunities, enabling recruiters to discover top campus talent, and providing colleges with automated placement management.
            </p>

            {/* Quick Search Form */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 p-2.5 sm:p-3 bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200/80 max-w-3xl mx-auto flex flex-col sm:flex-row gap-2.5 text-xs"
            >
              <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200">
                <Search className="w-4 h-4 text-brand-600 flex-shrink-0" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title, technical skill, or company..."
                  className="w-full bg-transparent focus:outline-hidden text-slate-800 placeholder-slate-400 font-medium"
                />
              </div>

              <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200">
                <MapPin className="w-4 h-4 text-brand-600 flex-shrink-0" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location (e.g. Bangalore, Remote, Pune)..."
                  className="w-full bg-transparent focus:outline-hidden text-slate-800 placeholder-slate-400 font-medium"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold flex items-center justify-center gap-2 shadow-md shadow-brand-500/30 transition text-xs"
              >
                <Search className="w-4 h-4" />
                <span>Search Jobs</span>
              </button>
            </form>

            {/* Quick Role Demonstration Access Pills */}
            <div className="pt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-600">
              <span className="text-slate-400">Quick Demo Logins:</span>
              <button
                onClick={() => {
                  demoLogin('student');
                  setView('student-dashboard');
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-100/70 hover:bg-emerald-200 text-emerald-800 transition"
              >
                🎓 Student Portal
              </button>
              <button
                onClick={() => {
                  demoLogin('recruiter');
                  setView('recruiter-dashboard');
                }}
                className="px-2.5 py-1 rounded-lg bg-blue-100/70 hover:bg-blue-200 text-blue-800 transition"
              >
                💼 Recruiter Portal
              </button>
              <button
                onClick={() => {
                  demoLogin('company');
                  setView('company-dashboard');
                }}
                className="px-2.5 py-1 rounded-lg bg-purple-100/70 hover:bg-purple-200 text-purple-800 transition"
              >
                🏢 Company Portal
              </button>
              <button
                onClick={() => {
                  demoLogin('college');
                  setView('college-dashboard');
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-100/70 hover:bg-amber-200 text-amber-800 transition"
              >
                🏛️ College Cell
              </button>
              <button
                onClick={() => {
                  demoLogin('admin');
                  setView('admin-dashboard');
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-100/70 hover:bg-rose-200 text-rose-800 transition"
              >
                🛡️ System Admin
              </button>
            </div>
          </div>

          {/* Platform Impact Counters */}
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
            <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-center">
              <p className="text-2xl sm:text-3xl font-black text-slate-900">12,400+</p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Students Placed</p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-center">
              <p className="text-2xl sm:text-3xl font-black text-brand-600">450+</p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Hiring Companies</p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-center">
              <p className="text-2xl sm:text-3xl font-black text-emerald-600">85+</p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Partner Institutions</p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-center">
              <p className="text-2xl sm:text-3xl font-black text-amber-600">94.8%</p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Placement Clearance</p>
            </div>
          </div>
        </div>
      </section>

      {/* Partner Companies Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
          Top Tech & Enterprise Recruiters Actively Hiring
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          {partnerLogos.map((partner, i) => (
            <div
              key={i}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center gap-2"
            >
              <Building className="w-4 h-4 text-brand-600" />
              <div>
                <span className="font-bold text-xs text-slate-800">{partner.name}</span>
                <span className="block text-[10px] text-slate-400">{partner.tag}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Pillars / User Roles Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Tailored Portals</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Built For Every Recruitment Stakeholder</h2>
          <p className="text-xs text-slate-500 mt-1">
            Dedicated workflows ensuring seamless collaboration between academia and the corporate hiring world.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Students */}
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition group flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Student & Job Seeker</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Build professional profile, upload resume, filter matching jobs by CGPA & branch, apply in 1-click, and track live interview status.
              </p>
            </div>
            <button
              onClick={() => {
                demoLogin('student');
                setView('student-dashboard');
              }}
              className="mt-5 w-full py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 flex items-center justify-center gap-1 transition"
            >
              <span>Explore Student Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 2: Recruiters */}
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition group flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Employee & Recruiter</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Post full-time & internship vacancies, review applications, download candidate resumes, schedule Google Meet interviews, and hire.
              </p>
            </div>
            <button
              onClick={() => {
                demoLogin('recruiter');
                setView('recruiter-dashboard');
              }}
              className="mt-5 w-full py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 flex items-center justify-center gap-1 transition"
            >
              <span>Explore Recruiter Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 3: Companies */}
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition group flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Company & Enterprise</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Manage company brand and culture, oversee multi-recruiter postings, explore curated candidate talent pools, and extend offers.
              </p>
            </div>
            <button
              onClick={() => {
                demoLogin('company');
                setView('company-dashboard');
              }}
              className="mt-5 w-full py-2 rounded-xl text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 flex items-center justify-center gap-1 transition"
            >
              <span>Explore Company Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 4: Colleges */}
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition group flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">College & Institution</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Maintain student placement registers, verify batch eligibility criteria, track placed students, and generate placement accreditation statistics.
              </p>
            </div>
            <button
              onClick={() => {
                demoLogin('college');
                setView('college-dashboard');
              }}
              className="mt-5 w-full py-2 rounded-xl text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 flex items-center justify-center gap-1 transition"
            >
              <span>Explore College Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Top Opportunities</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Featured Campus & Tech Openings</h2>
          </div>
          <button
            onClick={() => setView('jobs')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-800 transition"
          >
            <span>View All Openings ({featuredJobs.length}+)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredJobs.map((job) => (
            <div
              key={job.id || job._id}
              onClick={() => onSelectJob(job)}
              className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-brand-300 transition cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 text-brand-700 font-bold flex items-center justify-center text-lg group-hover:bg-brand-50 transition">
                    {job.company ? job.company[0].toUpperCase() : 'J'}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                    {job.jobType}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm group-hover:text-brand-600 transition leading-snug">
                  {job.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" /> {job.company} • {job.location}
                </p>

                <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                  {job.description}
                </p>

                {/* Skills tags */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(job.skillsRequired || []).slice(0, 3).map((skill, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">
                      {skill}
                    </span>
                  ))}
                  {(job.skillsRequired || []).length > 3 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px]">
                      +{(job.skillsRequired || []).length - 3}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900">{job.salary || 'Competitive'}</span>
                <span className="text-brand-600 font-bold group-hover:translate-x-0.5 transition flex items-center gap-1">
                  View Details <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* College Placement Cell Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-2xl relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold">
              <Award className="w-4 h-4 text-amber-400" />
              Campus Recruitment Assurance
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              Transforming Campus Hiring for Universities & Engineering Colleges
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Enable your Training & Placement cell to digitally publish batch records, enforce eligibility rules (CGPA, active backlogs), collaborate with Fortune 500 recruiters, and export live reports.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  demoLogin('college');
                  setView('college-dashboard');
                }}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-md transition"
              >
                Access College Placement Cell
              </button>
              <button
                onClick={() => setView('contact')}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
              >
                Schedule Campus Integration
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
