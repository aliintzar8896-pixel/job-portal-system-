const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  id: { type: String, default: '' },
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  companyLogo: { type: String, default: '' },
  location: { type: String, required: true },
  jobType: { 
    type: String, 
    enum: ['Full-time', 'Internship', 'Remote', 'Hybrid', 'Contract', 'Part-time'], 
    default: 'Full-time' 
  },
  salary: { type: String, default: 'Competitive' },
  minCgpa: { type: Number, default: 0 },
  eligibleDepartments: { type: [String], default: ['All'] },
  skillsRequired: { type: [String], default: [] },
  experienceLevel: { type: String, default: 'Fresher / Entry Level' },
  description: { type: String, required: true },
  responsibilities: { type: [String], default: [] },
  requirements: { type: [String], default: [] },
  benefits: { type: [String], default: [] },
  deadline: { type: String, default: '' },
  status: { type: String, enum: ['active', 'closed'], default: 'active' },
  recruiterId: { type: String, required: true },
  recruiterName: { type: String, default: '' },
  companyId: { type: String, default: '' },
  applicantsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Job || mongoose.model('Job', jobSchema);
