import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

const DoctorLogin = () => {
  const navigate = useNavigate();
  // Ensure backendUrl is pulled from context
  const { doctorLogin, backendUrl } = useApp();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation to prevent empty requests
    if (!form.email || !form.password) {
      toast.warn("Please enter both email and password");
      return;
    }

    setLoading(true);
    try {
      // Correctly targets https://...onrender.com/api/doctors/login
      const { data } = await axios.post(`${backendUrl}/doctors/login`, form);
      
      if (data.success) {
        doctorLogin(data.token, data.doctor);
        toast.success(`Welcome back, Dr. ${data.doctor.name}! 👨‍⚕️`);
        navigate('/doctor/dashboard');
      } else {
        toast.error(data.message || 'Login failed');
      }
    } catch (err) {
      // Captures specific backend error messages (e.g., "Invalid credentials")
      toast.error(err.response?.data?.message || 'Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inp = {
    width: '100%',
    padding: '13px 16px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color .2s',
    background: '#fff',
    color: '#0f172a',
  };

  // ... (Rest of your component JSX)

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #2d5a3d 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
      fontFamily: '"DM Sans", sans-serif',
    }}>
      <style>{`@media(max-width:600px){.auth-card{padding:28px 20px !important;margin:0 16px;}}`}</style>
<div style={{
        background: '#fff',
        borderRadius: '24px',
        padding: '52px',
        width: '100%',
        maxWidth: '440px',
        boxShadow: '0 20px 60px rgba(0,0,0,.3)',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{
            width: '72px', height: '72px',
            background: 'linear-gradient(135deg, #4a7c59, #2d5a3d)',
            borderRadius: '20px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '32px', margin: '0 auto 16px',
          }}>👨‍⚕️</div>
          <h2 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '26px',
            fontWeight: '700',
            color: '#0f172a',
            margin: '0 0 6px',
          }}>
            Doctor Portal
          </h2>
          <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>
            Sign in to access your dashboard
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{
              display: 'block', fontSize: '13px', fontWeight: '600',
              color: '#334155', marginBottom: '8px',
            }}>
              Doctor Email
            </label>
            <input
              type="email"
              placeholder="your@clinic.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
              style={inp}
              onFocus={e => e.target.style.borderColor = '#4a7c59'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>

          <div>
            <label style={{
              display: 'block', fontSize: '13px', fontWeight: '600',
              color: '#334155', marginBottom: '8px',
            }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
                style={{ ...inp, paddingRight: '44px' }}
                onFocus={e => e.target.style.borderColor = '#4a7c59'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
              <button type="button" onClick={() => setShowPw(p => !p)}
                style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:'18px', color:'#94a3b8', padding:'2px', lineHeight:1 }}
                title={showPw ? 'Hide password' : 'Show password'}
              >{showPw ? '🙈' : '👁️'}</button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '14px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #4a7c59, #2d5a3d)',
              color: '#fff',
              fontSize: '15px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '8px',
              opacity: loading ? 0.7 : 1,
              letterSpacing: '0.5px',
            }}
          >
            {loading ? '⏳ Signing in...' : '🔐 Sign In as Doctor'}
          </button>
        </form>

        {/* Sample credentials — NO passwords shown */}
        <div style={{
          marginTop: '24px',
          padding: '16px',
          borderRadius: '12px',
          background: '#f0f9ff',
          border: '1px solid #bae6fd',
        }}>
          <p style={{ fontSize: '12px', color: '#4a7c59', fontWeight: '600', margin: '0 0 6px' }}>
            🧪 Sample Doctor Credentials:
          </p>
          <p style={{ fontSize: '12px', color: '#4a7c59', margin: '2px 0' }}>arjun.mehta@clinic.com</p>
          <p style={{ fontSize: '12px', color: '#4a7c59', margin: '2px 0' }}>sneha.kapoor@clinic.com</p>
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#94a3b8' }}>
          Are you a patient?{' '}
          <a href="/login" style={{ color: '#4a7c59', fontWeight: '600', textDecoration: 'none' }}>
            Login here
          </a>
        </p>
        <p style={{ textAlign: 'center', marginTop: '10px', fontSize: '13px', color: '#94a3b8' }}>
          New doctor?{' '}
          <a href="/doctor/register" style={{ color: '#4a7c59', fontWeight: '600', textDecoration: 'none' }}>
            Register here
          </a>
        </p>
      </div>
    </div>
  );
};

export default DoctorLogin;
