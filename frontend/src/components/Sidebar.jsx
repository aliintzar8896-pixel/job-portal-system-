import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  UserCheck,
  Bookmark,
  Building2,
  GraduationCap,
  ShieldCheck,
  PlusCircle,
  Users,
  Settings,
  LogOut,
  Bell,
  Award,
} from 'lucide-react';

export const Sidebar = ({ currentView, setView }) => {
  const { user, logout } = useAuth();
  if (!user) return null;

  const role = user.role;

  const studentLinks = [
    { label: 'Overview', icon: LayoutDashboard, view: 'student-dashboard' },
    { label: 'Browse Jobs', icon: Briefcase, view: 'jobs' },
    { label: 'Track Applications', icon: FileText, view: 'application-tracking' },
    { label: 'Profile & Resume', icon: UserCheck, view: 'student-profile' },
    { label: 'Notifications', icon: Bell, view: 'notifications' },
  ];

  const recruiterLinks = [
    { label: 'Dashboard', icon: LayoutDashboard, view: 'recruiter-dashboard' },
    { label: 'Post New Job', icon: PlusCircle, view: 'post-job' },
    { label: 'Browse All Jobs', icon: Briefcase, view: 'jobs' },
    { label: 'Company Profile', icon: Building2, view: 'company-profile' },
    { label: 'Notifications', icon: Bell, view: 'notifications' },
  ];

  const companyLinks = [
    { label: 'Company Overview', icon: LayoutDashboard, view: 'company-dashboard' },
    { label: 'Post Job Opening', icon: PlusCircle, view: 'post-job' },
    { label: 'Explore Openings', icon: Briefcase, view: 'jobs' },
    { label: 'Company Profile', icon: Building2, view: 'company-profile' },
    { label: 'Notifications', icon: Bell, view: 'notifications' },
  ];

  const collegeLinks = [
    { label: 'Placement Dashboard', icon: LayoutDashboard, view: 'college-dashboard' },
    { label: 'College Profile & NIRF', icon: GraduationCap, view: 'college-profile' },
    { label: 'Campus Job Openings', icon: Briefcase, view: 'jobs' },
    { label: 'Placement Notices', icon: Bell, view: 'notifications' },
  ];

  const adminLinks = [
    { label: 'Admin Governance', icon: LayoutDashboard, view: 'admin-dashboard' },
    { label: 'All Job Postings', icon: Briefcase, view: 'jobs' },
    { label: 'System Notifications', icon: Bell, view: 'notifications' },
  ];

  let links = studentLinks;
  if (role === 'recruiter') links = recruiterLinks;
  else if (role === 'company') links = companyLinks;
  else if (role === 'college') links = collegeLinks;
  else if (role === 'admin') links = adminLinks;

  const roleBadge = {
    student: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    recruiter: 'bg-blue-100 text-blue-800 border-blue-300',
    company: 'bg-purple-100 text-purple-800 border-purple-300',
    college: 'bg-amber-100 text-amber-800 border-amber-300',
    admin: 'bg-rose-100 text-rose-800 border-rose-300',
  };

  return (
    <aside className="w-full lg:w-64 bg-white border-r border-slate-200 lg:min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shadow-xs">
      <div>
        {/* User Card in Sidebar */}
        <div className="p-3 mb-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-brand-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-slate-900 truncate leading-tight">{user.name}</h4>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
              <span
                className={`inline-block mt-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                  roleBadge[role] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {role} portal
              </span>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Navigation</p>
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = currentView === link.view;
            return (
              <button
                key={link.label}
                onClick={() => setView(link.view)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{link.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Logout button at bottom */}
      <div className="pt-4 border-t border-slate-100 mt-6">
        <button
          onClick={() => {
            logout();
            setView('home');
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
