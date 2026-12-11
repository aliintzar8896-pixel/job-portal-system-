import { apiFetch } from '../api.js';
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  GraduationCap,
  Building2,
  ShieldCheck,
  Bell,
  Menu,
  X,
  ChevronDown,
  LogOut,
  User,
  LayoutDashboard,
  FileText,
  Search,
  Zap,
} from 'lucide-react';

export const Navbar = ({ currentView, setView }) => {
  const { user, logout, demoLogin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdownRef = useRef(null);

  // Fetch notifications
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    const fetchNotifs = async () => {
      try {
        const token = localStorage.getItem('jobportal_token');
        const res = await apiFetch('/api/notifications', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setNotifications(data.notifications || []);
          setUnreadCount((data.notifications || []).filter((n) => !n.read).length);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchNotifs();
  }, [user, currentView]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
        setDemoDropdownOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRoleDashboardJump = () => {
    if (!user) return;
    if (user.role === 'student') setView('student-dashboard');
    else if (user.role === 'recruiter') setView('recruiter-dashboard');
    else if (user.role === 'company') setView('company-dashboard');
    else if (user.role === 'college') setView('college-dashboard');
    else if (user.role === 'admin') setView('admin-dashboard');
  };

  const roleColors = {
    student: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    recruiter: 'bg-blue-50 text-blue-700 border-blue-200',
    company: 'bg-purple-50 text-purple-700 border-purple-200',
    college: 'bg-amber-50 text-amber-700 border-amber-200',
    admin: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo */}
          <div
            onClick={() => setView('home')}
            className="flex items-center gap-2.5 cursor-pointer group select-none flex-shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition duration-200">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900 tracking-tight flex items-center gap-1.5">
                NextHire <span className="text-xs px-2 py-0.5 rounded-full bg-brand-100 text-brand-700 font-semibold uppercase tracking-wider">Recruitment</span>
              </span>
              <p className="text-[11px] text-slate-500 -mt-0.5 font-medium hidden sm:block">Campus & Corporate Placement Portal</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold text-slate-600">
            <button
              onClick={() => setView('home')}
              className={`px-3 py-2 rounded-lg transition ${
                currentView === 'home' ? 'text-brand-600 bg-brand-50' : 'hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setView('jobs')}
              className={`px-3 py-2 rounded-lg transition ${
                currentView === 'jobs' ? 'text-brand-600 bg-brand-50' : 'hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Find Jobs
            </button>
            <button
              onClick={() => setView('about')}
              className={`px-3 py-2 rounded-lg transition ${
                currentView === 'about' ? 'text-brand-600 bg-brand-50' : 'hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              About
            </button>
            <button
              onClick={() => setView('contact')}
              className={`px-3 py-2 rounded-lg transition ${
                currentView === 'contact' ? 'text-brand-600 bg-brand-50' : 'hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2.5" ref={dropdownRef}>
            {/* Quick Demo Login Dropdown for Presentation */}
            <div className="relative">
              <button
                onClick={() => {
                  setDemoDropdownOpen(!demoDropdownOpen);
                  setUserDropdownOpen(false);
                  setNotificationsOpen(false);
                }}
                className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition shadow-xs"
                title="Instant 1-Click presentation demo accounts"
              >
                <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                <span>Demo Logins</span>
                <ChevronDown className="w-3 h-3 text-amber-700" />
              </button>

              {demoDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-1.5 border-b border-slate-100">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Quick Demo Switcher</p>
                    <p className="text-xs text-slate-500">1-click login without typing credentials</p>
                  </div>
                  <button
                    onClick={() => {
                      demoLogin('student');
                      setDemoDropdownOpen(false);
                      setView('student-dashboard');
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2 text-emerald-800"
                  >
                    <GraduationCap className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="block font-bold">1. Student (Priya Sharma)</span>
                      <span className="text-[10px] text-slate-500">DTU CSE • CGPA 8.92 • Applications</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      demoLogin('recruiter');
                      setDemoDropdownOpen(false);
                      setView('recruiter-dashboard');
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2 text-blue-800"
                  >
                    <Briefcase className="w-4 h-4 text-blue-600" />
                    <div>
                      <span className="block font-bold">2. Recruiter (Rahul Mehta)</span>
                      <span className="text-[10px] text-slate-500">Google Cloud • Post & Review Candidates</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      demoLogin('company');
                      setDemoDropdownOpen(false);
                      setView('company-dashboard');
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2 text-purple-800"
                  >
                    <Building2 className="w-4 h-4 text-purple-600" />
                    <div>
                      <span className="block font-bold">3. Company (Microsoft IDC)</span>
                      <span className="text-[10px] text-slate-500">Enterprise Profile & Talent Pool</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      demoLogin('college');
                      setDemoDropdownOpen(false);
                      setView('college-dashboard');
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2 text-amber-800"
                  >
                    <GraduationCap className="w-4 h-4 text-amber-600" />
                    <div>
                      <span className="block font-bold">4. College (DTU Placement)</span>
                      <span className="text-[10px] text-slate-500">Student Ledgers & Placement %</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      demoLogin('admin');
                      setDemoDropdownOpen(false);
                      setView('admin-dashboard');
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2 text-rose-800"
                  >
                    <ShieldCheck className="w-4 h-4 text-rose-600" />
                    <div>
                      <span className="block font-bold">5. Admin (System Superadmin)</span>
                      <span className="text-[10px] text-slate-500">User Verification & Governance</span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {user ? (
              <>
                {/* Notification Bell */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotificationsOpen(!notificationsOpen);
                      setUserDropdownOpen(false);
                      setDemoDropdownOpen(false);
                    }}
                    className="relative p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900">Notifications</span>
                        <button
                          onClick={() => {
                            setNotificationsOpen(false);
                            setView('notifications');
                          }}
                          className="text-xs text-brand-600 hover:underline font-semibold"
                        >
                          View all ({notifications.length})
                        </button>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-xs text-slate-500">No notifications yet</div>
                        ) : (
                          notifications.slice(0, 4).map((n) => (
                            <div
                              key={n.id || n._id}
                              onClick={() => {
                                setNotificationsOpen(false);
                                setView('notifications');
                              }}
                              className={`p-3 text-xs hover:bg-slate-50 cursor-pointer transition ${
                                !n.read ? 'bg-brand-50/40 font-medium' : ''
                              }`}
                            >
                              <p className="font-bold text-slate-900 text-[13px]">{n.title}</p>
                              <p className="text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block">
                                {new Date(n.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard Shortcut Button */}
                <button
                  onClick={handleRoleDashboardJump}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm shadow-brand-500/20 transition"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </button>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setUserDropdownOpen(!userDropdownOpen);
                      setDemoDropdownOpen(false);
                      setNotificationsOpen(false);
                    }}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition border border-transparent hover:border-slate-200"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-slate-800 to-slate-600 text-white font-bold text-xs flex items-center justify-center">
                      {user.name ? user.name[0].toUpperCase() : 'U'}
                    </div>
                    <div className="text-left hidden xl:block">
                      <span className="block text-xs font-bold text-slate-900 leading-none">{user.name}</span>
                      <span
                        className={`inline-block mt-0.5 text-[10px] font-semibold px-1.5 py-0.2 border rounded ${
                          roleColors[user.role] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {user.role.toUpperCase()}
                      </span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50">
                      <div className="px-3 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        <span
                          className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 border rounded-full ${
                            roleColors[user.role] || 'bg-slate-100'
                          }`}
                        >
                          Role: {user.role.toUpperCase()}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          handleRoleDashboardJump();
                        }}
                        className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <LayoutDashboard className="w-4 h-4 text-brand-600" />
                        My Role Dashboard
                      </button>

                      {user.role === 'student' && (
                        <>
                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              setView('student-profile');
                            }}
                            className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <User className="w-4 h-4 text-slate-500" />
                            My Profile & Resume
                          </button>
                          <button
                            onClick={() => {
                              setUserDropdownOpen(false);
                              setView('application-tracking');
                            }}
                            className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <FileText className="w-4 h-4 text-slate-500" />
                            Track My Applications
                          </button>
                        </>
                      )}

                      {user.role === 'recruiter' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            setView('post-job');
                          }}
                          className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <Briefcase className="w-4 h-4 text-brand-600" />
                          Post New Vacancy
                        </button>
                      )}

                      {user.role === 'company' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            setView('company-profile');
                          }}
                          className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <Building2 className="w-4 h-4 text-purple-600" />
                          Company Profile
                        </button>
                      )}

                      {user.role === 'college' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            setView('college-profile');
                          }}
                          className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <GraduationCap className="w-4 h-4 text-amber-600" />
                          College Profile & Stats
                        </button>
                      )}

                      <div className="my-1 border-t border-slate-100"></div>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                          setView('home');
                        }}
                        className="w-full px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setView('login')}
                  className="px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setView('register')}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-sm shadow-brand-500/20 transition"
                >
                  Register
                </button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
          <button
            onClick={() => {
              setView('home');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
          >
            Home
          </button>
          <button
            onClick={() => {
              setView('jobs');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
          >
            Find Jobs
          </button>
          <button
            onClick={() => {
              setView('about');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
          >
            About
          </button>
          <button
            onClick={() => {
              setView('contact');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100"
          >
            Contact
          </button>

          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-400 px-3 uppercase mb-1">Demo Presentation Logins</p>
            <div className="grid grid-cols-2 gap-1.5 px-1">
              <button
                onClick={() => {
                  demoLogin('student');
                  setView('student-dashboard');
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-bold p-2 rounded bg-emerald-50 text-emerald-700 text-left"
              >
                🎓 Demo Student
              </button>
              <button
                onClick={() => {
                  demoLogin('recruiter');
                  setView('recruiter-dashboard');
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-bold p-2 rounded bg-blue-50 text-blue-700 text-left"
              >
                💼 Demo Recruiter
              </button>
              <button
                onClick={() => {
                  demoLogin('company');
                  setView('company-dashboard');
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-bold p-2 rounded bg-purple-50 text-purple-700 text-left"
              >
                🏢 Demo Company
              </button>
              <button
                onClick={() => {
                  demoLogin('college');
                  setView('college-dashboard');
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-bold p-2 rounded bg-amber-50 text-amber-700 text-left"
              >
                🏛️ Demo College
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
