const express     = require('express');
const Appointment = require('../models/Appointment');
const Doctor      = require('../models/Doctor');
const User        = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/* ──────────────────────────────────────────────
   Helper: parse "DD_MM_YYYY" + "HH:MM AM/PM"
   → JS Date for comparison
────────────────────────────────────────────── */
function appointmentDateTime(slotDate, slotTime) {
  // slotDate like "29_03_2026", slotTime like "02:00 PM"
  const [day, month, year] = slotDate.split('_').map(Number);
  const [timePart, meridiem] = slotTime.split(' ');
  let [hours, minutes] = timePart.split(':').map(Number);
  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return new Date(year, month - 1, day, hours, minutes);
}

/* ──────────────────────────────────────────
   POST /api/appointments/book
────────────────────────────────────────── */
router.post('/book', protect, async (req, res) => {
  try {
    const { docId, slotDate, slotTime } = req.body;

    const doctor = await Doctor.findById(docId);
    if (!doctor)
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    if (!doctor.available)
      return res.status(400).json({ success: false, message: 'Doctor not available' });

    let slots_booked = doctor.slots_booked;
    if (slots_booked[slotDate]) {
      if (slots_booked[slotDate].includes(slotTime))
        return res.status(400).json({ success: false, message: 'Slot already booked' });
      slots_booked[slotDate].push(slotTime);
    } else {
      slots_booked[slotDate] = [slotTime];
    }

    const user    = await User.findById(req.user.id).select('-password');
    const docData = Object.assign({}, doctor.toObject());
    delete docData.slots_booked;
    delete docData.password;

    const appointment = await Appointment.create({
      userId:   req.user.id,
      docId,
      slotDate,
      slotTime,
      userData: user,
      docData,
      amount:   doctor.fees,
      date:     Date.now(),
    });

    await Doctor.findByIdAndUpdate(docId, { slots_booked });

    res.status(201).json({ success: true, message: 'Appointment booked successfully!', appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ──────────────────────────────────────────
   GET /api/appointments/my
────────────────────────────────────────── */
router.get('/my', protect, async (req, res) => {
  try {
    const appointments = await Appointment.find({ userId: req.user.id }).sort({ date: -1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ──────────────────────────────────────────────────────────────────
   PUT /api/appointments/cancel/:id
   Logic:
   • If appointment is ≥ 24 hrs away → cancel directly
   • If < 24 hrs away → create a cancel request (pending admin)
────────────────────────────────────────────────────────────────── */
router.put('/cancel/:id', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment)
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.userId !== req.user.id)
      return res.status(403).json({ success: false, message: 'Not authorized' });
    if (appointment.cancelled)
      return res.status(400).json({ success: false, message: 'Already cancelled' });
    if (appointment.cancelRequest?.status === 'pending')
      return res.status(400).json({ success: false, message: 'Cancel request already pending' });

    const aptTime  = appointmentDateTime(appointment.slotDate, appointment.slotTime);
    const now      = new Date();
    const hoursLeft = (aptTime - now) / (1000 * 60 * 60);

    if (hoursLeft >= 24) {
      // Direct cancel
      await Appointment.findByIdAndUpdate(req.params.id, { cancelled: true });

      // Free the slot
      const doctor = await Doctor.findById(appointment.docId);
      if (doctor && doctor.slots_booked[appointment.slotDate]) {
        doctor.slots_booked[appointment.slotDate] = doctor.slots_booked[appointment.slotDate]
          .filter(s => s !== appointment.slotTime);
        doctor.markModified('slots_booked');
        await doctor.save();
      }

      return res.json({ success: true, message: 'Appointment cancelled successfully', type: 'direct' });
    } else {
      // Less than 24 hrs — create cancel request
      const { reason } = req.body;
      await Appointment.findByIdAndUpdate(req.params.id, {
        cancelRequest: {
          status:      'pending',
          reason:      reason || '',
          requestedAt: new Date(),
        },
      });
      return res.json({
        success: true,
        message: 'Cancel request submitted. Admin will review it.',
        type: 'request',
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
