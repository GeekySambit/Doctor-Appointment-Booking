const express     = require('express');
const bcrypt      = require('bcryptjs');
const Doctor      = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const User        = require('../models/User');
const { protectAdmin } = require('../middleware/authMiddleware');
const upload      = require('../middleware/uploadMiddleware');

const router = express.Router();

/* ─── Helper: free a slot on doctor's schedule ─── */
async function freeSlot(docId, slotDate, slotTime) {
  const doctor = await Doctor.findById(docId);
  if (doctor && doctor.slots_booked[slotDate]) {
    doctor.slots_booked[slotDate] = doctor.slots_booked[slotDate].filter(s => s !== slotTime);
    doctor.markModified('slots_booked');
    await doctor.save();
  }
}

/* ─── ADD DOCTOR ─── */
router.post('/add-doctor', protectAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, email, password, speciality, degree, experience, about, fees, address } = req.body;
    if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees)
      return res.status(400).json({ success: false, message: 'All fields are required' });

    const existing = await Doctor.findOne({ email });
    if (existing)
      return res.status(400).json({ success: false, message: 'Doctor already exists with this email' });

    const hashedPassword = await bcrypt.hash(password, 12);
    const imageUrl = req.file ? '/uploads/' + req.file.filename : '';

    const doctor = await Doctor.create({
      name, email, password: hashedPassword, image: imageUrl,
      speciality, degree, experience, about,
      fees: Number(fees),
      address: address ? JSON.parse(address) : { line1: '', line2: '' },
      available: true,
    });

    res.status(201).json({ success: true, message: 'Doctor added successfully', doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── GET ALL DOCTORS (including unavailable) ─── */
router.get('/doctors', protectAdmin, async (req, res) => {
  try {
    const doctors = await Doctor.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── TOGGLE DOCTOR AVAILABILITY ─── */
router.put('/doctors/:id/availability', protectAdmin, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor)
      return res.status(404).json({ success: false, message: 'Doctor not found' });

    const updated = await Doctor.findByIdAndUpdate(
      req.params.id,
      { available: !doctor.available },
      { new: true }
    ).select('-password');

    res.json({ success: true, message: `Doctor is now ${updated.available ? 'available' : 'unavailable'}`, doctor: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── DELETE DOCTOR ─── */
router.delete('/doctors/:id', protectAdmin, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor)
      return res.status(404).json({ success: false, message: 'Doctor not found' });

    await Doctor.findByIdAndDelete(req.params.id);
    await Appointment.updateMany(
      { docId: req.params.id, cancelled: false, isCompleted: false },
      { cancelled: true }
    );

    res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── GET ALL APPOINTMENTS ─── */
router.get('/appointments', protectAdmin, async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ date: -1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── ADMIN CANCEL APPOINTMENT ─── */
router.put('/appointments/:id/cancel', protectAdmin, async (req, res) => {
  try {
    const apt = await Appointment.findById(req.params.id);
    if (!apt)
      return res.status(404).json({ success: false, message: 'Appointment not found' });

    await Appointment.findByIdAndUpdate(req.params.id, { cancelled: true });
    await freeSlot(apt.docId, apt.slotDate, apt.slotTime);

    res.json({ success: true, message: 'Appointment cancelled and slot freed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── GET PENDING CANCEL REQUESTS ─── */
router.get('/cancel-requests', protectAdmin, async (req, res) => {
  try {
    const requests = await Appointment.find({
      'cancelRequest.status': 'pending',
      cancelled: false,
    }).sort({ 'cancelRequest.requestedAt': -1 });
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── APPROVE CANCEL REQUEST ─── */
router.put('/cancel-requests/:id/approve', protectAdmin, async (req, res) => {
  try {
    const apt = await Appointment.findById(req.params.id);
    if (!apt)
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (apt.cancelRequest?.status !== 'pending')
      return res.status(400).json({ success: false, message: 'No pending request found' });

    await Appointment.findByIdAndUpdate(req.params.id, {
      cancelled: true,
      'cancelRequest.status':     'approved',
      'cancelRequest.resolvedAt': new Date(),
    });
    await freeSlot(apt.docId, apt.slotDate, apt.slotTime);

    res.json({ success: true, message: 'Cancel request approved. Appointment cancelled.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── REJECT CANCEL REQUEST ─── */
router.put('/cancel-requests/:id/reject', protectAdmin, async (req, res) => {
  try {
    const apt = await Appointment.findById(req.params.id);
    if (!apt)
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (apt.cancelRequest?.status !== 'pending')
      return res.status(400).json({ success: false, message: 'No pending request found' });

    await Appointment.findByIdAndUpdate(req.params.id, {
      'cancelRequest.status':     'rejected',
      'cancelRequest.resolvedAt': new Date(),
    });

    res.json({ success: true, message: 'Cancel request rejected. Appointment remains active.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── DASHBOARD STATS ─── */
router.get('/dashboard', protectAdmin, async (req, res) => {
  try {
    const totalDoctors      = await Doctor.countDocuments();
    const totalUsers        = await User.countDocuments();
    const totalAppointments = await Appointment.countDocuments();
    const pendingCancelRequests = await Appointment.countDocuments({
      'cancelRequest.status': 'pending', cancelled: false,
    });

    const latestAppointments = await Appointment.find()
      .sort({ date: -1 }).limit(8).lean();

    res.json({
      success: true,
      stats: { totalDoctors, totalUsers, totalAppointments, pendingCancelRequests },
      latestAppointments,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── ADMIN PROFILE ─── */
router.get('/profile', protectAdmin, async (req, res) => {
  try {
    const totalDoctors      = await Doctor.countDocuments();
    const totalUsers        = await User.countDocuments();
    const totalAppointments = await Appointment.countDocuments();
    res.json({
      success: true,
      admin: {
        email: req.admin.email,
        role: 'Admin',
        name: 'Administrator',
      },
      stats: { totalDoctors, totalUsers, totalAppointments },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── GET ALL USERS ─── */
router.get('/users', protectAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ─── DELETE USER ─── */
router.delete('/users/:id', protectAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user)
      return res.status(404).json({ success: false, message: 'User not found' });

    await User.findByIdAndDelete(req.params.id);
    await Appointment.updateMany(
      { userId: req.params.id, cancelled: false, isCompleted: false },
      { cancelled: true }
    );

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
