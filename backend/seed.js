const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

dotenv.config();

// ─── USERS ───────────────────────────────────────────────────────────────────
const users = [
  {
    name: 'Admin User',
    email: 'admin@techinfoyt.com',
    password: 'admin123',
    phone: '9800000000',
    gender: 'Male',
    role: 'admin',
  },
  {
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    password: 'password123',
    phone: '9812345678',
    gender: 'Male',
    dob: '1995-06-15',
    address: '12 Park Street, Kolkata',
  },
  {
    name: 'Priya Singh',
    email: 'priya@example.com',
    password: 'password123',
    phone: '9898989898',
    gender: 'Female',
    dob: '1998-03-22',
    address: '45 Lake Road, Kolkata',
  },
];

// ─── DOCTORS ─────────────────────────────────────────────────────────────────
const doctorsRaw = [
  {
    name: 'Dr. Arjun Mehta',
    email: 'arjun.mehta@clinic.com',
    password: 'doctor123',
    image: '/uploads/arjun-mehta-profile.webp',
    speciality: 'General physician',
    degree: 'MBBS, MD',
    experience: '8 Years',
    about: 'Dr. Arjun Mehta is a dedicated general physician with over 8 years of experience in treating common illnesses, preventive care, and chronic disease management.',
    fees: 500,
    available: true,
    address: { line1: '10 Health Avenue', line2: 'Kolkata, West Bengal' },
  },
  {
    name: 'Dr. Sneha Kapoor',
    email: 'sneha.kapoor@clinic.com',
    password: 'doctor123',
    image: '/uploads/sneha-kapoor-profile.jpg',
    speciality: 'Gynecologist',
    degree: 'MBBS, MS (OBG)',
    experience: '10 Years',
    about: 'Dr. Sneha Kapoor is an experienced gynecologist specializing in womens health, prenatal care, and reproductive medicine.',
    fees: 800,
    available: true,
    address: { line1: '22 Women Wellness Center', line2: 'Salt Lake, Kolkata' },
  },
  {
    name: 'Dr. Rohit Das',
    email: 'rohit.das@clinic.com',
    password: 'doctor123',
    image: '/uploads/rohit-das-profile.jpg',
    speciality: 'Dermatologist',
    degree: 'MBBS, MD (Dermatology)',
    experience: '6 Years',
    about: 'Dr. Rohit Das is a skilled dermatologist offering treatments for skin conditions, hair loss, acne, and cosmetic dermatology.',
    fees: 700,
    available: true,
    address: { line1: '5 Skin Care Plaza', line2: 'Park Street, Kolkata' },
  },
  {
    name: 'Dr. Ananya Roy',
    email: 'ananya.roy@clinic.com',
    password: 'doctor123',
    image: '/uploads/ananya-roy-profile.jpg',
    speciality: 'Pediatricians',
    degree: 'MBBS, DCH',
    experience: '12 Years',
    about: 'Dr. Ananya Roy is a compassionate pediatrician with 12 years of experience in child healthcare, vaccinations, and developmental assessments.',
    fees: 600,
    available: true,
    address: { line1: '8 Child Care Centre', line2: 'Ballygunge, Kolkata' },
  },
  {
    name: 'Dr. Vikram Bose',
    email: 'vikram.bose@clinic.com',
    password: 'doctor123',
    image: '/uploads/vikram-bose-profile.jpg',
    speciality: 'Neurologist',
    degree: 'MBBS, DM (Neurology)',
    experience: '15 Years',
    about: 'Dr. Vikram Bose is a leading neurologist specializing in stroke, epilepsy, migraine, and complex neurological disorders.',
    fees: 1200,
    available: true,
    address: { line1: '3 Brain & Spine Clinic', line2: 'Alipore, Kolkata' },
  },
  {
    name: 'Dr. Meena Joshi',
    email: 'meena.joshi@clinic.com',
    password: 'doctor123',
    image: '/uploads/meena-joshi-profile.webp',
    speciality: 'Gastroenterologist',
    degree: 'MBBS, DM (Gastroenterology)',
    experience: '9 Years',
    about: 'Dr. Meena Joshi specializes in digestive system disorders including IBS, liver diseases, and endoscopic procedures.',
    fees: 900,
    available: true,
    address: { line1: '17 Digestive Health Hub', line2: 'New Town, Kolkata' },
  },
  {
    name: 'Dr. Suresh Pillai',
    email: 'suresh.pillai@clinic.com',
    password: 'doctor123',
    image: '/uploads/suresh-pillai-profile.jpg',
    speciality: 'Dentist',
    degree: 'BDS, MDS',
    experience: '7 Years',
    about: 'Dr. Suresh Pillai offers comprehensive dental care including cosmetic dentistry, orthodontics, and oral surgery.',
    fees: 400,
    available: true,
    address: { line1: '6 Smile Dental Clinic', line2: 'Howrah, West Bengal' },
  },
  {
    name: 'Dr. Sudip Gorai',
    email: 'sudip.gorai@clinic.com',
    password: 'doctor123',
    image: '/uploads/sudip-gorai-profile.jpg',
    speciality: 'Neurologist',
    degree: 'MBBS, Phd',
    experience: '7 years',
    about: 'Dr. Sudip Gorai is a highly experienced neurologist specialising in complex neurological disorders, headache management, and neuro-rehabilitation.',
    fees: 1000,
    available: true,
    address: { line1: 'Genx Nursing Home', line2: 'Kolkata, West Bengal' },
  },
  {
    name: 'Dr. Susmita Das',
    email: 'susmita.das@clinic.com',
    password: 'doctor123',
    image: '/uploads/susmita-das-profile.jpg',
    speciality: 'Neurologist',
    degree: 'MBBS',
    experience: '4 years',
    about: 'Dr. Susmita Das is a dedicated neurologist with a focus on epilepsy, migraines, and neurodegenerative conditions.',
    fees: 598,
    available: true,
    address: { line1: 'Genx Nursing Home', line2: 'Kolkata, West Bengal' },
  },
  {
    name: 'Dr. Jhon Smith',
    email: 'jhon.smith@clinic.com',
    password: 'doctor123',
    image: '/uploads/jhon-smith-profile.jpg',
    speciality: 'Cardiologist',
    degree: 'MBBS',
    experience: '7 years',
    about: 'Dr. Jhon Smith is a skilled cardiologist with expertise in heart disease prevention, cardiac imaging, and interventional cardiology.',
    fees: 700,
    available: true,
    address: { line1: 'Genx Nursing Home', line2: 'Kolkata, West Bengal' },
  },
];

// ─── SEED FUNCTION ────────────────────────────────────────────────────────────
async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Doctor.deleteMany({});
    console.log('🗑️  Cleared existing users and doctors');

    // Seed Users (passwords hashed by model pre-save hook)
    const createdUsers = await User.insertMany(
      await Promise.all(
        users.map(async (u) => ({
          ...u,
          password: await bcrypt.hash(u.password, 12),
        }))
      )
    );
    console.log(`👤 Created ${createdUsers.length} users`);

    // Seed Doctors (hash passwords manually since insertMany skips hooks)
    const hashedDoctors = await Promise.all(
      doctorsRaw.map(async (d) => ({
        ...d,
        password: await bcrypt.hash(d.password, 12),
      }))
    );
    const createdDoctors = await Doctor.insertMany(hashedDoctors);
    console.log(`🩺 Created ${createdDoctors.length} doctors`);

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('─── LOGIN CREDENTIALS ───────────────────');
    console.log('👑 Admin:  admin@techinfoyt.com  / admin123');
    console.log('👤 User 1: rahul@example.com     / password123');
    console.log('👤 User 2: priya@example.com     / password123');
    console.log('─────────────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
