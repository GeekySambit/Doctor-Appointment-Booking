import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser]               = useState(null);
  const [token, setToken]             = useState(localStorage.getItem('token') || '');
  const [adminToken, setAdminToken]   = useState(localStorage.getItem('adminToken') || '');
  const [doctorToken, setDoctorToken] = useState(localStorage.getItem('doctorToken') || '');
  const [doctorData, setDoctorData]   = useState(null);
  const [doctors, setDoctors]         = useState([]);

  // This will be "https://doctor-appointment-booking-backend-qrtc.onrender.com/api"
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  // On first load: if adminToken exists, wipe user/doctor sessions to prevent UI conflicts
  useEffect(() => {
    const storedAdminToken = localStorage.getItem('adminToken');
    if (storedAdminToken) {
      localStorage.removeItem('token');
      localStorage.removeItem('doctorToken');
      setToken('');
      setDoctorToken('');
      setUser(null);
      setDoctorData(null);
    }
  }, []);

  const fetchDoctors = async () => {
    try {
      // Resolves to: ...onrender.com/api/doctors
      const { data } = await axios.get(`${backendUrl}/doctors`);
      if (data.success) setDoctors(data.doctors);
    } catch (err) {
      console.error('Failed to fetch doctors:', err.message);
    }
  };

  const fetchProfile = async () => {
    if (!token) return;
    try {
      // Resolves to: ...onrender.com/api/auth/profile
      const { data } = await axios.get(`${backendUrl}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) setUser(data.user);
    } catch {
      logout();
    }
  };

  const fetchDoctorProfile = async () => {
    if (!doctorToken) return;
    try {
      // Resolves to: ...onrender.com/api/doctors/dashboard/profile
      const { data } = await axios.get(`${backendUrl}/doctors/dashboard/profile`, {
        headers: { dtoken: doctorToken },
      });
      if (data.success) setDoctorData(data.doctor);
    } catch {
      doctorLogout();
    }
  };

  const login = (t, u) => {
    setAdminToken('');
    setDoctorToken('');
    setDoctorData(null);
    localStorage.removeItem('adminToken');
    localStorage.removeItem('doctorToken');

    setToken(t);
    setUser(u);
    localStorage.setItem('token', t);
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
  };

  const adminLogin = (t) => {
    setAdminToken(t);
    localStorage.setItem('adminToken', t);

    setToken('');
    setUser(null);
    localStorage.removeItem('token');

    setDoctorToken('');
    setDoctorData(null);
    localStorage.removeItem('doctorToken');
  };

  const adminLogout = () => {
    setAdminToken('');
    localStorage.removeItem('adminToken');
  };

  const doctorLogin = (t, d) => {
    setAdminToken('');
    setToken('');
    setUser(null);
    localStorage.removeItem('adminToken');
    localStorage.removeItem('token');

    setDoctorToken(t);
    setDoctorData(d);
    localStorage.setItem('doctorToken', t);
  };

  const doctorLogout = () => {
    setDoctorToken('');
    setDoctorData(null);
    localStorage.removeItem('doctorToken');
  };

  // Run on mount and whenever backendUrl or tokens change
  useEffect(() => { 
    fetchDoctors(); 
  }, [backendUrl]); 

  useEffect(() => { 
    if (token) fetchProfile(); 
  }, [token, backendUrl]);

  useEffect(() => { 
    if (doctorToken) fetchDoctorProfile(); 
  }, [doctorToken, backendUrl]);

  return (
    <AppContext.Provider value={{
      user, token, setToken, adminToken,
      doctorToken, doctorData, setDoctorData,
      doctors, backendUrl,
      login, logout, adminLogin, adminLogout,
      doctorLogin, doctorLogout,
      fetchDoctors, setUser,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);