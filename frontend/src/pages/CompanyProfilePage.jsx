import { apiFetch } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Building2,
  Globe,
  MapPin,
  Users,
  Briefcase,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export const CompanyProfilePage = ({ onSelectJob }) => {
  const { user } = useAuth();
  const [companyJobs, setCompanyJobs] = useState([]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await apiFetch('/api/jobs');
        if (res.ok) {
          const data = await res.json();
          setCompanyJobs(data.jobs || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchJobs();
  }, []);

  const companyName = user?.companyName || 'Microsoft Corporation India';
  const myJobs = companyJobs.filter((j) => j.company.toLowerCase().includes(companyName.toLowerCase()) || companyJobs.slice(0, 3));

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-xs">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md text-white border border-white/20 font-bold text-3xl flex items-center justify-center flex-shrink-0">
            {companyName ? companyName[0] : 'C'}
          </div>
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-400/20 text-purple-200 text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" /> Verified Enterprise Employer
            </span>
            <h1 className="text-xl sm:text-2xl font-black mt-1">{companyName}</h1>
            <p className="text-purple-200 text-xs mt-0.5 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Hyderabad & Bangalore</span>
              <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> https://careers.microsoft.com</span>
              <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> 100,000+ Global</span>
            </p>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900">About Organization & Culture</h3>
        <p className="text-slate-600 leading-relaxed">
          Microsoft enables digital transformation for the era of an intelligent cloud and an intelligent edge. Our mission is to empower every person and every organization on the planet to achieve more. We actively hire top engineering minds from university campuses across India for roles spanning cloud infrastructure, artificial intelligence, developer systems, and cybersecurity.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-400 text-[10px] font-bold uppercase">Sector</span>
            <p className="font-bold text-slate-900 text-xs mt-0.5">Enterprise Cloud & AI</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-400 text-[10px] font-bold uppercase">Campus Presence</span>
            <p className="font-bold text-slate-900 text-xs mt-0.5">IITs, NITs, DTU & Tier-1</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-400 text-[10px] font-bold uppercase">Average CTC</span>
            <p className="font-bold text-emerald-700 text-xs mt-0.5">₹22.0 - ₹28.0 LPA</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-400 text-[10px] font-bold uppercase">Work Culture</span>
            <p className="font-bold text-slate-900 text-xs mt-0.5">Hybrid Flexibility</p>
          </div>
        </div>
      </div>

      {/* Openings by Company */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Active Job Openings</h3>
            <p className="text-slate-500 text-xs">Explore current vacancies published by {companyName}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myJobs.slice(0, 4).map((job) => (
            <div
              key={job.id || job._id}
              onClick={() => onSelectJob(job)}
              className="p-4 rounded-xl border border-slate-200 hover:border-purple-300 hover:shadow-xs transition cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700">
                  {job.jobType}
                </span>
                <h4 className="font-bold text-slate-900 text-sm mt-2 group-hover:text-purple-600 transition">
                  {job.title}
                </h4>
                <p className="text-slate-500 text-xs mt-0.5">{job.location}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                <span className="text-slate-900">{job.salary || 'Competitive'}</span>
                <span className="text-purple-600 flex items-center gap-1">
                  View Role <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
