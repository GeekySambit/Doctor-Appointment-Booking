import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

const Register = () => {
  const navigate = useNavigate();
  const { login, backendUrl } = useApp();
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', gender:'Male', dob:'', address:'' });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef();

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required.';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';

    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!emailRx.test(form.email)) e.email = 'Enter a valid email address.';

    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters.';

    if (form.phone && !/^\+?[0-9\s\-()]{7,15}$/.test(form.phone)) e.phone = 'Enter a valid phone number.';

    if (form.dob) {
      const dobDate = new Date(form.dob);
      const today = new Date();
      if (dobDate >= today) e.dob = 'Date of birth must be in the past.';
    }
    return e;
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select a valid image file'); return; }
    if (file.size > 5*1024*1024) { toast.error('Image must be under 5MB'); return; }
    setProfileImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('email', form.email);
      fd.append('password', form.password);
      fd.append('phone', form.phone);
      fd.append('gender', form.gender);
      fd.append('dob', form.dob);
      fd.append('address', form.address);
      if (profileImage) fd.append('image', profileImage);

      const { data } = await axios.post(`${backendUrl}/auth/register`, fd, { 
        headers: { 'Content-Type': 'multipart/form-data' } 
      });

      if (data.success) {
        login(data.token, data.user);
        toast.success('Account created successfully!');
        navigate('/');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inp = (k) => ({
    width:'100%', padding:'12px 0', border:'none',
    borderBottom:`2px solid ${errors[k] ? '#ef4444' : '#e2e8f0'}`,
    fontSize:'14px', outline:'none', transition:'border-color .2s',
    background:'transparent', boxSizing:'border-box',
  });
  const lbl = { fontSize:'12px', color:'#64748b', fontWeight:'600', letterSpacing:'.5px', marginBottom:'4px', display:'block' };
  const errStyle = { fontSize:'11.5px', color:'#ef4444', marginTop:'4px', display:'flex', alignItems:'center', gap:'4px' };

  const handleChange = (k, v) => {
    setForm({ ...form, [k]: v });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
  };

  return (
    <div className="page-enter" style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#e8f5e9 0%,#f8fafc 100%)', padding:'clamp(20px,4vw,40px) 16px' }}>
      <style>{`@media(max-width:600px){.rg-grid{grid-template-columns:1fr !important}.rg-card{padding:28px 20px !important}}`}</style>
      <div className="rg-card" style={{ background:'#fff', borderRadius:'20px', padding:'clamp(24px,4vw,48px)', width:'100%', maxWidth:'520px', boxShadow:'0 8px 40px rgba(15,23,42,0.12)', border:'1px solid #e2e8f0' }}>
        <div style={{ textAlign:'center', marginBottom:'32px' }}>
          <div style={{ width:'60px', height:'60px', borderRadius:'16px', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px' }}>
            <i className="fas fa-user-plus" style={{ color:'#fff', fontSize:'24px' }}></i>
          </div>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'26px', color:'#4a7c59', marginBottom:'6px' }}>Create an Account</h2>
          <p style={{ color:'#64748b', fontSize:'14px' }}>Fill in your details to register</p>
        </div>

        {/* Profile photo */}
        <div style={{ textAlign:'center', marginBottom:'28px' }}>
          <div onClick={() => fileInputRef.current.click()} style={{ width:'90px', height:'90px', borderRadius:'50%', margin:'0 auto 10px', background:imagePreview?'none':'linear-gradient(135deg,#e8f5e9,#c8e6c9)', border:'3px dashed #4a7c59', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
            {imagePreview
              ? <img src={imagePreview} alt="Preview" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
              : <i className="fas fa-user" style={{ fontSize:'28px', color:'#4a7c59' }}></i>}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleImageChange}/>
          <p style={{ fontSize:'12px', color:'#94a3b8' }}>
            {imagePreview
              ? <><i className="fas fa-circle-check" style={{color:'#16a34a', marginRight:'4px'}}></i>Photo selected — click to change</>
              : 'Click to upload profile photo (optional)'}
          </p>
          {imagePreview && <button type="button" onClick={() => { setProfileImage(null); setImagePreview(null); fileInputRef.current.value=''; }} style={{ fontSize:'12px', color:'#ef4444', background:'none', border:'none', cursor:'pointer', marginTop:'4px' }}>
            <i className="fas fa-times" style={{marginRight:'4px'}}></i>Remove photo
          </button>}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Name */}
          <div style={{ marginBottom:'18px' }}>
            <label style={lbl}>Full Name *</label>
            <input type="text" placeholder="Enter your full name" value={form.name}
              onChange={e => handleChange('name', e.target.value)}
              style={inp('name')}
              onFocus={e => !errors.name && (e.target.style.borderBottomColor='#4a7c59')}
              onBlur={e => !errors.name && (e.target.style.borderBottomColor='#e2e8f0')} />
            {errors.name && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.name}</div>}
          </div>

          {/* Email */}
          <div style={{ marginBottom:'18px' }}>
            <label style={lbl}>Email Address *</label>
            <input type="email" placeholder="Enter your email" value={form.email}
              onChange={e => handleChange('email', e.target.value)}
              style={inp('email')}
              onFocus={e => !errors.email && (e.target.style.borderBottomColor='#4a7c59')}
              onBlur={e => !errors.email && (e.target.style.borderBottomColor='#e2e8f0')} />
            {errors.email && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.email}</div>}
          </div>

          {/* Phone */}
          <div style={{ marginBottom:'18px' }}>
            <label style={lbl}>Phone Number</label>
            <input type="tel" placeholder="Enter your phone number" value={form.phone}
              onChange={e => handleChange('phone', e.target.value)}
              style={inp('phone')}
              onFocus={e => !errors.phone && (e.target.style.borderBottomColor='#4a7c59')}
              onBlur={e => !errors.phone && (e.target.style.borderBottomColor='#e2e8f0')} />
            {errors.phone && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.phone}</div>}
          </div>

          {/* Password */}
          <div style={{ marginBottom:'18px' }}>
            <label style={lbl}>Password *</label>
            <div style={{ position:'relative' }}>
              <input type={showPw?'text':'password'} placeholder="Create a password (min. 6 chars)" value={form.password}
                onChange={e => handleChange('password', e.target.value)}
                style={{ ...inp('password'), paddingRight:'36px' }}
                onFocus={e => !errors.password && (e.target.style.borderBottomColor='#4a7c59')}
                onBlur={e => !errors.password && (e.target.style.borderBottomColor='#e2e8f0')} />
              <button type="button" onClick={() => setShowPw(p => !p)}
                style={{ position:'absolute', right:'2px', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:'2px' }}>
                <i className={`fas ${showPw ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {errors.password && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.password}</div>}
          </div>

          <div className="rg-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'18px' }}>
            <div>
              <label style={lbl}>Gender</label>
              <select value={form.gender} onChange={e => handleChange('gender', e.target.value)}
                style={{ ...inp('gender'), cursor:'pointer' }}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Date of Birth</label>
              <input type="date" value={form.dob}
                onChange={e => handleChange('dob', e.target.value)}
                style={inp('dob')}
                onFocus={e => !errors.dob && (e.target.style.borderBottomColor='#4a7c59')}
                onBlur={e => !errors.dob && (e.target.style.borderBottomColor='#e2e8f0')} />
              {errors.dob && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.dob}</div>}
            </div>
          </div>

          <div style={{ marginBottom:'28px' }}>
            <label style={lbl}>Address</label>
            <textarea placeholder="Enter your address" value={form.address}
              onChange={e => handleChange('address', e.target.value)}
              rows={2} style={{ ...inp('address'), resize:'none', paddingTop:'8px' }}
              onFocus={e => (e.target.style.borderBottomColor='#4a7c59')}
              onBlur={e => (e.target.style.borderBottomColor='#e2e8f0')} />
          </div>

          <button type="submit" disabled={loading} style={{ width:'100%', padding:'14px', borderRadius:'10px', border:'none', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', color:'#fff', fontSize:'15px', fontWeight:'700', cursor:loading?'not-allowed':'pointer', opacity:loading?0.7:1, letterSpacing:'.5px', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
            {loading
              ? <><i className="fas fa-spinner fa-spin"></i> Creating account...</>
              : <><i className="fas fa-user-plus"></i> REGISTER</>}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:'24px', color:'#64748b', fontSize:'14px' }}>
          Already a user? <Link to="/login" style={{ color:'#4a7c59', fontWeight:'600' }}>Login here!</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
