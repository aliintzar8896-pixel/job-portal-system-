const mongoose = require('mongoose');

const collegeRecordSchema = new mongoose.Schema({
  id: { type: String, default: '' },
  collegeId: { type: String, required: true },
  collegeName: { type: String, default: '' },
  studentName: { type: String, required: true },
  rollNo: { type: String, required: true },
  department: { type: String, required: true },
  batch: { type: String, default: '2021-2025' },
  cgpa: { type: Number, required: true },
  isEligible: { type: Boolean, default: true },
  placementStatus: { 
    type: String, 
    enum: ['Unplaced', 'In Process', 'Placed'], 
    default: 'Unplaced' 
  },
  companyPlaced: { type: String, default: '' },
  packageOffer: { type: String, default: '' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.CollegeRecord || mongoose.model('CollegeRecord', collegeRecordSchema);
