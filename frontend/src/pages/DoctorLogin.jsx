import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

const DoctorLogin = () => {
  const navigate = useNavigate();
  const { doctorLogin, backendUrl } = useApp();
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
      const { data } = await axios.post(`${backendUrl}/doctors/login`, form);
      if (data.success) {
        doctorLogin(data.token, data.doctor);
        toast.success(`Welcome back, Dr. ${data.doctor.name}!`);
        navigate('/doctor/dashboard');
      } else {
        toast.error(data.message || 'Login failed');
      }
    } catch (err) {
      const msg = err.response?.data?.message || '';
      if (msg.toLowerCase().includes('not approved') || msg.toLowerCase().includes('pending')) {
        toast.warn('Your account is pending admin approval. Please wait for approval before logging in.', { autoClose: 5000 });
      } else {
        toast.error(msg || 'Connection error. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inp = (k) => ({
    width:'100%', padding:'13px 16px', borderRadius:'10px',
    border:`1.5px solid ${errors[k]?'#ef4444':'#e2e8f0'}`,
    fontSize:'14px', outline:'none', boxSizing:'border-box',
    transition:'border-color .2s', background:'#fff', color:'#0f172a',
  });
  const errStyle = { fontSize:'11.5px', color:'#ef4444', marginTop:'4px', display:'flex', alignItems:'center', gap:'4px' };

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg, #0f172a 0%, #2d5a3d 100%)', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px', fontFamily:'"DM Sans", sans-serif' }}>
      <style>{`@media(max-width:600px){.auth-card{padding:28px 20px !important;margin:0 16px;}}`}</style>
      <div style={{ background:'#fff', borderRadius:'24px', padding:'52px', width:'100%', maxWidth:'440px', boxShadow:'0 20px 60px rgba(0,0,0,.3)' }}>
        <div style={{ textAlign:'center', marginBottom:'36px' }}>
          <div style={{ width:'72px', height:'72px', background:'linear-gradient(135deg, #4a7c59, #2d5a3d)', borderRadius:'20px', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
            <i className="fas fa-user-doctor" style={{ color:'#fff', fontSize:'30px' }}></i>
          </div>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'26px', fontWeight:'700', color:'#0f172a', margin:'0 0 6px' }}>Doctor Portal</h2>
          <p style={{ color:'#64748b', fontSize:'14px', margin:0 }}>Sign in to access your dashboard</p>
        </div>

        {/* Pending notice */}
        <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:'10px', padding:'12px 14px', marginBottom:'20px', display:'flex', gap:'10px', alignItems:'flex-start' }}>
          <i className="fas fa-triangle-exclamation" style={{ color:'#d97706', marginTop:'2px', flexShrink:0 }}></i>
          <p style={{ fontSize:'12px', color:'#92400e', margin:0, lineHeight:1.5 }}>
            New registrations require <strong>admin approval</strong> before you can log in. If you registered recently, please wait for approval.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
          <div>
            <label style={{ display:'block', fontSize:'13px', fontWeight:'600', color:'#334155', marginBottom:'8px' }}>Doctor Email *</label>
            <input type="email" placeholder="your@clinic.com" value={form.email}
              onChange={e=>handleChange('email',e.target.value)} style={inp('email')}
              onFocus={e=>!errors.email&&(e.target.style.borderColor='#4a7c59')}
              onBlur={e=>!errors.email&&(e.target.style.borderColor='#e2e8f0')}/>
            {errors.email && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.email}</div>}
          </div>

          <div>
            <label style={{ display:'block', fontSize:'13px', fontWeight:'600', color:'#334155', marginBottom:'8px' }}>Password *</label>
            <div style={{ position:'relative' }}>
              <input type={showPw?'text':'password'} placeholder="••••••••" value={form.password}
                onChange={e=>handleChange('password',e.target.value)}
                style={{ ...inp('password'), paddingRight:'44px' }}
                onFocus={e=>!errors.password&&(e.target.style.borderColor='#4a7c59')}
                onBlur={e=>!errors.password&&(e.target.style.borderColor='#e2e8f0')}/>
              <button type="button" onClick={() => setShowPw(p => !p)}
                style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:'2px' }}>
                <i className={`fas ${showPw?'fa-eye-slash':'fa-eye'}`}></i>
              </button>
            </div>
            {errors.password && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.password}</div>}
          </div>

          <button type="submit" disabled={loading}
            style={{ padding:'14px', borderRadius:'10px', border:'none', background:'linear-gradient(135deg, #4a7c59, #2d5a3d)', color:'#fff', fontSize:'15px', fontWeight:'600', cursor:loading?'not-allowed':'pointer', marginTop:'8px', opacity:loading?0.7:1, letterSpacing:'0.5px', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
            {loading
              ? <><i className="fas fa-spinner fa-spin"></i> Signing in...</>
              : <><i className="fas fa-right-to-bracket"></i> Sign In as Doctor</>}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:'20px', fontSize:'13px', color:'#94a3b8' }}>
          Are you a patient?{' '}
          <a href="/login" style={{ color:'#4a7c59', fontWeight:'600', textDecoration:'none' }}>Login here</a>
        </p>
        <p style={{ textAlign:'center', marginTop:'10px', fontSize:'13px', color:'#94a3b8' }}>
          New doctor?{' '}
          <a href="/doctor/register" style={{ color:'#4a7c59', fontWeight:'600', textDecoration:'none' }}>Register here</a>
        </p>
      </div>
    </div>
  );
};

export default DoctorLogin;
