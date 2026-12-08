const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const Patient = require("../models/Patient");
const { isAdmin } = require("../middleware/authMiddleware");
const { logAuditEvent } = require("../utils/auditLogger");

const requireAuthenticated = (req, res, next) => {
  if (req.session?.user || req.session?.doctor) {
    return next();
  }
  return res.status(401).json({ error: "Authentication required" });
};

const JSON_ARRAY_FIELDS = [
  "chronicConditions",
  "medicationAllergies",
  "familyHistory",
  "medsList",
  "ongoingTherapies",
  "dietType",
  "doctorVisits",
  "prescriptions",
  "vitals",
  "billingRecords",
];

const BOOLEAN_FIELDS = [
  "eligibleForDonation",
  "surgeries",
  "geneticOrBiopsyTest",
  "polioVaccine",
  "covidBooster",
  "currentMeds",
  "followUpRequired",
];

const INT_FIELDS = ["totalDonations", "cigarettesPerDay"];
const FLOAT_FIELDS = ["weight", "height", "sleepHours"];
const DATE_FIELDS = ["dob", "lastDonationDate", "tetanusShot", "followUpDate"];

const parsePatientPayload = (body, { isUpdate }) => {
  const data = { ...body };

  for (const field of JSON_ARRAY_FIELDS) {
    if (typeof data[field] === "string") {
      try {
        data[field] = JSON.parse(data[field] || "[]");
      } catch {
        return { error: `Invalid JSON format for ${field}` };
      }
    }
  }

  for (const field of BOOLEAN_FIELDS) {
    if (!isUpdate || data[field] !== undefined) {
      data[field] = data[field] === "true" || data[field] === true;
    }
  }

  for (const field of INT_FIELDS) {
    if (!isUpdate || data[field] !== undefined) {
      data[field] = parseInt(data[field], 10) || 0;
    }
  }

  for (const field of FLOAT_FIELDS) {
    if (!isUpdate || data[field] !== undefined) {
      data[field] = parseFloat(data[field]) || 0;
    }
  }

  for (const field of DATE_FIELDS) {
    if (data[field]) {
      const parsed = new Date(data[field]);
      if (Number.isNaN(parsed.getTime())) {
        return { error: `Invalid date format for ${field}` };
      }
      data[field] = parsed;
    } else if (isUpdate && data[field] === undefined) {
      delete data[field];
    }
  }

  return { data };
};

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    let dir = 'uploads/';
    if (file.fieldname === 'insuranceFile') dir += 'patients/insurance/';
    else if (file.fieldname === 'bloodReport') dir += 'patients/blood/';
    else if (file.fieldname === 'imagingReport') dir += 'patients/imaging/';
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
  { name: 'insuranceFile', maxCount: 1 },
  { name: 'bloodReport', maxCount: 1 },
  { name: 'imagingReport', maxCount: 1 },
]);

const handleUploads = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    return next();
  });
};

// Create a new patient record with file uploads
router.post("/patients", requireAuthenticated, handleUploads, async (req, res) => {
  const parsed = parsePatientPayload(req.body, { isUpdate: false });
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }
  const patientData = parsed.data;

  if (req.files) {
    if (req.files.insuranceFile) patientData.insuranceFile = `/uploads/patients/insurance/${req.files.insuranceFile[0].filename}`;
    if (req.files.bloodReport) patientData.bloodReport = `/uploads/patients/blood/${req.files.bloodReport[0].filename}`;
    if (req.files.imagingReport) patientData.imagingReport = `/uploads/patients/imaging/${req.files.imagingReport[0].filename}`;
  }

  try {
    const newPatient = new Patient(patientData);
    await newPatient.save();
    await logAuditEvent(req, { action: 'ehr_create', resourceType: 'Patient', resourceId: newPatient._id });
    return res.status(201).json({ message: "Patient registered successfully", patient: newPatient });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Get all patients (Admin only)
router.get("/patients", isAdmin, async (_req, res) => {
  try {
    const patients = await Patient.find();
    await logAuditEvent(req, { action: 'ehr_list', resourceType: 'Patient' });
    return res.status(200).json(patients);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Get a specific patient by ID
router.get("/patients/:id", requireAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid Patient ID format" });
    }

    const patient = await Patient.findById(id);
    if (!patient) {
      return res.status(404).json({ error: "Patient not found" });
    }

    await logAuditEvent(req, { action: 'ehr_read', resourceType: 'Patient', resourceId: patient._id });
    return res.status(200).json(patient);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Update a patient record with file uploads
router.put("/patients/:id", requireAuthenticated, handleUploads, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Invalid Patient ID format" });
  }

  const parsed = parsePatientPayload(req.body, { isUpdate: true });
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }
  const patientData = parsed.data;

  if (req.files) {
    if (req.files.insuranceFile) patientData.insuranceFile = `/uploads/patients/insurance/${req.files.insuranceFile[0].filename}`;
    if (req.files.bloodReport) patientData.bloodReport = `/uploads/patients/blood/${req.files.bloodReport[0].filename}`;
    if (req.files.imagingReport) patientData.imagingReport = `/uploads/patients/imaging/${req.files.imagingReport[0].filename}`;
  }

  try {
    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      { ...patientData, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!updatedPatient) {
      return res.status(404).json({ error: "Patient not found" });
    }
    await logAuditEvent(req, { action: 'ehr_update', resourceType: 'Patient', resourceId: updatedPatient._id });
    return res.status(200).json({ message: "Patient updated successfully", patient: updatedPatient });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Delete a patient record (Admin only)
router.delete("/patients/:id", isAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid Patient ID format" });
    }
    const deletedPatient = await Patient.findByIdAndDelete(req.params.id);
    if (!deletedPatient) {
      return res.status(404).json({ error: "Patient not found" });
    }
    await logAuditEvent(req, { action: 'ehr_delete', resourceType: 'Patient', resourceId: deletedPatient._id });
    return res.status(200).json({ message: "Patient deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
