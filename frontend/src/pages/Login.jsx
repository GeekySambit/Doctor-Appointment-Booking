import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

const Login = () => {
  const navigate = useNavigate();
  const { login, backendUrl } = useApp();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!emailRx.test(form.email)) e.email = 'Enter a valid email address.';
    if (!form.password) e.password = 'Password is required.';
    return e;
  };

  const handleChange = (k, v) => {
    setForm({ ...form, [k]: v });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setErrors({});
    setLoading(true);
    try {
      const { data } = await axios.post(`${backendUrl}/auth/login`, form);
      if (data.success) {
        login(data.token, data.user);
        toast.success(`Welcome back, ${data.user.name}!`);
        navigate('/');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      const resData = err.response?.data;
      if (resData?.isAdmin) {
        toast.info('Admin account detected — redirecting to Admin Portal...', { autoClose: 2500 });
        setTimeout(() => navigate('/admin'), 2000);
      } else if (resData?.isDoctor) {
        toast.info('Doctor account detected — redirecting to Doctor Login...', { autoClose: 2500 });
        setTimeout(() => navigate('/doctor/login'), 2000);
      } else {
        toast.error(resData?.message || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const inp = (k) => ({
    width:'100%', padding:'12px 16px', borderRadius:'10px',
    border:`1.5px solid ${errors[k] ? '#ef4444' : '#e2e8f0'}`,
    fontSize:'14px', outline:'none', boxSizing:'border-box', transition:'border-color .2s',
  });
  const errStyle = { fontSize:'11.5px', color:'#ef4444', marginTop:'4px', display:'flex', alignItems:'center', gap:'4px' };

  return (
    <div style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg, #f0fdfa 0%, #f8fafc 100%)', padding:'40px 20px' }}>
      <style>{`@media(max-width:600px){.auth-card{padding:28px 20px !important;margin:0 16px;}}`}</style>
      <div style={{ background:'#fff', borderRadius:'20px', padding:'48px', width:'100%', maxWidth:'440px', boxShadow:'0 8px 40px rgba(15,23,42,0.12)', border:'1px solid #e2e8f0' }}>
        <div style={{ textAlign:'center', marginBottom:'36px' }}>
          <div style={{ width:'60px', height:'60px', borderRadius:'16px', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px' }}>
            <i className="fas fa-lock" style={{ color:'#fff', fontSize:'22px' }}></i>
          </div>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'28px', color:'#0f172a', marginBottom:'8px' }}>Welcome Back</h2>
          <p style={{ color:'#64748b', fontSize:'14px' }}>Login to your patient account to continue</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom:'20px' }}>
            <label style={{ display:'block', fontSize:'13px', fontWeight:'600', color:'#334155', marginBottom:'8px' }}>Email Address *</label>
            <input
              type="email"
              placeholder="Enter your email address"
              value={form.email}
              onChange={e => handleChange('email', e.target.value)}
              style={inp('email')}
              onFocus={e => !errors.email && (e.target.style.borderColor='#4a7c59')}
              onBlur={e => !errors.email && (e.target.style.borderColor='#e2e8f0')}
            />
            {errors.email && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.email}</div>}
          </div>

          <div style={{ marginBottom:'28px' }}>
            <label style={{ display:'block', fontSize:'13px', fontWeight:'600', color:'#334155', marginBottom:'8px' }}>Password *</label>
            <div style={{ position:'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                placeholder="Enter your password"
                value={form.password}
                onChange={e => handleChange('password', e.target.value)}
                style={{ ...inp('password'), paddingRight:'44px' }}
                onFocus={e => !errors.password && (e.target.style.borderColor='#4a7c59')}
                onBlur={e => !errors.password && (e.target.style.borderColor='#e2e8f0')}
              />
              <button type="button" onClick={() => setShowPw(p => !p)}
                style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:'2px' }}>
                <i className={`fas ${showPw ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {errors.password && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.password}</div>}
          </div>

          <button type="submit" disabled={loading}
            style={{ width:'100%', padding:'14px', borderRadius:'10px', border:'none', background:'linear-gradient(135deg, #4a7c59, #2d5a3d)', color:'#fff', fontSize:'15px', fontWeight:'600', cursor:loading?'not-allowed':'pointer', opacity:loading?0.7:1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
            {loading
              ? <><i className="fas fa-spinner fa-spin"></i> Logging in...</>
              : <><i className="fas fa-right-to-bracket"></i> LOGIN</>}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:'24px', color:'#64748b', fontSize:'14px' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color:'#4a7c59', fontWeight:'600' }}>Register here!</Link>
        </p>
        <p style={{ textAlign:'center', marginTop:'12px', color:'#64748b', fontSize:'14px' }}>
          Are you a doctor?{' '}
          <Link to="/doctor/login" style={{ color:'#0369a1', fontWeight:'600' }}>Doctor Login <i className="fas fa-arrow-right"></i></Link>
        </p>
        <p style={{ textAlign:'center', marginTop:'12px', color:'#64748b', fontSize:'14px' }}>
          Are you an admin?{' '}
          <Link to="/admin" style={{ color:'#4a7c59', fontWeight:'700' }}>Admin Login <i className="fas fa-arrow-right"></i></Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
