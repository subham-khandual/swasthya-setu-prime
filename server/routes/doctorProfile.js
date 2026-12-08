const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const DoctorProfile = require("../models/DoctorProfile");
const { isAdmin } = require("../middleware/authMiddleware");

const requireAuthenticated = (req, res, next) => {
  if (req.session?.user || req.session?.doctor) {
    return next();
  }
  return res.status(401).json({ error: "Authentication required" });
};

const requireStaffOrAdmin = (req, res, next) => {
  if (
    (req.session?.user && req.session.user.userType === "admin") ||
    req.session?.doctor
  ) {
    return next();
  }
  return res.status(403).json({ error: "Access denied. Doctor or admin privileges required." });
};

const JSON_ARRAY_FIELDS = [
  'degrees', 'additionalCertifications', 'currentWorkplaces', 'clinicDetails',
  'workSchedule', 'consultationModes', 'languagesSpoken', 'paymentModesAccepted'
];

const BOOLEAN_FIELDS = [
  'feeVariesByComplexity', 'emergencyAvailability', 'availability24_7', 'onCallConsultation',
  'followUpDiscount', 'referralProgram', 'connectedHospitalDatabase', 'medicalRecordAccess',
  'allowPatientReviews', 'publicProfileVisibility', 'agreementConsent'
];

const NUMBER_FIELDS = [
  'yearsOfExperience', 'consultationFeeOnline', 'consultationFeeOffline',
  'maxPatientsPerDay', 'followUpDiscountPercentage'
];

const parseDoctorPayload = (body, { isUpdate }) => {
  const doctorData = { ...body };

  for (const field of JSON_ARRAY_FIELDS) {
    if (typeof doctorData[field] === "string") {
      try {
        doctorData[field] = JSON.parse(doctorData[field] || "[]");
      } catch {
        return { error: `Invalid JSON format for ${field}` };
      }
    }
  }

  if (typeof doctorData.bankDetails === "string") {
    try {
      doctorData.bankDetails = JSON.parse(doctorData.bankDetails || "{}");
    } catch {
      return { error: "Invalid JSON format for bankDetails" };
    }
  }

  for (const field of BOOLEAN_FIELDS) {
    if (!isUpdate || doctorData[field] !== undefined) {
      doctorData[field] = doctorData[field] === "true" || doctorData[field] === true;
    }
  }

  for (const field of NUMBER_FIELDS) {
    if (!isUpdate || doctorData[field] !== undefined) {
      doctorData[field] = parseFloat(doctorData[field]) || 0;
    }
  }

  if (doctorData.dob) {
    const parsedDob = new Date(doctorData.dob);
    if (Number.isNaN(parsedDob.getTime())) {
      return { error: "Invalid date format for dob" };
    }
    doctorData.dob = parsedDob;
  } else if (isUpdate && doctorData.dob === undefined) {
    delete doctorData.dob;
  }

  return { data: doctorData };
};

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    let dir = 'uploads/';
    if (file.fieldname === 'profilePhoto') dir += 'doctors/profile/';
    else if (file.fieldname === 'medCouncilCert') dir += 'doctors/certificates/';
    else if (file.fieldname === 'medicalLicense') dir += 'doctors/licenses/';
    else if (file.fieldname === 'digitalSignature') dir += 'doctors/signatures/';
    else if (file.fieldname === 'idProof') dir += 'doctors/idproof/';
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5000000 }, // 5MB limit
  fileFilter: (_req, file, cb) => {
    const fileTypes = /pdf|jpg|png/;
    const extname = fileTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = fileTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    return cb(new Error('Files must be PDF, JPG, or PNG'));
  },
}).fields([
  { name: 'profilePhoto', maxCount: 1 },
  { name: 'medCouncilCert', maxCount: 1 },
  { name: 'medicalLicense', maxCount: 1 },
  { name: 'digitalSignature', maxCount: 1 },
  { name: 'idProof', maxCount: 1 },
]);

const handleUploads = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err.message);
      return res.status(400).json({ error: err.message });
    }
    return next();
  });
};

// Routes for Doctor Profile
router.post("/doctors", requireStaffOrAdmin, handleUploads, async (req, res) => {
  const requiredFields = ['firstName', 'lastName', 'phone', 'email', 'dob', 'gender', 'medicalRegNumber', 'specialization', 'agreementConsent'];
  const missingFields = requiredFields.filter(field => !req.body[field]);
  if (missingFields.length > 0) {
    return res.status(400).json({ error: `Missing required fields: ${missingFields.join(', ')}` });
  }

  const parsed = parseDoctorPayload(req.body, { isUpdate: false });
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }
  const doctorData = parsed.data;

  if (req.files) {
    if (req.files.profilePhoto) doctorData.profilePhoto = `/uploads/doctors/profile/${req.files.profilePhoto[0].filename}`;
    if (req.files.medCouncilCert) doctorData.medCouncilCert = `/uploads/doctors/certificates/${req.files.medCouncilCert[0].filename}`;
    if (req.files.medicalLicense) doctorData.medicalLicense = `/uploads/doctors/licenses/${req.files.medicalLicense[0].filename}`;
    if (req.files.digitalSignature) doctorData.digitalSignature = `/uploads/doctors/signatures/${req.files.digitalSignature[0].filename}`;
    if (req.files.idProof) doctorData.idProof = `/uploads/doctors/idproof/${req.files.idProof[0].filename}`;
  }

  try {
    const newDoctor = new DoctorProfile(doctorData);
    await newDoctor.save();
    return res.status(201).json({ message: "Doctor registered successfully", doctor: newDoctor });
  } catch (err) {
    console.error('Error saving doctor:', err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/doctors", requireAuthenticated, async (req, res) => {
  try {
    const isStaff = (req.session?.user?.userType === 'admin') || Boolean(req.session?.doctor);
    const query = DoctorProfile.find();
    if (!isStaff) {
      query.select('-bankDetails -upiId -idProof');
    }
    const doctors = await query;
    return res.status(200).json(doctors);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/doctors/:id", requireAuthenticated, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid doctor id" });
    }
    const isStaff = (req.session?.user?.userType === 'admin') || Boolean(req.session?.doctor);
    const query = DoctorProfile.findById(req.params.id);
    if (!isStaff) {
      query.select('-bankDetails -upiId -idProof');
    }
    const doctor = await query;
    if (!doctor) {
      return res.status(404).json({ error: "Doctor not found" });
    }
    return res.status(200).json(doctor);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.put("/doctors/:id", requireStaffOrAdmin, handleUploads, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Invalid doctor id" });
  }

  const parsed = parseDoctorPayload(req.body, { isUpdate: true });
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }
  const doctorData = parsed.data;

  if (req.files) {
    if (req.files.profilePhoto) doctorData.profilePhoto = `/uploads/doctors/profile/${req.files.profilePhoto[0].filename}`;
    if (req.files.medCouncilCert) doctorData.medCouncilCert = `/uploads/doctors/certificates/${req.files.medCouncilCert[0].filename}`;
    if (req.files.medicalLicense) doctorData.medicalLicense = `/uploads/doctors/licenses/${req.files.medicalLicense[0].filename}`;
    if (req.files.digitalSignature) doctorData.digitalSignature = `/uploads/doctors/signatures/${req.files.digitalSignature[0].filename}`;
    if (req.files.idProof) doctorData.idProof = `/uploads/doctors/idproof/${req.files.idProof[0].filename}`;
  }

  try {
    const updatedDoctor = await DoctorProfile.findByIdAndUpdate(
      req.params.id,
      { ...doctorData, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!updatedDoctor) {
      return res.status(404).json({ error: "Doctor not found" });
    }
    return res.status(200).json({ message: "Doctor updated successfully", doctor: updatedDoctor });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.delete("/doctors/:id", isAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid doctor id" });
    }
    const deletedDoctor = await DoctorProfile.findByIdAndDelete(req.params.id);
    if (!deletedDoctor) {
      return res.status(404).json({ error: "Doctor not found" });
    }
    return res.status(200).json({ message: "Doctor deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
