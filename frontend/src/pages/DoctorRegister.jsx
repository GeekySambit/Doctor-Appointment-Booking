import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

const ALL_SPECIALITIES = [
  'General Physician','General Medicine','General Surgeon','Plastic & Cosmetic Surgeon',
  'Vascular Surgeon','Cardiothoracic Surgeon','Neurosurgeon','Orthopedic Surgeon',
  'Urological Surgeon','Laparoscopic Surgeon','Cardiologist','Interventional Cardiologist',
  'Neurologist','Neurodevelopmental Pediatrician','Pediatrician','Neonatologist',
  'Pediatric Surgeon','Gynecologist','Obstetrician & Gynecologist','Fertility Specialist',
  'Dermatologist','Cosmetologist','Trichologist','Dentist','Orthodontist',
  'Oral & Maxillofacial Surgeon','Periodontist','Prosthodontist','Endodontist',
  'Orthopedic','Rheumatologist','Spine Specialist','Sports Medicine Specialist',
  'Gastroenterologist','Hepatologist','Colorectal Surgeon','Pulmonologist',
  'Allergist / Immunologist','Sleep Medicine Specialist','Nephrologist','Urologist',
  'Endocrinologist','Diabetologist','Thyroid Specialist','Medical Oncologist',
  'Surgical Oncologist','Radiation Oncologist','Hematologist','Hematologist & BMT Specialist',
  'Ophthalmologist','Retina Specialist','Glaucoma Specialist','ENT Specialist',
  'Otolaryngologist','Head & Neck Surgeon','Psychiatrist','Psychologist',
  'Addiction Specialist','Child & Adolescent Psychiatrist','Radiologist',
  'Interventional Radiologist','Pathologist','Anesthesiologist','Critical Care Specialist',
  'Pain Management Specialist','Physiotherapist','Occupational Therapist','Speech Therapist',
  'Geriatrician','Palliative Care Specialist','Infectious Disease Specialist',
  'Emergency Medicine Specialist','Family Medicine','Dietitian & Nutritionist',
  'Naturopath','Ayurvedic Doctor','Homeopathic Doctor',
];

const DoctorRegister = () => {
  const navigate = useNavigate();
  const { backendUrl } = useApp();
  const [form, setForm] = useState({ name:'', email:'', password:'', speciality:'', degree:'', experience:'', about:'', fees:'', address:'' });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [specSearch, setSpecSearch] = useState('');
  const [showSpecDropdown, setShowSpecDropdown] = useState(false);
  const [errors, setErrors] = useState({});
  const [registered, setRegistered] = useState(false);
  const fileInputRef = useRef();
  const specRef = useRef();

  const filteredSpecs = ALL_SPECIALITIES.filter(s =>
    s.toLowerCase().includes(specSearch.toLowerCase())
  );

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required.';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';

    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!emailRx.test(form.email)) e.email = 'Enter a valid email address.';

    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters.';

    if (!form.speciality) e.speciality = 'Please select a speciality.';
    if (!form.degree.trim()) e.degree = 'Degree is required.';
    if (!form.fees || Number(form.fees) <= 0) e.fees = 'Enter a valid consultation fee.';
    if (!profileImage) e.image = 'Profile photo is required (JPG format only).';

    return e;
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext !== 'jpg' && ext !== 'jpeg') { toast.error('Only JPG/JPEG files are allowed'); return; }
    if (file.size > 5*1024*1024) { toast.error('Image must be under 5MB'); return; }
    setProfileImage(file);
    setErrors(prev => ({ ...prev, image: '' }));
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleChange = (k, v) => {
    setForm({ ...form, [k]: v });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error('Please fix the errors before submitting.');
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => fd.append(k,v));
      fd.append('image', profileImage);

      const { data } = await axios.post(`${backendUrl}/doctors/register`, fd, { 
        headers:{ 'Content-Type':'multipart/form-data' } 
      });

      if (data.success) {
        // Show pending approval screen instead of logging in
        setRegistered(true);
        toast.success('Registration submitted! Awaiting admin approval.');
      } else {
        toast.error(data.message);
      }
    } catch(err) { 
      toast.error(err.response?.data?.message || 'Registration failed'); 
    } finally { 
      setLoading(false); 
    }
  };

  const inp = (k) => ({
    width:'100%', padding:'12px 0', border:'none',
    borderBottom:`2px solid ${errors[k] ? '#ef4444' : '#bae6fd'}`,
    fontSize:'14px', outline:'none', transition:'border-color .2s',
    background:'transparent', boxSizing:'border-box',
  });
  const lbl = { fontSize:'12px', color:'#64748b', fontWeight:'600', letterSpacing:'.5px', marginBottom:'4px', display:'block' };
  const errStyle = { fontSize:'11.5px', color:'#ef4444', marginTop:'4px', display:'flex', alignItems:'center', gap:'4px' };

  // ── Pending approval screen ──
  if (registered) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#0f172a 0%,#0c4a6e 100%)', padding:'40px 16px' }}>
        <div style={{ background:'#fff', borderRadius:'24px', padding:'clamp(32px,5vw,56px)', maxWidth:'480px', width:'100%', textAlign:'center', boxShadow:'0 20px 60px rgba(0,0,0,.3)' }}>
          <div style={{ width:'80px', height:'80px', borderRadius:'50%', background:'linear-gradient(135deg,#fbbf24,#d97706)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px' }}>
            <i className="fas fa-clock" style={{ color:'#fff', fontSize:'32px' }}></i>
          </div>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'26px', color:'#0c4a6e', marginBottom:'12px' }}>
            Registration Submitted!
          </h2>
          <p style={{ color:'#64748b', fontSize:'15px', lineHeight:1.7, marginBottom:'28px' }}>
            Your doctor registration has been submitted successfully. Your account is currently <strong style={{color:'#d97706'}}>pending admin approval</strong>. You will be able to log in once an administrator reviews and approves your profile.
          </p>
          <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:'12px', padding:'16px', marginBottom:'28px', textAlign:'left' }}>
            <div style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
              <i className="fas fa-circle-info" style={{ color:'#d97706', marginTop:'2px', flexShrink:0 }}></i>
              <p style={{ color:'#92400e', fontSize:'13px', lineHeight:1.6, margin:0 }}>
                Once approved, your profile will appear in the <strong>Departments</strong> and <strong>Doctors</strong> sections of the portal. You will receive a confirmation, and you can then log in from the Doctor Login page.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/doctor/login')}
            style={{ width:'100%', padding:'14px', borderRadius:'10px', border:'none', background:'linear-gradient(135deg,#0369a1,#0c4a6e)', color:'#fff', fontSize:'15px', fontWeight:'700', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
            <i className="fas fa-right-to-bracket"></i> Go to Doctor Login
          </button>
          <p style={{ marginTop:'16px', color:'#64748b', fontSize:'13px' }}>
            <Link to="/" style={{ color:'#0369a1' }}>Return to Home</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#0f172a 0%,#0c4a6e 100%)', padding:'clamp(20px,4vw,40px) 16px' }}>
      <style>{`
        @media(max-width:600px){.dr-grid{grid-template-columns:1fr !important}.dr-card{padding:28px 20px !important}}
        .spec-item { padding:11px 16px; cursor:pointer; font-size:14px; color:#0c4a6e; transition:background 0.15s; display:flex; align-items:center; gap:8px; }
        .spec-item:hover { background:#dbeafe; }
        .spec-dropdown { max-height:220px; overflow-y:auto; border:1.5px solid #bae6fd; border-radius:0 0 10px 10px; background:#fff; box-shadow:0 8px 24px rgba(0,0,0,0.1); position:absolute; left:0; right:0; z-index:100; }
        @keyframes regFade { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .dr-card { animation: regFade 0.4s ease both; }
      `}</style>
      <div className="dr-card" style={{ background:'#fff', borderRadius:'24px', padding:'clamp(24px,4vw,48px)', width:'100%', maxWidth:'580px', boxShadow:'0 20px 60px rgba(0,0,0,.3)' }}>
        <div style={{ textAlign:'center', marginBottom:'28px' }}>
          <div style={{ width:'72px', height:'72px', background:'linear-gradient(135deg,#0369a1,#0c4a6e)', borderRadius:'20px', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px' }}>
            <i className="fas fa-stethoscope" style={{ color:'#fff', fontSize:'30px' }}></i>
          </div>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'26px', color:'#0c4a6e', marginBottom:'6px' }}>Doctor Registration</h2>
          <p style={{ color:'#64748b', fontSize:'14px' }}>Create your doctor account — pending admin approval</p>
          <div style={{ display:'inline-flex', gap:'8px', alignItems:'center', background:'#fffbeb', border:'1px solid #fde68a', borderRadius:'99px', padding:'6px 14px', fontSize:'12px', color:'#92400e', marginTop:'10px' }}>
            <i className="fas fa-triangle-exclamation"></i> Your profile will be visible after admin approval
          </div>
        </div>

        {/* Profile photo */}
        <div style={{ textAlign:'center', marginBottom:'28px' }}>
          <div onClick={() => fileInputRef.current.click()} style={{ width:'100px', height:'100px', borderRadius:'50%', margin:'0 auto 10px', background:imagePreview?'none':'linear-gradient(135deg,#dbeafe,#bfdbfe)', border:`3px ${imagePreview?'solid #0369a1':'dashed #0369a1'}`, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', transition:'transform 0.2s' }}
            onMouseEnter={e=>e.currentTarget.style.transform='scale(1.05)'}
            onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
            {imagePreview
              ? <img src={imagePreview} alt="Preview" style={{ width:'100%',height:'100%',objectFit:'cover' }}/>
              : <i className="fas fa-camera" style={{ fontSize:'28px', color:'#0369a1' }}></i>}
          </div>
          <input ref={fileInputRef} type="file" accept=".jpg,.jpeg" style={{ display:'none' }} onChange={handleImageChange}/>
          <p style={{ fontSize:'12px', color: errors.image ? '#ef4444' : (imagePreview?'#16a34a':'#64748b'), fontWeight:'600' }}>
            {errors.image
              ? <><i className="fas fa-circle-exclamation" style={{marginRight:'4px'}}></i>{errors.image}</>
              : imagePreview
              ? <><i className="fas fa-circle-check" style={{marginRight:'4px'}}></i>Photo selected — click to change</>
              : 'Profile photo required (JPG only)'}
          </p>
          {imagePreview && <button type="button" onClick={() => { setProfileImage(null); setImagePreview(null); fileInputRef.current.value=''; }} style={{ fontSize:'12px', color:'#ef4444', background:'none', border:'none', cursor:'pointer', marginTop:'4px' }}>
            <i className="fas fa-times" style={{marginRight:'4px'}}></i>Remove
          </button>}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="dr-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'18px' }}>
            <div>
              <label style={lbl}>Full Name *</label>
              <input type="text" placeholder="Dr. John Smith" value={form.name}
                onChange={e=>handleChange('name',e.target.value)} style={inp('name')}
                onFocus={e=>!errors.name&&(e.target.style.borderBottomColor='#0369a1')}
                onBlur={e=>!errors.name&&(e.target.style.borderBottomColor='#bae6fd')}/>
              {errors.name && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.name}</div>}
            </div>
            <div>
              <label style={lbl}>Email Address *</label>
              <input type="email" placeholder="doctor@email.com" value={form.email}
                onChange={e=>handleChange('email',e.target.value)} style={inp('email')}
                onFocus={e=>!errors.email&&(e.target.style.borderBottomColor='#0369a1')}
                onBlur={e=>!errors.email&&(e.target.style.borderBottomColor='#bae6fd')}/>
              {errors.email && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.email}</div>}
            </div>
          </div>

          <div style={{ marginBottom:'18px' }}>
            <label style={lbl}>Password *</label>
            <div style={{ position:'relative' }}>
              <input type={showPw?'text':'password'} placeholder="Create a strong password (min. 6 chars)" value={form.password}
                onChange={e=>handleChange('password',e.target.value)}
                style={{...inp('password'),paddingRight:'36px'}}
                onFocus={e=>!errors.password&&(e.target.style.borderBottomColor='#0369a1')}
                onBlur={e=>!errors.password&&(e.target.style.borderBottomColor='#bae6fd')}/>
              <button type="button" onClick={()=>setShowPw(p=>!p)} style={{ position:'absolute',right:'2px',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#94a3b8',padding:'2px' }}>
                <i className={`fas ${showPw?'fa-eye-slash':'fa-eye'}`}></i>
              </button>
            </div>
            {errors.password && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.password}</div>}
          </div>

          {/* Speciality searchable dropdown */}
          <div className="dr-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'18px' }}>
            <div ref={specRef} style={{ position:'relative' }}>
              <label style={lbl}>Speciality *</label>
              <input
                type="text"
                placeholder="Search or select speciality..."
                value={specSearch || form.speciality}
                onChange={e => { setSpecSearch(e.target.value); setShowSpecDropdown(true); setForm({...form,speciality:''}); setErrors({...errors,speciality:''}); }}
                onFocus={() => setShowSpecDropdown(true)}
                onBlur={() => setTimeout(()=>setShowSpecDropdown(false), 180)}
                style={{ ...inp('speciality'), cursor:'pointer' }}
              />
              {form.speciality && <div style={{ fontSize:'11px', color:'#0369a1', marginTop:'2px' }}>
                <i className="fas fa-circle-check" style={{marginRight:'4px'}}></i>{form.speciality}
              </div>}
              {errors.speciality && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.speciality}</div>}
              {showSpecDropdown && (
                <div className="spec-dropdown">
                  {filteredSpecs.length === 0
                    ? <div className="spec-item" style={{ color:'#94a3b8' }}>No match found</div>
                    : filteredSpecs.map(s => (
                      <div key={s} className="spec-item" onMouseDown={() => { setForm({...form,speciality:s}); setSpecSearch(''); setShowSpecDropdown(false); setErrors({...errors,speciality:''}); }}>
                        <i className="fas fa-stethoscope" style={{color:'#0369a1',fontSize:'12px'}}></i> {s}
                      </div>
                    ))}
                </div>
              )}
            </div>
            <div>
              <label style={lbl}>Degree *</label>
              <input type="text" placeholder="MBBS, MD, MS, etc." value={form.degree}
                onChange={e=>handleChange('degree',e.target.value)} style={inp('degree')}
                onFocus={e=>!errors.degree&&(e.target.style.borderBottomColor='#0369a1')}
                onBlur={e=>!errors.degree&&(e.target.style.borderBottomColor='#bae6fd')}/>
              {errors.degree && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.degree}</div>}
            </div>
          </div>

          <div className="dr-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'18px' }}>
            <div>
              <label style={lbl}>Experience</label>
              <input type="text" placeholder="e.g. 5 Years" value={form.experience}
                onChange={e=>handleChange('experience',e.target.value)} style={inp('experience')}
                onFocus={e=>(e.target.style.borderBottomColor='#0369a1')}
                onBlur={e=>(e.target.style.borderBottomColor='#bae6fd')}/>
            </div>
            <div>
              <label style={lbl}>Consultation Fees (₹) *</label>
              <input type="number" placeholder="e.g. 500" min="1" value={form.fees}
                onChange={e=>handleChange('fees',e.target.value)} style={inp('fees')}
                onFocus={e=>!errors.fees&&(e.target.style.borderBottomColor='#0369a1')}
                onBlur={e=>!errors.fees&&(e.target.style.borderBottomColor='#bae6fd')}/>
              {errors.fees && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.fees}</div>}
            </div>
          </div>

          <div style={{ marginBottom:'18px' }}>
            <label style={lbl}>Clinic / Hospital Address</label>
            <input type="text" placeholder="e.g. 10 Health Avenue, Kolkata" value={form.address}
              onChange={e=>handleChange('address',e.target.value)} style={inp('address')}
              onFocus={e=>(e.target.style.borderBottomColor='#0369a1')}
              onBlur={e=>(e.target.style.borderBottomColor='#bae6fd')}/>
          </div>

          <div style={{ marginBottom:'28px' }}>
            <label style={lbl}>About / Bio</label>
            <textarea placeholder="Brief description about yourself and your practice..." value={form.about}
              onChange={e=>handleChange('about',e.target.value)} rows={3}
              style={{...inp('about'),resize:'none',paddingTop:'8px'}}
              onFocus={e=>(e.target.style.borderBottomColor='#0369a1')}
              onBlur={e=>(e.target.style.borderBottomColor='#bae6fd')}/>
          </div>

          <button type="submit" disabled={loading}
            style={{ width:'100%', padding:'14px', borderRadius:'10px', border:'none', background:'linear-gradient(135deg,#0369a1,#0c4a6e)', color:'#fff', fontSize:'15px', fontWeight:'700', cursor:loading?'not-allowed':'pointer', opacity:loading?0.7:1, letterSpacing:'.5px', transition:'transform 0.2s, box-shadow 0.2s', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}
            onMouseEnter={e=>{if(!loading){e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(3,105,161,0.4)';}}}
            onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>
            {loading
              ? <><i className="fas fa-spinner fa-spin"></i> Creating account...</>
              : <><i className="fas fa-user-plus"></i> REGISTER AS DOCTOR</>}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:'20px', color:'#64748b', fontSize:'14px' }}>
          Already registered? <Link to="/doctor/login" style={{ color:'#0369a1', fontWeight:'600' }}>Login here</Link>
        </p>
        <p style={{ textAlign:'center', marginTop:'8px', color:'#64748b', fontSize:'13px' }}>
          Patient? <Link to="/register" style={{ color:'#4a7c59', fontWeight:'600' }}>Register as patient</Link>
        </p>
      </div>
    </div>
  );
};
export default DoctorRegister;
