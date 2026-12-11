import { apiFetch } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  MapPin,
  Briefcase,
  Building2,
  DollarSign,
  GraduationCap,
  Filter,
  Bookmark,
  ArrowRight,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';

export const JobsPage = ({ onSelectJob, onApplyClick, initialFilter = null }) => {
  const { user, toggleSaveJob } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialFilter?.keyword || '');
  const [location, setLocation] = useState(initialFilter?.location || 'All Locations');
  const [jobType, setJobType] = useState('All Types');
  const [department, setDepartment] = useState('All Departments');
  const [minCgpa, setMinCgpa] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (location && location !== 'All Locations') params.set('location', location);
      if (jobType && jobType !== 'All Types') params.set('jobType', jobType);
      if (department && department !== 'All Departments') params.set('department', department);
      if (minCgpa) params.set('minCgpa', minCgpa);

      const res = await apiFetch(`/api/jobs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        let list = data.jobs || [];

        if (sortBy === 'newest') {
          list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        setJobs(list);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [search, location, jobType, department, minCgpa, sortBy]);

  const handleResetFilters = () => {
    setSearch('');
    setLocation('All Locations');
    setJobType('All Types');
    setDepartment('All Departments');
    setMinCgpa('');
    setSortBy('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white shadow-lg">
        <div className="max-w-2xl">
          <span className="inline-block px-3 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider mb-2">
            Campus & Off-Campus Hiring
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Explore Curated Job Openings</h1>
          <p className="text-white/80 text-xs sm:text-sm mt-2 leading-relaxed">
            Discover verified campus placements, internships, and entry-level positions from top tech firms and multinational organizations.
          </p>
        </div>
      </div>

      {/* Main Filter & Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="lg:col-span-2 flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
            <Search className="w-4 h-4 text-brand-600 flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, skills (e.g. React, Python), or company..."
              className="w-full bg-transparent focus:outline-hidden text-slate-800"
            />
          </div>

          {/* Location Selector */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
            <MapPin className="w-4 h-4 text-brand-600 flex-shrink-0" />
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-transparent focus:outline-hidden text-slate-800"
            >
              <option value="All Locations">All Locations</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Remote">Remote</option>
              <option value="Pune">Pune</option>
              <option value="Gurgaon">Gurgaon / NCR</option>
            </select>
          </div>

          {/* Job Type Selector */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
            <Briefcase className="w-4 h-4 text-brand-600 flex-shrink-0" />
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="w-full bg-transparent focus:outline-hidden text-slate-800"
            >
              <option value="All Types">All Job Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Contract">Contract</option>
            </select>
          </div>
        </div>

        {/* Secondary Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Department */}
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-500">Department:</span>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white font-medium"
              >
                <option value="All Departments">All Departments</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics">Electronics & Comm</option>
                <option value="Mechanical">Mechanical</option>
              </select>
            </div>

            {/* Min CGPA */}
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-500">Max Cutoff CGPA:</span>
              <select
                value={minCgpa}
                onChange={(e) => setMinCgpa(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white font-medium"
              >
                <option value="">Any Cutoff</option>
                <option value="6.5">Up to 6.5 CGPA</option>
                <option value="7.0">Up to 7.0 CGPA</option>
                <option value="7.5">Up to 7.5 CGPA</option>
                <option value="8.0">Up to 8.0 CGPA</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1 px-3 py-1 text-slate-500 hover:text-slate-900 font-semibold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <p className="font-semibold">
          Showing <strong className="text-slate-900">{jobs.length}</strong> available job positions
        </p>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs font-semibold text-slate-500">Loading matching opportunities...</div>
      ) : jobs.length === 0 ? (
        <div className="p-12 bg-white rounded-2xl border border-slate-200 text-center space-y-3">
          <p className="font-bold text-slate-800 text-base">No job vacancies match your criteria</p>
          <p className="text-xs text-slate-500">Try adjusting your keyword, branch, or CGPA filter parameters.</p>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 rounded-xl bg-brand-600 text-white font-bold text-xs shadow-xs"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => {
            const isSaved = user?.savedJobs?.includes(job.id || String(job._id));
            return (
              <div
                key={job.id || job._id}
                className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-brand-300 transition flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 text-brand-700 font-bold flex items-center justify-center text-lg group-hover:bg-brand-50 transition">
                      {job.company ? job.company[0].toUpperCase() : 'J'}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                        {job.jobType}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaveJob(job.id || String(job._id));
                        }}
                        className={`p-1.5 rounded-lg border transition ${
                          isSaved ? 'bg-amber-50 border-amber-300 text-amber-600' : 'text-slate-400 hover:text-slate-600 border-slate-200'
                        }`}
                        title="Bookmark Job"
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <h3
                    onClick={() => onSelectJob(job)}
                    className="font-bold text-slate-900 text-sm group-hover:text-brand-600 transition leading-snug cursor-pointer"
                  >
                    {job.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" /> {job.company} • {job.location}
                  </p>

                  <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>

                  {/* Skills badges */}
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

                  {/* CGPA requirement badge if present */}
                  {job.minCgpa > 0 && (
                    <div className="mt-2.5 flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <GraduationCap className="w-3.5 h-3.5 text-brand-600" />
                      <span>Cutoff: {job.minCgpa} CGPA</span>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">{job.salary || 'Competitive'}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSelectJob(job)}
                      className="px-2.5 py-1 rounded-lg text-brand-600 font-bold hover:bg-brand-50 transition"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => onApplyClick(job)}
                      className="px-3 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold transition shadow-xs"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
