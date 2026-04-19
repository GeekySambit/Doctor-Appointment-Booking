import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useEffect } from 'react';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import TopBar from './components/TopBar';

import Home           from './pages/Home';
import About          from './pages/About';
import Doctors        from './pages/Doctors';
import Departments    from './pages/Departments';
import DoctorDetail   from './pages/DoctorDetail';
import Login          from './pages/Login';
import Register       from './pages/Register';
import MyAppointments from './pages/MyAppointments';
import MyProfile      from './pages/MyProfile';
import Contact        from './pages/Contact';
import AdminLogin     from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import DoctorLogin    from './pages/DoctorLogin';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorRegister  from './pages/DoctorRegister';

// Scroll to top on every route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [pathname]);
  return null;
};

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/admin"           element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/doctor/login"     element={<DoctorLogin />} />
        <Route path="/doctor/register"  element={<DoctorRegister />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/*" element={
          <>
            <TopBar />
            <Navbar />
            <Routes>
              <Route path="/"                element={<Home />} />
              <Route path="/about"           element={<About />} />
              <Route path="/departments"     element={<Departments />} />
              <Route path="/doctors"         element={<Doctors />} />
              <Route path="/doctors/:id"     element={<DoctorDetail />} />
              <Route path="/login"           element={<Login />} />
              <Route path="/register"        element={<Register />} />
              <Route path="/my-appointments" element={<MyAppointments />} />
              <Route path="/my-profile"      element={<MyProfile />} />
              <Route path="/contact"         element={<Contact />} />
            </Routes>
            <Footer />
          </>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
