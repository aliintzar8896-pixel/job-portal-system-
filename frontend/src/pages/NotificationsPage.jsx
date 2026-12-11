import { apiFetch } from '../api.js';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Bell,
  CheckCircle2,
  Video,
  Award,
  FileText,
  CheckCheck,
  Calendar,
  ArrowRight,
} from 'lucide-react';

export const NotificationsPage = ({ setView }) => {
  const { user, token } = useAuth();
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      const res = await apiFetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchNotifs();
  }, [token]);

  const handleMarkRead = async (id) => {
    try {
      await apiFetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id || n._id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      addToast('All notifications marked as read', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'interview':
        return <Video className="w-5 h-5 text-purple-600" />;
      case 'offer':
        return <Award className="w-5 h-5 text-emerald-600" />;
      case 'application':
        return <FileText className="w-5 h-5 text-blue-600" />;
      default:
        return <Bell className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-xs">
      {/* Header */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-brand-600" />
            <span>Recruitment Alerts & Notifications</span>
          </h2>
          <p className="text-slate-500 text-xs mt-0.5">
            Stay updated on application shortlists, interview invitations, and corporate decisions
          </p>
        </div>

        {notifications.some((n) => !n.read) && (
          <button
            onClick={handleMarkAllRead}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 font-bold text-slate-700 flex items-center gap-1.5 transition"
          >
            <CheckCheck className="w-3.5 h-3.5 text-brand-600" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {/* List */}
      {loading ? (
        <div className="p-12 text-center text-slate-500">Loading alerts...</div>
      ) : notifications.length === 0 ? (
        <div className="p-12 bg-white rounded-2xl border border-slate-200 text-center space-y-2">
          <p className="font-bold text-slate-700">No notifications at the moment</p>
          <p className="text-slate-400">You are completely caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id || notif._id}
              className={`p-4 rounded-2xl border transition flex items-start justify-between gap-4 ${
                !notif.read
                  ? 'bg-brand-50/40 border-brand-200 shadow-xs'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-white shadow-xs border border-slate-100 flex-shrink-0">
                  {getNotifIcon(notif.type)}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 text-xs leading-snug">{notif.title}</h4>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-brand-600 animate-ping"></span>
                    )}
                  </div>
                  <p className="text-slate-600 leading-relaxed text-xs">{notif.message}</p>
                  <span className="text-[10px] text-slate-400 block pt-0.5">
                    {new Date(notif.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {!notif.read && (
                  <button
                    onClick={() => handleMarkRead(notif.id || notif._id)}
                    className="p-1 text-slate-400 hover:text-slate-600"
                    title="Mark Read"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
                {user?.role === 'student' && (
                  <button
                    onClick={() => setView('application-tracking')}
                    className="px-3 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs transition"
                  >
                    <span>View Status</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
