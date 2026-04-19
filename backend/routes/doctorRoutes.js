const express = require('express');
const jwt     = require('jsonwebtoken');
const bcrypt  = require('bcryptjs');
const path    = require('path');
const Doctor  = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { protectDoctor } = require('../middleware/authMiddleware');
const upload  = require('../middleware/uploadMiddleware');

const router = express.Router();

// JPG-only upload filter for doctor registration
const multer = require('multer');
const fs = require('fs');
// ✅ Absolute path — works no matter which directory VS Code / nodemon starts from
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
const uploadStorage = multer.diskStorage({
  destination: (req, file, cb) => { cb(null, uploadsDir); },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const jpgOnly = multer({
  storage: uploadStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mime = file.mimetype;
    if ((ext === '.jpg' || ext === '.jpeg') && (mime === 'image/jpeg' || mime === 'image/jpg')) {
      return cb(null, true);
    }
    cb(new Error('Only JPG/JPEG files are allowed for doctor profile photos'));
  },
});

/* ─── GET ALL DOCTORS (public) ─── */
router.get('/', async (req, res) => {
  try {
    const doctors = await Doctor.find({}).select('-password -slots_booked');
    res.json({ success: true, doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── DOCTOR PROFILE (must be before /:id) ─── */
router.get('/dashboard/profile', protectDoctor, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.docId).select('-password');
    res.json({ success: true, doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── DOCTOR APPOINTMENTS ─── */
router.get('/dashboard/appointments', protectDoctor, async (req, res) => {
  try {
    const appointments = await Appointment.find({ docId: req.docId }).sort({ date: -1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


/* ─── DOCTOR UPLOAD PROFILE PHOTO ─── */
router.put("/dashboard/photo", protectDoctor, (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, message: "No image file uploaded" });
    const imageUrl = "/uploads/" + req.file.filename;
    const updated = await Doctor.findByIdAndUpdate(
      req.docId,
      { image: imageUrl },
      { new: true }
    ).select("-password");
    res.json({ success: true, message: "Profile photo updated", doctor: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── DOCTOR UPDATE OWN PROFILE ─── */
router.put('/dashboard/profile', protectDoctor, async (req, res) => {
  try {
    const { name, speciality, degree, experience, fees, about, address } = req.body;
    const updateFields = {};
    if (name)       updateFields.name       = name;
    if (speciality) updateFields.speciality = speciality;
    if (degree)     updateFields.degree     = degree;
    if (experience !== undefined) updateFields.experience = experience;
    if (fees !== undefined)       updateFields.fees       = Number(fees);
    if (about !== undefined)      updateFields.about      = about;
    if (address)    updateFields.address    = address;

    const updated = await Doctor.findByIdAndUpdate(
      req.docId,
      { $set: updateFields },
      { new: true }
    ).select('-password');

    res.json({ success: true, message: 'Profile updated successfully', doctor: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── DOCTOR TOGGLE OWN AVAILABILITY ─── */
router.put('/dashboard/availability', protectDoctor, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.docId);
    if (!doctor)
      return res.status(404).json({ success: false, message: 'Doctor not found' });

    const updated = await Doctor.findByIdAndUpdate(
      req.docId,
      { available: !doctor.available },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: `You are now marked as ${updated.available ? 'Available' : 'Unavailable'}`,
      doctor: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── DOCTOR REGISTER (requires JPG profile photo) ─── */
router.post('/register', (req, res, next) => {
  jpgOnly.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
}, async (req, res) => {
  try {
    const { name, email, password, speciality, degree, experience, about, fees, address } = req.body;
    if (!name || !email || !password || !speciality || !degree || !fees)
      return res.status(400).json({ success: false, message: 'Name, email, password, speciality, degree and fees are required' });

    // Profile photo is REQUIRED for doctors
    if (!req.file)
      return res.status(400).json({ success: false, message: 'Profile photo is required for doctor registration (JPG format only)' });

    const existing = await Doctor.findOne({ email });
    if (existing)
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 12);
    const imageUrl = '/uploads/' + req.file.filename;

    const doctor = await Doctor.create({
      name,
      email,
      password: hashedPassword,
      image: imageUrl,
      speciality,
      degree,
      experience: experience || '',
      about:      about      || '',
      fees:       Number(fees),
      address: address ? { line1: address, line2: '' } : { line1: '', line2: '' },
      available: true,
    });

    const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      success: true,
      message: 'Doctor account created successfully',
      token,
      doctor: {
        id:         doctor._id,
        name:       doctor.name,
        email:      doctor.email,
        image:      doctor.image,
        speciality: doctor.speciality,
        degree:     doctor.degree,
        experience: doctor.experience,
        fees:       doctor.fees,
        available:  doctor.available,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── DOCTOR LOGIN ─── */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const doctor = await Doctor.findOne({ email });
    if (!doctor)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({
      success: true,
      token,
      doctor: {
        id:         doctor._id,
        name:       doctor.name,
        email:      doctor.email,
        image:      doctor.image,
        speciality: doctor.speciality,
        degree:     doctor.degree,
        experience: doctor.experience,
        fees:       doctor.fees,
        available:  doctor.available,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── MARK APPOINTMENT COMPLETE ─── */
router.put('/complete/:appointmentId', protectDoctor, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.appointmentId);
    if (!appointment || appointment.docId.toString() !== req.docId.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    await Appointment.findByIdAndUpdate(req.params.appointmentId, { isCompleted: true });
    res.json({ success: true, message: 'Appointment marked as completed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── GET SINGLE DOCTOR (keep LAST) ─── */
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select('-password');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
