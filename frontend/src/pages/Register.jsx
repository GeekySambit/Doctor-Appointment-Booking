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
  const fileInputRef = useRef();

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
    setLoading(true);
    try {
      const fd = new FormData();
      
      // Explicitly append fields to ensure all form data is captured for the backend
      fd.append('name', form.name);
      fd.append('email', form.email);
      fd.append('password', form.password);
      fd.append('phone', form.phone);
      fd.append('gender', form.gender);
      fd.append('dob', form.dob);
      fd.append('address', form.address);
      
      if (profileImage) {
        fd.append('image', profileImage);
      }

      const { data } = await axios.post(`${backendUrl}/auth/register`, fd, { 
        headers: { 'Content-Type': 'multipart/form-data' } 
      });

      if (data.success) {
        login(data.token, data.user);
        toast.success('Account created! 🎉');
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

  const inp = { width:'100%', padding:'12px 0', border:'none', borderBottom:'2px solid #e2e8f0', fontSize:'14px', outline:'none', transition:'border-color .2s', background:'transparent', boxSizing:'border-box' };
  const lbl = { fontSize:'12px', color:'#64748b', fontWeight:'600', letterSpacing:'.5px', marginBottom:'4px', display:'block' };
  const foc = e => e.target.style.borderBottomColor='#4a7c59';
  const blr = e => e.target.style.borderBottomColor='#e2e8f0';

  return (
    <div className="page-enter" style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#e8f5e9 0%,#f8fafc 100%)', padding:'clamp(20px,4vw,40px) 16px' }}>
      <style>{`@media(max-width:600px){.rg-grid{grid-template-columns:1fr !important}.rg-card{padding:28px 20px !important}}`}</style>
      <div className="rg-card" style={{ background:'#fff', borderRadius:'20px', padding:'clamp(24px,4vw,48px)', width:'100%', maxWidth:'520px', boxShadow:'0 8px 40px rgba(15,23,42,0.12)', border:'1px solid #e2e8f0' }}>
        <div style={{ textAlign:'center', marginBottom:'32px' }}>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'26px', color:'#4a7c59', marginBottom:'6px' }}>Create an Account</h2>
          <p style={{ color:'#64748b', fontSize:'14px' }}>Fill in your details to register</p>
        </div>

        <div style={{ textAlign:'center', marginBottom:'28px' }}>
          <div onClick={() => fileInputRef.current.click()} style={{ width:'90px', height:'90px', borderRadius:'50%', margin:'0 auto 10px', background:imagePreview?'none':'linear-gradient(135deg,#e8f5e9,#c8e6c9)', border:'3px dashed #4a7c59', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }} title="Upload profile photo (optional)">
            {imagePreview ? <img src={imagePreview} alt="Preview" style={{ width:'100%',height:'100%',objectFit:'cover' }}/> : <span style={{ fontSize:'28px' }}>👤</span>}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleImageChange}/>
          <p style={{ fontSize:'12px', color:'#94a3b8' }}>{imagePreview ? '✅ Photo selected — click to change' : 'Click to upload profile photo (optional)'}</p>
          {imagePreview && <button type="button" onClick={() => { setProfileImage(null); setImagePreview(null); fileInputRef.current.value=''; }} style={{ fontSize:'12px', color:'#ef4444', background:'none', border:'none', cursor:'pointer', marginTop:'4px' }}>✕ Remove photo</button>}
        </div>

        <form onSubmit={handleSubmit}>
          {[['name','Full Name *','text',true],['email','Email Address *','email',true],['phone','Phone Number','tel',false]].map(([k,p,t,req])=>(
            <div key={k} style={{ marginBottom:'18px' }}>
              <label style={lbl}>{p}</label>
              <input type={t} placeholder={`Enter your ${k}`} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} required={req} style={inp} onFocus={foc} onBlur={blr}/>
            </div>
          ))}
          <div style={{ marginBottom:'18px' }}>
            <label style={lbl}>Password *</label>
            <div style={{ position:'relative' }}>
              <input type={showPw?'text':'password'} placeholder="Create a password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required style={{...inp,paddingRight:'36px'}} onFocus={foc} onBlur={blr}/>
              <button type="button" onClick={()=>setShowPw(p=>!p)} style={{ position:'absolute',right:'2px',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:'18px',color:'#94a3b8',padding:'2px',lineHeight:1 }}>{showPw?'🙈':'👁️'}</button>
            </div>
          </div>
          <div className="rg-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'18px' }}>
            <div>
              <label style={lbl}>Gender</label>
              <select value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})} style={{...inp,cursor:'pointer'}}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Date of Birth</label>
              <input type="date" value={form.dob} onChange={e=>setForm({...form,dob:e.target.value})} style={inp} onFocus={foc} onBlur={blr}/>
            </div>
          </div>
          <div style={{ marginBottom:'28px' }}>
            <label style={lbl}>Address</label>
            <textarea placeholder="Enter your address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} rows={2} style={{...inp,resize:'none',paddingTop:'8px'}} onFocus={foc} onBlur={blr}/>
          </div>
          <button type="submit" disabled={loading} style={{ width:'100%', padding:'14px', borderRadius:'10px', border:'none', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', color:'#fff', fontSize:'15px', fontWeight:'700', cursor:loading?'not-allowed':'pointer', opacity:loading?0.7:1, letterSpacing:'.5px' }}>
            {loading ? '⏳ Creating account...' : 'REGISTER'}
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