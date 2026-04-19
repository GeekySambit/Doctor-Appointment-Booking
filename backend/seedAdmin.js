/**
 * seedAdmin.js — Run this ONCE to create the admin account in MongoDB Atlas.
 * After running, ALL machines sharing the same Atlas DB can log in.
 *
 * Usage:
 *   cd backend
 *   node seedAdmin.js
 */

const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const path     = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas:', mongoose.connection.host);

    const existing = await User.findOne({ role: 'admin' });
    if (existing) {
      console.log('ℹ️  Admin already exists in DB:', existing.email);
      console.log('   No changes made. Delete the admin document manually to reset.');
      process.exit(0);
    }

    const admin = await User.create({
      name:     'Administrator',
      email:    process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role:     'admin',
      phone:    '',
      gender:   'Other',
    });

    console.log('🎉 Admin user created successfully!');
    console.log('   Email   :', admin.email);
    console.log('   Password: (as set in your .env ADMIN_PASSWORD)');
    console.log('   Role    :', admin.role);
    console.log('\n✅ Your friend can now log in using the same Atlas DB — no .env needed for login.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding admin:', err.message);
    process.exit(1);
  }
}

seedAdmin();
