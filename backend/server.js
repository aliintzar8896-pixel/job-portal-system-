const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Load Models
const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');
const CollegeRecord = require('./models/CollegeRecord');
const Notification = require('./models/Notification');
const {
  mockUsers,
  mockJobs,
  mockApplications,
  mockCollegeRecords,
  mockNotifications,
} = require('./data/mockSeed');

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in the project root .env file.');
}
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jobportal';

// Configure upload storage for resumes
const uploadDir = path.join(__dirname, 'public', 'uploads', 'resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `resume-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only document files (.pdf, .doc, .docx) are allowed.'));
    }
  },
});

// Resilient memory cache fallback
let isMongoConnected = false;
const memory = {
  users: JSON.parse(JSON.stringify(mockUsers)),
  jobs: JSON.parse(JSON.stringify(mockJobs)),
  applications: JSON.parse(JSON.stringify(mockApplications)),
  collegeRecords: JSON.parse(JSON.stringify(mockCollegeRecords)),
  notifications: JSON.parse(JSON.stringify(mockNotifications)),
};

// Database connection & seeding
const connectToDatabase = async () => {
  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2500,
    });
    isMongoConnected = true;
    console.log('MongoDB connected successfully to:', mongoUri);

    // Auto-seed initial data if collections are empty
    const seedRequired =
      (await User.countDocuments()) === 0 ||
      (await Job.countDocuments()) === 0 ||
      (await Application.countDocuments()) === 0 ||
      (await CollegeRecord.countDocuments()) === 0 ||
      (await Notification.countDocuments()) === 0;
    if (seedRequired) {
      console.log('Database empty. Seeding initial realistic placement and job data...');
      if ((await User.countDocuments()) === 0) await User.insertMany(mockUsers);
      if ((await Job.countDocuments()) === 0) await Job.insertMany(mockJobs);
      if ((await Application.countDocuments()) === 0) await Application.insertMany(mockApplications);
      if ((await CollegeRecord.countDocuments()) === 0) await CollegeRecord.insertMany(mockCollegeRecords);
      if ((await Notification.countDocuments()) === 0) await Notification.insertMany(mockNotifications);
      console.log('Seeding completed successfully!');
    }
  } catch (error) {
    isMongoConnected = false;
    console.warn('MongoDB connection failed or timed out. Operating in memory-seed fallback mode.', error.message);
  }
};

connectToDatabase();

// Middlewares
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// Helper functions
const sanitizeUser = (user) => {
  if (!user) return null;
  const userObj = user.toObject ? user.toObject() : { ...user };
  delete userObj.password;
  delete userObj.__v;
  return userObj;
};

const signToken = (user) => {
  return jwt.sign(
    {
      id: user.id || user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const getTokenFromRequest = (req) => {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return req.cookies?.token || null;
};

const requireAuth = async (req, res, next) => {
  const token = getTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please log in.' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    let user = null;

    if (isMongoConnected) {
      try {
        user = await User.findOne({
          $or: [{ id: payload.id }, { _id: mongoose.isValidObjectId(payload.id) ? payload.id : undefined }],
        });
      } catch (err) {
        user = null;
      }
    }

    if (!user) {
      user = memory.users.find((u) => u.id === payload.id || u.email === payload.email);
    }

    if (!user) {
      return res.status(401).json({ message: 'User account not found.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Session expired or invalid token.' });
  }
};

const requireRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || (!roles.includes(req.user.role) && req.user.role !== 'admin')) {
      return res.status(403).json({ message: `Access denied. Requires one of: [${roles.join(', ')}]` });
    }
    next();
  };
};

// ==========================================
// 1. SYSTEM & HEALTH
// ==========================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    system: 'Job Portal – Student & Employee Recruitment Management System',
    timestamp: new Date().toISOString(),
    database: isMongoConnected ? 'MongoDB (Connected)' : 'In-Memory Synchronized Engine',
  });
});

// ==========================================
// 2. AUTHENTICATION & PROFILE
// ==========================================
app.post(['/api/auth/register', '/api/register'], async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'student',
      phone,
      college,
      rollNumber,
      department,
      cgpa,
      companyName,
      designation,
      institutionCode,
    } = req.body || {};

    const allowedRoles = ['student', 'recruiter', 'company', 'college'];
    if (role === 'admin' || !allowedRoles.includes(role)) {
      return res.status(403).json({
        message: 'Admin self-registration is disabled for platform security. Platform administrators must sign in directly.',
      });
    }

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    let existingUser = null;

    if (isMongoConnected && mongoose.connection.readyState === 1) {
      try {
        existingUser = await User.findOne({ email: cleanEmail });
      } catch (err) {
        existingUser = memory.users.find((u) => u.email === cleanEmail);
      }
    } else {
      existingUser = memory.users.find((u) => u.email === cleanEmail);
    }

    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = randomUUID();

    const userData = {
      id: userId,
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role,
      phone: phone || '',
      verified: role === 'student',
      college: college || '',
      rollNumber: rollNumber || '',
      department: department || '',
      cgpa: cgpa ? parseFloat(cgpa) : null,
      companyName: companyName || '',
      designation: designation || '',
      institutionCode: institutionCode || '',
      skills: [],
      savedJobs: [],
      createdAt: new Date(),
    };

    if (isMongoConnected && mongoose.connection.readyState === 1) {
      try {
        await User.create(userData);
      } catch (dbErr) {
        console.warn('MongoDB User.create fallback to memory:', dbErr.message);
      }
    }
    memory.users.push(userData);

    const token = signToken(userData);
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });

    res.status(201).json({
      message: 'Account registered successfully!',
      user: sanitizeUser(userData),
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Registration failed.' });
  }
});

app.post(['/api/auth/login', '/api/login'], async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    let user = null;

    if (isMongoConnected) {
      user = await User.findOne({ email: cleanEmail });
    }

    if (!user) {
      user = memory.users.find((u) => u.email === cleanEmail);
    }

    if (!user) {
      return res.status(401).json({ message: 'No account found with this email address.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password. Please try again.' });
    }

    const token = signToken(user);
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });

    res.json({
      message: 'Login successful!',
      user: sanitizeUser(user),
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Login failed.' });
  }
});

// Instant 1-Click Demo Login for presentations
app.post('/api/auth/demo-login', async (req, res) => {
  const { role = 'student' } = req.body || {};
  let targetUser = null;

  const roleMap = {
    student: 'student@jobportal.com',
    recruiter: 'recruiter@jobportal.com',
    company: 'company@jobportal.com',
    college: 'college@jobportal.com',
    admin: 'admin@jobportal.com',
  };

  const targetEmail = roleMap[role] || roleMap.student;

  if (isMongoConnected) {
    targetUser = await User.findOne({ email: targetEmail });
  }

  if (!targetUser) {
    targetUser = memory.users.find((u) => u.email === targetEmail);
  }

  if (!targetUser) {
    return res.status(404).json({ message: `Demo user for role "${role}" not found.` });
  }

  const token = signToken(targetUser);
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });

  res.json({
    message: `Logged in as demo ${role.toUpperCase()} (${targetUser.name})`,
    user: sanitizeUser(targetUser),
    token,
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.put('/api/auth/profile', requireAuth, async (req, res) => {
  try {
    const allowedFields = [
      'name', 'phone', 'avatar', 'college', 'rollNumber', 'department', 'cgpa',
      'graduationYear', 'skills', 'bio', 'resumeUrl', 'resumeOriginalName',
      'github', 'linkedin', 'companyName', 'designation', 'companyWebsite',
      'companySize', 'companyIndustry', 'companyLocation', 'companyAbout',
      'institutionCode', 'placementOfficer', 'collegeWebsite', 'nirfRanking', 'accreditation'
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (isMongoConnected) {
      const updated = await User.findOneAndUpdate(
        { $or: [{ id: req.user.id }, { _id: req.user._id }] },
        { $set: updates },
        { new: true }
      );
      if (updated) {
        req.user = updated;
      }
    }

    // Always update in memory store too
    const memUser = memory.users.find((u) => u.id === req.user.id || u.email === req.user.email);
    if (memUser) {
      Object.assign(memUser, updates);
      req.user = memUser;
    }

    res.json({
      message: 'Profile updated successfully!',
      user: sanitizeUser(req.user),
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Profile update failed.' });
  }
});

// ==========================================
// 3. RESUME UPLOAD SYSTEM
// ==========================================
app.post('/api/resumes/upload', requireAuth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No resume file uploaded.' });
    }

    const fileUrl = `/uploads/resumes/${req.file.filename}`;
    const originalName = req.file.originalname;

    // Auto-update student profile if student is uploading
    if (req.user.role === 'student') {
      if (isMongoConnected) {
        await User.updateOne(
          { $or: [{ id: req.user.id }, { _id: req.user._id }] },
          { $set: { resumeUrl: fileUrl, resumeOriginalName: originalName } }
        );
      }
      const memUser = memory.users.find((u) => u.id === req.user.id || u.email === req.user.email);
      if (memUser) {
        memUser.resumeUrl = fileUrl;
        memUser.resumeOriginalName = originalName;
      }
    }

    res.json({
      message: 'Resume uploaded successfully!',
      resumeUrl: fileUrl,
      resumeOriginalName: originalName,
      sizeBytes: req.file.size,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to upload resume.' });
  }
});

// ==========================================
// 4. JOBS (CRUD & ADVANCED FILTERS)
// ==========================================
app.get('/api/jobs', async (req, res) => {
  try {
    const { search, location, jobType, department, minCgpa, recruiterId } = req.query;

    let jobs = [];
    if (isMongoConnected) {
      try {
        jobs = await Job.find().sort({ createdAt: -1 }).lean();
      } catch (e) {
        jobs = [...memory.jobs];
      }
    } else {
      jobs = [...memory.jobs];
    }

    // Apply filtering
    if (search) {
      const term = search.toLowerCase();
      jobs = jobs.filter(
        (job) =>
          job.title.toLowerCase().includes(term) ||
          job.company.toLowerCase().includes(term) ||
          job.description.toLowerCase().includes(term) ||
          (job.skillsRequired && job.skillsRequired.some((s) => s.toLowerCase().includes(term)))
      );
    }

    if (location && location !== 'All Locations') {
      const locTerm = location.toLowerCase();
      jobs = jobs.filter((job) => job.location.toLowerCase().includes(locTerm));
    }

    if (jobType && jobType !== 'All Types') {
      jobs = jobs.filter((job) => job.jobType.toLowerCase() === jobType.toLowerCase());
    }

    if (department && department !== 'All Departments') {
      const deptTerm = department.toLowerCase();
      jobs = jobs.filter(
        (job) =>
          !job.eligibleDepartments ||
          job.eligibleDepartments.includes('All') ||
          job.eligibleDepartments.some((d) => d.toLowerCase().includes(deptTerm))
      );
    }

    if (minCgpa) {
      const cgpaVal = parseFloat(minCgpa);
      jobs = jobs.filter((job) => (job.minCgpa || 0) <= cgpaVal);
    }

    if (recruiterId) {
      jobs = jobs.filter((job) => job.recruiterId === recruiterId || job.companyId === recruiterId);
    }

    res.json({ jobs, total: jobs.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/jobs/:id', async (req, res) => {
  try {
    let job = null;
    if (isMongoConnected) {
      try {
        job = await Job.findOne({ $or: [{ id: req.params.id }, { _id: mongoose.isValidObjectId(req.params.id) ? req.params.id : undefined }] }).lean();
      } catch (e) {
        job = null;
      }
    }

    if (!job) {
      job = memory.jobs.find((j) => j.id === req.params.id || j._id === req.params.id);
    }

    if (!job) {
      return res.status(404).json({ message: 'Job opening not found.' });
    }

    res.json({ job });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/jobs', requireAuth, requireRoles('recruiter', 'company', 'admin'), async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      jobType = 'Full-time',
      salary = 'Competitive',
      minCgpa = 0,
      eligibleDepartments = ['All'],
      skillsRequired = [],
      experienceLevel = 'Entry Level',
      description,
      responsibilities = [],
      requirements = [],
      benefits = [],
      deadline = '',
    } = req.body || {};

    if (!title || !company || !location || !description) {
      return res.status(400).json({ message: 'Title, company, location, and description are required.' });
    }

    const jobId = `job-${Date.now()}`;
    const newJob = {
      id: jobId,
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      jobType,
      salary: salary || 'Competitive',
      minCgpa: Number(minCgpa) || 0,
      eligibleDepartments: Array.isArray(eligibleDepartments) ? eligibleDepartments : [eligibleDepartments],
      skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : skillsRequired.split(',').map((s) => s.trim()),
      experienceLevel,
      description,
      responsibilities: Array.isArray(responsibilities) ? responsibilities : [responsibilities],
      requirements: Array.isArray(requirements) ? requirements : [requirements],
      benefits: Array.isArray(benefits) ? benefits : [benefits],
      deadline,
      status: 'active',
      recruiterId: req.user.id || String(req.user._id),
      recruiterName: req.user.name,
      companyId: req.user.id || String(req.user._id),
      applicantsCount: 0,
      createdAt: new Date(),
    };

    if (isMongoConnected) {
      await Job.create(newJob);
    }
    memory.jobs.unshift(newJob);

    res.status(201).json({ message: 'Job posted successfully!', job: newJob });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to post job.' });
  }
});

app.put('/api/jobs/:id', requireAuth, async (req, res) => {
  try {
    let job = memory.jobs.find((j) => j.id === req.params.id || j._id === req.params.id);

    if (isMongoConnected) {
      const dbJob = await Job.findOne({ $or: [{ id: req.params.id }, { _id: mongoose.isValidObjectId(req.params.id) ? req.params.id : undefined }] });
      if (dbJob) job = dbJob;
    }

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    const userId = req.user.id || String(req.user._id);
    if (job.recruiterId !== userId && job.companyId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized to edit this job post.' });
    }

    const updates = req.body;
    if (isMongoConnected) {
      await Job.updateOne({ _id: job._id }, { $set: updates });
    }

    const memJob = memory.jobs.find((j) => j.id === req.params.id);
    if (memJob) {
      Object.assign(memJob, updates);
    }

    res.json({ message: 'Job details updated successfully!', job: { ...job, ...updates } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/jobs/:id', requireAuth, async (req, res) => {
  try {
    const jobId = req.params.id;
    let job = memory.jobs.find((j) => j.id === jobId);

    if (isMongoConnected) {
      const dbJob = await Job.findOne({ $or: [{ id: jobId }, { _id: mongoose.isValidObjectId(jobId) ? jobId : undefined }] });
      if (dbJob) job = dbJob;
    }

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    const userId = req.user.id || String(req.user._id);
    if (job.recruiterId !== userId && job.companyId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized to delete this job.' });
    }

    if (isMongoConnected) {
      await Job.deleteOne({ _id: job._id });
    }

    const idx = memory.jobs.findIndex((j) => j.id === jobId);
    if (idx !== -1) memory.jobs.splice(idx, 1);

    res.json({ message: 'Job deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Toggle Save/Bookmark Job
app.post('/api/jobs/:id/save', requireAuth, async (req, res) => {
  try {
    const jobId = req.params.id;
    const userId = req.user.id || String(req.user._id);
    let savedJobs = req.user.savedJobs || [];

    const isAlreadySaved = savedJobs.includes(jobId);
    if (isAlreadySaved) {
      savedJobs = savedJobs.filter((id) => id !== jobId);
    } else {
      savedJobs.push(jobId);
    }

    if (isMongoConnected) {
      await User.updateOne({ $or: [{ id: userId }, { _id: req.user._id }] }, { $set: { savedJobs } });
    }

    const memUser = memory.users.find((u) => u.id === userId || u.email === req.user.email);
    if (memUser) memUser.savedJobs = savedJobs;

    res.json({
      message: isAlreadySaved ? 'Job removed from bookmarks.' : 'Job saved to bookmarks!',
      saved: !isAlreadySaved,
      savedJobs,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// 5. APPLICATIONS & INTERVIEW WORKFLOW
// ==========================================
app.post('/api/applications', requireAuth, requireRoles('student'), async (req, res) => {
  try {
    const { jobId, coverNote, resumeUrl } = req.body || {};

    if (!jobId) {
      return res.status(400).json({ message: 'Target Job ID is required.' });
    }

    let job = memory.jobs.find((j) => j.id === jobId || j._id === jobId);
    if (isMongoConnected) {
      const dbJob = await Job.findOne({ $or: [{ id: jobId }, { _id: mongoose.isValidObjectId(jobId) ? jobId : undefined }] });
      if (dbJob) job = dbJob;
    }

    if (!job) {
      return res.status(404).json({ message: 'Job opening not found or closed.' });
    }

    const studentId = req.user.id || String(req.user._id);

    // Check duplicate application
    const existing = memory.applications.find(
      (a) => a.jobId === (job.id || String(job._id)) && a.studentId === studentId
    );
    if (existing) {
      return res.status(409).json({ message: 'You have already applied for this job.' });
    }

    const appId = `app-${Date.now()}`;
    const newApplication = {
      id: appId,
      jobId: job.id || String(job._id),
      jobTitle: job.title,
      company: job.company,
      studentId,
      studentName: req.user.name,
      studentEmail: req.user.email,
      studentPhone: req.user.phone || '',
      collegeName: req.user.college || 'Engineering Institute',
      rollNumber: req.user.rollNumber || '',
      department: req.user.department || '',
      cgpa: req.user.cgpa || 0,
      recruiterId: job.recruiterId,
      resumeUrl: resumeUrl || req.user.resumeUrl || '/uploads/resumes/sample-priya-sharma-resume.pdf',
      resumeOriginalName: req.user.resumeOriginalName || 'Resume.pdf',
      coverNote: coverNote || '',
      status: 'applied',
      interviewDetails: {
        date: '',
        time: '',
        mode: 'Online - Google Meet',
        link: '',
        notes: '',
        roundName: 'Technical Screening',
      },
      statusHistory: [
        {
          status: 'applied',
          updatedAt: new Date(),
          remarks: 'Application submitted successfully.',
          updatedBy: req.user.name,
        },
      ],
      appliedAt: new Date(),
    };

    if (isMongoConnected) {
      await Application.create(newApplication);
      await Job.updateOne({ _id: job._id }, { $inc: { applicantsCount: 1 } });
    }

    memory.applications.unshift(newApplication);
    job.applicantsCount = (job.applicantsCount || 0) + 1;

    // Create Notification for Recruiter
    const notif = {
      id: `notif-${Date.now()}`,
      userId: job.recruiterId,
      title: 'New Candidate Application',
      message: `${req.user.name} (${req.user.department || 'Student'}) applied for ${job.title}`,
      type: 'application',
      link: '#dashboard',
      read: false,
      createdAt: new Date(),
    };
    memory.notifications.unshift(notif);
    if (isMongoConnected) {
      await Notification.create(notif);
    }

    res.status(201).json({
      message: 'Application submitted successfully!',
      application: newApplication,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Application submission failed.' });
  }
});

// Student: View own applications
app.get('/api/applications/my', requireAuth, async (req, res) => {
  try {
    const studentId = req.user.id || String(req.user._id);
    let apps = memory.applications.filter((a) => a.studentId === studentId);

    if (isMongoConnected) {
      try {
        const dbApps = await Application.find({ studentId }).sort({ appliedAt: -1 }).lean();
        if (dbApps && dbApps.length > 0) apps = dbApps;
      } catch (e) {
        // use memory
      }
    }

    res.json({ applications: apps });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Recruiter / Company: View applications for their postings
app.get('/api/applications/recruiter', requireAuth, requireRoles('recruiter', 'company', 'admin'), async (req, res) => {
  try {
    const recruiterId = req.user.id || String(req.user._id);
    let apps = [];

    if (req.user.role === 'admin') {
      apps = isMongoConnected ? await Application.find().sort({ appliedAt: -1 }).lean() : [...memory.applications];
    } else {
      apps = isMongoConnected
        ? await Application.find({ recruiterId }).sort({ appliedAt: -1 }).lean()
        : memory.applications.filter((a) => a.recruiterId === recruiterId);
    }

    res.json({ applications: apps });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Application Status & Schedule Interviews
app.put('/api/applications/:id/status', requireAuth, requireRoles('recruiter', 'company', 'admin'), async (req, res) => {
  try {
    const appId = req.params.id;
    const { status, interviewDetails = {}, remarks = '' } = req.body || {};

    const validStatuses = ['applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: [${validStatuses.join(', ')}]` });
    }

    let application = memory.applications.find((a) => a.id === appId || a._id === appId);
    if (isMongoConnected) {
      const dbApp = await Application.findOne({ $or: [{ id: appId }, { _id: mongoose.isValidObjectId(appId) ? appId : undefined }] });
      if (dbApp) application = dbApp;
    }

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    application.status = status;
    if (interviewDetails && Object.keys(interviewDetails).length > 0) {
      application.interviewDetails = {
        ...application.interviewDetails,
        ...interviewDetails,
      };
    }

    const historyEntry = {
      status,
      updatedAt: new Date(),
      remarks: remarks || `Status updated to ${status.replace('_', ' ').toUpperCase()}`,
      updatedBy: req.user.name,
    };
    if (!Array.isArray(application.statusHistory)) application.statusHistory = [];
    application.statusHistory.push(historyEntry);

    if (isMongoConnected) {
      await Application.updateOne(
        { _id: application._id },
        {
          $set: {
            status,
            interviewDetails: application.interviewDetails,
            statusHistory: application.statusHistory,
          },
        }
      );
    }

    // Alert the student
    const notif = {
      id: `notif-${Date.now()}`,
      userId: application.studentId,
      title: `Status Update: ${application.company}`,
      message: `Your application for "${application.jobTitle}" has been updated to ${status.replace('_', ' ').toUpperCase()}.`,
      type: status === 'interview_scheduled' ? 'interview' : status === 'selected' ? 'offer' : 'application',
      link: '#applications',
      read: false,
      createdAt: new Date(),
    };
    memory.notifications.unshift(notif);
    if (isMongoConnected) await Notification.create(notif);

    res.json({
      message: `Application marked as ${status.replace('_', ' ')}!`,
      application,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// 6. COLLEGE PLACEMENT MANAGEMENT
// ==========================================
app.get('/api/college/students', requireAuth, async (req, res) => {
  try {
    const collegeId = req.user.id || String(req.user._id);
    let records = [];

    if (req.user.role === 'admin') {
      records = isMongoConnected ? await CollegeRecord.find().lean() : [...memory.collegeRecords];
    } else {
      records = isMongoConnected
        ? await CollegeRecord.find({ collegeId }).lean()
        : memory.collegeRecords.filter((r) => r.collegeId === collegeId);
    }

    res.json({ students: records });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/college/students', requireAuth, requireRoles('college', 'admin'), async (req, res) => {
  try {
    const {
      studentName,
      rollNo,
      department,
      batch = '2021-2025',
      cgpa,
      isEligible = true,
      placementStatus = 'Unplaced',
      companyPlaced = '',
      packageOffer = '',
      email = '',
      phone = '',
    } = req.body || {};

    if (!studentName || !rollNo || !department || cgpa === undefined) {
      return res.status(400).json({ message: 'Student name, roll number, department, and CGPA are required.' });
    }

    const collegeId = req.user.id || String(req.user._id);
    const newRecord = {
      id: `rec-${Date.now()}`,
      collegeId,
      collegeName: req.user.name || 'Institution',
      studentName: studentName.trim(),
      rollNo: rollNo.trim().toUpperCase(),
      department: department.trim(),
      batch,
      cgpa: parseFloat(cgpa),
      isEligible: Boolean(isEligible),
      placementStatus,
      companyPlaced: companyPlaced || '',
      packageOffer: packageOffer || '',
      email: email.trim(),
      phone: phone.trim(),
      createdAt: new Date(),
    };

    if (isMongoConnected) {
      await CollegeRecord.create(newRecord);
    }
    memory.collegeRecords.push(newRecord);

    res.status(201).json({ message: 'Student added to placement records!', student: newRecord });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/college/students/:id', requireAuth, requireRoles('college', 'admin'), async (req, res) => {
  try {
    const recId = req.params.id;
    let record = memory.collegeRecords.find((r) => r.id === recId || r._id === recId);

    if (!record) {
      return res.status(404).json({ message: 'Student record not found.' });
    }

    Object.assign(record, req.body);

    if (isMongoConnected) {
      await CollegeRecord.updateOne(
        { $or: [{ id: recId }, { _id: mongoose.isValidObjectId(recId) ? recId : undefined }] },
        { $set: req.body }
      );
    }

    res.json({ message: 'Student placement record updated.', student: record });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/college/students/:id', requireAuth, requireRoles('college', 'admin'), async (req, res) => {
  try {
    const recId = req.params.id;
    const idx = memory.collegeRecords.findIndex((r) => r.id === recId || r._id === recId);
    if (idx !== -1) {
      const record = memory.collegeRecords[idx];
      const collegeId = req.user.id || String(req.user._id);
      if (req.user.role !== 'admin' && record.collegeId !== collegeId) {
        return res.status(403).json({ message: 'Unauthorized to delete this student record.' });
      }
    }

    if (idx !== -1) {
      memory.collegeRecords.splice(idx, 1);
    }

    if (isMongoConnected) {
      await CollegeRecord.deleteOne({ $or: [{ id: recId }, { _id: mongoose.isValidObjectId(recId) ? recId : undefined }] });
    }

    res.json({ message: 'Student record removed.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// 7. DASHBOARD STATS (ROLE SPECIFIC)
// ==========================================
app.get('/api/stats/dashboard', requireAuth, async (req, res) => {
  try {
    const user = req.user;
    const userId = user.id || String(user._id);

    if (user.role === 'student') {
      const myApps = isMongoConnected
        ? await Application.find({ studentId: userId }).lean()
        : memory.applications.filter((a) => a.studentId === userId);
      const applied = myApps.length;
      const shortlisted = myApps.filter((a) => a.status === 'shortlisted').length;
      const interviews = myApps.filter((a) => a.status === 'interview_scheduled').length;
      const selected = myApps.filter((a) => a.status === 'selected').length;

      return res.json({
        role: 'student',
        stats: {
          applied,
          shortlisted,
          interviews,
          selected,
          savedCount: (user.savedJobs || []).length,
        },
      });
    }

    if (user.role === 'recruiter' || user.role === 'company') {
      const myJobs = isMongoConnected
        ? await Job.find({ $or: [{ recruiterId: userId }, { companyId: userId }] }).lean()
        : memory.jobs.filter((j) => j.recruiterId === userId || j.companyId === userId);
      const myApps = isMongoConnected
        ? await Application.find({ recruiterId: userId }).lean()
        : memory.applications.filter((a) => a.recruiterId === userId);

      return res.json({
        role: user.role,
        stats: {
          postedJobs: myJobs.length,
          totalApplicants: myApps.length,
          shortlisted: myApps.filter((a) => a.status === 'shortlisted').length,
          interviews: myApps.filter((a) => a.status === 'interview_scheduled').length,
          selected: myApps.filter((a) => a.status === 'selected').length,
        },
      });
    }

    if (user.role === 'college') {
      const records = isMongoConnected
        ? await CollegeRecord.find({ collegeId: userId }).lean()
        : memory.collegeRecords.filter((r) => r.collegeId === userId);
      const totalStudents = records.length;
      const eligibleStudents = records.filter((r) => r.isEligible).length;
      const placedStudents = records.filter((r) => r.placementStatus === 'Placed').length;
      const inProcess = records.filter((r) => r.placementStatus === 'In Process').length;
      const placementRate = totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0;

      return res.json({
        role: 'college',
        stats: {
          totalStudents,
          eligibleStudents,
          applications: inProcess + placedStudents,
          placements: placedStudents,
          placementRate,
        },
      });
    }

    if (user.role === 'admin') {
      const [users, jobs, applications] = isMongoConnected
        ? await Promise.all([
            User.find().lean(),
            Job.find().lean(),
            Application.find().lean(),
          ])
        : [memory.users, memory.jobs, memory.applications];
      return res.json({
        role: 'admin',
        stats: {
          totalStudents: users.filter((u) => u.role === 'student').length,
          totalCompanies: users.filter((u) => u.role === 'company').length,
          totalRecruiters: users.filter((u) => u.role === 'recruiter').length,
          totalColleges: users.filter((u) => u.role === 'college').length,
          totalJobs: jobs.length,
          totalApplications: applications.length,
        },
      });
    }

    res.json({ role: user.role, stats: {} });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// 8. ADMIN & PLATFORM MODERATION
// ==========================================
app.get('/api/admin/users', requireAuth, requireRoles('admin'), async (req, res) => {
  try {
    let users = [];
    if (isMongoConnected) {
      users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    } else {
      users = memory.users.map(sanitizeUser);
    }
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/admin/users/:id/verify', requireAuth, requireRoles('admin'), async (req, res) => {
  try {
    const targetId = req.params.id;
    let user = memory.users.find((u) => u.id === targetId || u._id === targetId);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.verified = !user.verified;

    if (isMongoConnected) {
      await User.updateOne(
        { $or: [{ id: targetId }, { _id: mongoose.isValidObjectId(targetId) ? targetId : undefined }] },
        { $set: { verified: user.verified } }
      );
    }

    res.json({
      message: `User ${user.verified ? 'verified' : 'unverified'} successfully!`,
      verified: user.verified,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// 9. NOTIFICATIONS
// ==========================================
app.get('/api/notifications', requireAuth, async (req, res) => {
  const userId = req.user.id || String(req.user._id);
  const notifs = isMongoConnected
    ? await Notification.find({ userId }).sort({ createdAt: -1 }).lean()
    : memory.notifications.filter((n) => n.userId === userId);
  res.json({ notifications: notifs });
});

app.put('/api/notifications/:id/read', requireAuth, async (req, res) => {
  const notif = memory.notifications.find((n) => n.id === req.params.id);
  if (notif) notif.read = true;
  if (isMongoConnected) {
    await Notification.updateOne(
      { $or: [{ id: req.params.id }, { _id: mongoose.isValidObjectId(req.params.id) ? req.params.id : undefined }] },
      { $set: { read: true } }
    );
  }
  res.json({ message: 'Notification marked read.' });
});

app.put('/api/notifications/read-all', requireAuth, async (req, res) => {
  const userId = req.user.id || String(req.user._id);
  memory.notifications.forEach((n) => {
    if (n.userId === userId) n.read = true;
  });
  if (isMongoConnected) {
    await Notification.updateMany({ userId }, { $set: { read: true } });
  }
  res.json({ message: 'All notifications marked read.' });
});

// API and upload error handling
app.use('/api', (req, res) => {
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError || error.message) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 400 : 400;
    return res.status(status).json({
      message: error.code === 'LIMIT_FILE_SIZE'
        ? 'Resume file must be 10MB or smaller.'
        : error.message,
    });
  }
  return next(error);
});

// Catch-all SPA route
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

function createServer() {
  return app;
}

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Job Portal recruitment server running at http://localhost:${PORT}`);
    console.log(`Integrated MongoDB URI: ${mongoUri}`);
  });
}

module.exports = { app, createServer, memory };
