import React, { useState } from 'react';
import { useToast } from '../context/ToastContext';
import { Mail, Phone, MapPin, Send, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

export const ContactPage = () => {
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', role: 'student', subject: '', message: '' });
  const [openFaq, setOpenFaq] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Thank you! Your inquiry has been sent to our campus placement helpdesk.', 'success');
    setForm({ name: '', email: '', role: 'student', subject: '', message: '' });
  };

  const faqs = [
    {
      q: 'How do students apply for campus placement drives?',
      a: 'Students simply sign in, complete their academic profile (roll number, department, CGPA), upload their resume PDF, and click Apply on any matching job vacancy.',
    },
    {
      q: 'How does recruiter interview scheduling work?',
      a: 'Recruiters can review student applications from their dashboard, click "Review & Schedule", select "Interview Scheduled", and attach Google Meet links and date/time details.',
    },
    {
      q: 'Can colleges upload and track batch placement statistics?',
      a: 'Yes! Colleges have access to the College Placement Register where officers can add students, set eligibility flags, track company offers, and compute real-time placement percentages.',
    },
    {
      q: 'How can employers verify college credentials?',
      a: 'The platform Superadmin verifies higher education institutions and corporate recruiter profiles, displaying verified security badges across the ecosystem.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-12 py-6 text-xs">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Placement Helpdesk</span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">Get in Touch with Our Team</h1>
        <p className="text-slate-500">
          Have questions about student registration, corporate recruiter drives, or institutional onboarding? We are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Contact Info Sidebar */}
        <div className="space-y-4">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Helpdesk Coordinates</h3>

            <div className="space-y-3 text-slate-600">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-50 text-brand-600 mt-0.5">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="block font-bold text-slate-900 text-xs">Email Inquiries</span>
                  <span className="text-slate-500">placements@nexthire.edu</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="block font-bold text-slate-900 text-xs">Toll-Free Helpline</span>
                  <span className="text-slate-500">+91 1800 123 4567</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="block font-bold text-slate-900 text-xs">Headquarters</span>
                  <span className="text-slate-500">Technology Park, Outer Ring Road, Bangalore - 560103</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="md:col-span-2 p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Send a Direct Message</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Priya Sharma / Rahul Mehta"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@domain.com"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Your Role / Affiliation</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="student">Student / Job Seeker</option>
                  <option value="recruiter">Corporate Recruiter</option>
                  <option value="company">Enterprise Company</option>
                  <option value="college">College Placement Officer</option>
                  <option value="other">Other Inquiry</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="e.g. On-Campus Recruitment Drive Inquiry"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Message Description *</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Detail your inquiry or request for assistance..."
                className="w-full p-2.5 rounded-xl border border-slate-300"
              ></textarea>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold flex items-center gap-2 shadow-sm transition"
            >
              <Send className="w-4 h-4" />
              <span>Submit Message</span>
            </button>
          </form>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-brand-600" />
          <span>Frequently Asked Questions (FAQ)</span>
        </h3>

        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-slate-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full p-3 text-left font-bold text-slate-800 hover:bg-slate-50 flex items-center justify-between"
              >
                <span>{faq.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {openFaq === i && (
                <div className="p-3 bg-slate-50 border-t border-slate-200 text-slate-600 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
