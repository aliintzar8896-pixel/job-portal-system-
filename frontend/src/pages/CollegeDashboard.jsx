import { apiFetch } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  GraduationCap,
  Users,
  CheckCircle2,
  Award,
  PlusCircle,
  Search,
  Filter,
  TrendingUp,
  Building2,
  Edit3,
  Trash2,
  Download,
} from 'lucide-react';
import { AddCollegeStudentModal } from '../components/AddCollegeStudentModal';

export const CollegeDashboard = () => {
  const { user, token } = useAuth();
  const { addToast } = useToast();

  const [stats, setStats] = useState({
    totalStudents: 0,
    eligibleStudents: 0,
    applications: 0,
    placements: 0,
    placementRate: 0,
  });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const loadData = async () => {
    try {
      const [statsRes, studentsRes] = await Promise.all([
        apiFetch('/api/stats/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/college/students', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (statsRes.ok) {
        const s = await statsRes.json();
        setStats(s.stats || {});
      }
      if (studentsRes.ok) {
        const d = await studentsRes.json();
        setStudents(d.students || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const handleDeleteStudent = async (studentId) => {
    if (!window.confirm('Are you sure you want to remove this student record?')) return;
    try {
      const res = await apiFetch(`/api/college/students/${studentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        addToast('Student record removed from placement ledger.', 'info');
        loadData();
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.studentName.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(search.toLowerCase());
    const matchesDept = departmentFilter === 'All' || s.department.includes(departmentFilter);
    const matchesStatus = statusFilter === 'All' || s.placementStatus === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const placementStatusBadge = {
    Placed: 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold',
    'In Process': 'bg-amber-50 text-amber-800 border-amber-300 font-bold',
    Unplaced: 'bg-slate-100 text-slate-700 border-slate-300 font-semibold',
  };

  return (
    <div className="space-y-6">
      {/* College Header */}
      <div className="bg-gradient-to-r from-amber-700 via-orange-700 to-slate-900 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider">
            University Training & Placement Cell
          </span>
          <h1 className="text-xl sm:text-2xl font-black mt-1">{user?.name || 'Delhi Technological University'}</h1>
          <p className="text-amber-100 text-xs mt-0.5">
            Code: <strong>{user?.institutionCode || 'DTU-DEL-1941'}</strong> • NIRF Engineering #29 • NAAC A+
          </p>
        </div>

        <button
          onClick={() => {
            setEditingStudent(null);
            setModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-white text-amber-900 hover:bg-amber-50 font-bold text-xs shadow-md transition flex items-center gap-1.5 flex-shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-amber-700" />
          <span>Register New Student</span>
        </button>
      </div>

      {/* 4 Required College Dashboard Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Students</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.totalStudents || students.length}</p>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Eligible Students</span>
            <p className="text-2xl font-black text-emerald-600 mt-0.5">
              {stats.eligibleStudents || students.filter((s) => s.isEligible).length}
            </p>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Applications</span>
            <p className="text-2xl font-black text-indigo-600 mt-0.5">{stats.applications || 6}</p>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Placements (Offers)</span>
            <p className="text-2xl font-black text-amber-600 mt-0.5">
              {stats.placements || students.filter((s) => s.placementStatus === 'Placed').length}
            </p>
          </div>
        </div>
      </div>

      {/* Student Placement Ledger Section */}
      <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Student Placement Register</h3>
            <p className="text-slate-500">Track student eligibility, company offers, and package metrics</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or roll no..."
                className="bg-transparent focus:outline-hidden text-slate-800"
              />
            </div>

            {/* Dept Filter */}
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white"
            >
              <option value="All">All Branches</option>
              <option value="Computer Science">CSE</option>
              <option value="Information Technology">IT</option>
              <option value="Electronics">ECE</option>
              <option value="Mechanical">ME</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Placed">Placed</option>
              <option value="In Process">In Process</option>
              <option value="Unplaced">Unplaced</option>
            </select>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                <th className="pb-2.5">Roll No & Name</th>
                <th className="pb-2.5">Department</th>
                <th className="pb-2.5">CGPA</th>
                <th className="pb-2.5">Eligibility</th>
                <th className="pb-2.5">Placement Status</th>
                <th className="pb-2.5">Company & CTC</th>
                <th className="pb-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((s) => (
                <tr key={s.id || s._id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3">
                    <p className="font-bold text-slate-900">{s.studentName}</p>
                    <p className="text-[11px] text-slate-500 font-mono">{s.rollNo}</p>
                  </td>
                  <td className="py-3 text-slate-700">{s.department}</td>
                  <td className="py-3 font-bold text-emerald-700">{s.cgpa}</td>
                  <td className="py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        s.isEligible ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {s.isEligible ? 'Eligible' : 'Ineligible'}
                    </span>
                  </td>
                  <td className="py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] border ${
                        placementStatusBadge[s.placementStatus] || 'bg-slate-100'
                      }`}
                    >
                      {s.placementStatus}
                    </span>
                  </td>
                  <td className="py-3">
                    {s.companyPlaced ? (
                      <div>
                        <p className="font-bold text-slate-800">{s.companyPlaced}</p>
                        <p className="text-[11px] text-emerald-600 font-bold">{s.packageOffer}</p>
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => {
                          setEditingStudent(s);
                          setModalOpen(true);
                        }}
                        className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                        title="Edit Record"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteStudent(s.id || s._id)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      {modalOpen && (
        <AddCollegeStudentModal
          initialStudent={editingStudent}
          onClose={() => {
            setModalOpen(false);
            setEditingStudent(null);
          }}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
