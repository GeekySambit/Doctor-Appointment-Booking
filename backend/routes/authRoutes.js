const express = require('express');
const jwt     = require('jsonwebtoken');
const bcrypt  = require('bcryptjs');
const User    = require('../models/User');
const Doctor  = require('../models/Doctor');
const { protect } = require('../middleware/authMiddleware');
const upload  = require('../middleware/uploadMiddleware');

const router = express.Router();

const generateToken = (id, role) => {
  return jwt.sign({ id, role: role || 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/register — supports optional profile photo
router.post('/register', upload.single('image'), async (req, res) => {
  try {
    const { name, email, password, phone, gender, dob, address } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });

    if (email === process.env.ADMIN_EMAIL)
      return res.status(400).json({ success: false, message: 'This email is reserved. Please use a different email.' });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const imageUrl = req.file ? '/uploads/' + req.file.filename : '';

    const user = await User.create({
      name,
      email,
      password,
      phone:   phone   || '',
      gender:  gender  || 'Male',
      dob:     dob     || '',
      address: address || '',
      image:   imageUrl,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, image: user.image },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });

    if (email === process.env.ADMIN_EMAIL) {
      return res.status(401).json({
        success: false,
        isAdmin: true,
        message: 'This is an admin account. Please use the Admin Login page at /admin',
      });
    }

    const doctor = await Doctor.findOne({ email });
    if (doctor) {
      const isMatch = await bcrypt.compare(password, doctor.password);
      if (isMatch) {
        return res.status(401).json({
          success: false,
          isDoctor: true,
          message: 'This is a doctor account. Please use the Doctor Login page.',
        });
      }
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, image: user.image },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/admin-login
// Credentials are stored in MongoDB so ALL machines sharing the same Atlas DB can log in.
router.post('/admin-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });

    // Look up admin user in the database
    const admin = await User.findOne({ email, role: 'admin' });

    // Fallback to .env if admin not seeded yet
    if (!admin) {
      if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
        const token = jwt.sign({ email, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });
        return res.json({ success: true, token, role: 'admin',
          warning: 'Admin not seeded in DB yet. Run: node seedAdmin.js' });
      }
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });

    const token = jwt.sign({ email: admin.email, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, role: 'admin' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, address, gender, dob } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, address, gender, dob },
      { new: true }
    ).select('-password');
    res.json({ success: true, message: 'Profile updated', user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/auth/profile/photo — upload/update profile photo
router.put('/profile/photo', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, message: 'No image file provided' });

    const imageUrl = '/uploads/' + req.file.filename;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { image: imageUrl },
      { new: true }
    ).select('-password');

    res.json({ success: true, message: 'Profile photo updated', user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
