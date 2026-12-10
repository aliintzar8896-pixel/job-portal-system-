const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, default: '' },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['student', 'recruiter', 'company', 'college', 'admin'], 
    default: 'student' 
  },
  phone: { type: String, default: '' },
  avatar: { type: String, default: '' },
  verified: { type: Boolean, default: false },
  
  // Student Specific
  college: { type: String, default: '' },
  rollNumber: { type: String, default: '' },
  department: { type: String, default: '' },
  cgpa: { type: Number, default: null },
  graduationYear: { type: Number, default: 2025 },
  skills: { type: [String], default: [] },
  bio: { type: String, default: '' },
  resumeUrl: { type: String, default: '' },
  resumeOriginalName: { type: String, default: '' },
  github: { type: String, default: '' },
  linkedin: { type: String, default: '' },

  // Recruiter & Company Specific
  companyName: { type: String, default: '' },
  designation: { type: String, default: '' },
  companyWebsite: { type: String, default: '' },
  companySize: { type: String, default: '' },
  companyIndustry: { type: String, default: '' },
  companyLocation: { type: String, default: '' },
  companyAbout: { type: String, default: '' },
  companyLogo: { type: String, default: '' },

  // College Specific
  institutionCode: { type: String, default: '' },
  placementOfficer: { type: String, default: '' },
  collegeWebsite: { type: String, default: '' },
  nirfRanking: { type: String, default: '' },
  accreditation: { type: String, default: '' },

  savedJobs: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
