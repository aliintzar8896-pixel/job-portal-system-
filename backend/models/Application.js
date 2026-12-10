const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  id: { type: String, default: '' },
  jobId: { type: String, required: true },
  jobTitle: { type: String, required: true },
  company: { type: String, required: true },
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  studentEmail: { type: String, required: true },
  studentPhone: { type: String, default: '' },
  collegeName: { type: String, default: '' },
  rollNumber: { type: String, default: '' },
  department: { type: String, default: '' },
  cgpa: { type: Number, default: 0 },
  recruiterId: { type: String, required: true },
  resumeUrl: { type: String, default: '' },
  resumeOriginalName: { type: String, default: '' },
  coverNote: { type: String, default: '' },
  status: { 
    type: String, 
    enum: ['applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'], 
    default: 'applied' 
  },
  interviewDetails: {
    date: { type: String, default: '' },
    time: { type: String, default: '' },
    mode: { type: String, default: 'Online - Google Meet' },
    link: { type: String, default: '' },
    notes: { type: String, default: '' },
    roundName: { type: String, default: 'Technical Interview Round 1' }
  },
  statusHistory: [{
    status: { type: String },
    updatedAt: { type: Date, default: Date.now },
    remarks: { type: String, default: '' },
    updatedBy: { type: String, default: '' }
  }],
  appliedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Application || mongoose.model('Application', applicationSchema);
