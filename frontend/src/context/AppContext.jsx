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

  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  // On first load: if adminToken exists in localStorage, wipe any user/doctor sessions
  // This prevents the conflict where admin login page shows user nav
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
      const { data } = await axios.get(`${backendUrl}/doctors`);
      if (data.success) setDoctors(data.doctors);
    } catch (err) {
      console.error('Failed to fetch doctors:', err.message);
    }
  };

  const fetchProfile = async () => {
    if (!token) return;
    try {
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
      const { data } = await axios.get(`${backendUrl}/doctors/dashboard/profile`, {
        headers: { dtoken: doctorToken },
      });
      if (data.success) setDoctorData(data.doctor);
    } catch {
      doctorLogout();
    }
  };

  const login = (t, u) => {
    // Clear any admin/doctor session when user logs in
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

  // When admin logs in: wipe ALL other sessions to prevent conflicts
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
    // Clear user/admin session when doctor logs in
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

  useEffect(() => { fetchDoctors(); }, []);
  useEffect(() => { if (token) fetchProfile(); }, [token]);
  useEffect(() => { if (doctorToken) fetchDoctorProfile(); }, [doctorToken]);

  return (
    <AppContext.Provider value={{
      user, token, adminToken,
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
