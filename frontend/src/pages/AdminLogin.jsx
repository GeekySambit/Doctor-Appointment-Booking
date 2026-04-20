import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { adminLogin, adminToken, backendUrl } = useApp();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  useEffect(() => {
    if (adminToken) navigate('/admin/dashboard');
  }, [adminToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${backendUrl}/auth/admin-login`, form);
      if (data.success) {
        adminLogin(data.token);
        toast.success('Welcome back, Admin!');
        navigate('/admin/dashboard');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const inp = {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color .2s',
    background: '#fff',
    color: '#0f172a',
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #2d5a3d 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px',
      fontFamily: '"DM Sans", sans-serif',
    }}>
      <style>{`@media(max-width:600px){.auth-card{padding:28px 20px !important;margin:0 16px;}}`}</style>
<ToastContainer position="top-right" autoClose={3000} />

      <div style={{
        background: '#fff',
        borderRadius: '20px',
        padding: '48px',
        width: '100%',
        maxWidth: '440px',
        boxShadow: '0 8px 40px rgba(15,23,42,0.12)',
        border: '1px solid #e2e8f0',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🛡️</div>
          <h2 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '28px',
            color: '#0f172a',
            margin: '0 0 8px',
          }}>
            Admin Portal
          </h2>
          <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>
            Sign in to manage your hospital
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block', fontSize: '13px', fontWeight: '600',
              color: '#334155', marginBottom: '8px',
            }}>
              Admin Email
            </label>
            <input
              type="email"
              placeholder="enter admin email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
              style={inp}
              onFocus={e => e.target.style.borderColor = '#4a7c59'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          <div style={{ marginBottom: '28px' }}>
            <label style={{
              display: 'block', fontSize: '13px', fontWeight: '600',
              color: '#334155', marginBottom: '8px',
            }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                placeholder="enter admin password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
                style={{ ...inp, paddingRight: '44px' }}
                onFocus={e => e.target.style.borderColor = '#4a7c59'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
              <button
                type="button"
                onClick={() => setShowPw(p => !p)}
                style={{
                  position: 'absolute', right: '14px', top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: '#94a3b8',
                  fontSize: '16px', padding: 0,
                }}
              >
                {showPw ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #4a7c59, #2d5a3d)',
              color: '#fff',
              fontSize: '15px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              letterSpacing: '0.5px',
            }}
          >
            {loading ? '⏳ Signing in...' : 'LOGIN'}
          </button>
        </form>

        {/* Back to site */}
        <p style={{ textAlign: 'center', marginTop: '24px', color: '#64748b', fontSize: '14px' }}>
          Not an admin?{' '}
          <a
            href="/"
            style={{ color: '#4a7c59', fontWeight: '600', textDecoration: 'none' }}
          >
            Go to website →
          </a>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
