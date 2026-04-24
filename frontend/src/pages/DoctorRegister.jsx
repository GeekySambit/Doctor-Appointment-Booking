import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

const ALL_SPECIALITIES = [
  // General
  'General Physician',
  'General Medicine',
  // Surgical
  'General Surgeon',
  'Plastic & Cosmetic Surgeon',
  'Vascular Surgeon',
  'Cardiothoracic Surgeon',
  'Neurosurgeon',
  'Orthopedic Surgeon',
  'Urological Surgeon',
  'Laparoscopic Surgeon',
  // Cardiology
  'Cardiologist',
  'Interventional Cardiologist',
  // Neurology
  'Neurologist',
  'Neurodevelopmental Pediatrician',
  // Pediatrics
  'Pediatrician',
  'Neonatologist',
  'Pediatric Surgeon',
  // Women's Health
  'Gynecologist',
  'Obstetrician & Gynecologist',
  'Fertility Specialist',
  // Skin / Hair
  'Dermatologist',
  'Cosmetologist',
  'Trichologist',
  // Dental
  'Dentist',
  'Orthodontist',
  'Oral & Maxillofacial Surgeon',
  'Periodontist',
  'Prosthodontist',
  'Endodontist',
  // Bones & Joints
  'Orthopedic',
  'Rheumatologist',
  'Spine Specialist',
  'Sports Medicine Specialist',
  // Digestive System
  'Gastroenterologist',
  'Hepatologist',
  'Colorectal Surgeon',
  // Respiratory
  'Pulmonologist',
  'Allergist / Immunologist',
  'Sleep Medicine Specialist',
  // Kidney & Urinary
  'Nephrologist',
  'Urologist',
  // Endocrine & Metabolic
  'Endocrinologist',
  'Diabetologist',
  'Thyroid Specialist',
  // Cancer
  'Medical Oncologist',
  'Surgical Oncologist',
  'Radiation Oncologist',
  'Hematologist',
  // Blood Disorders
  'Hematologist & BMT Specialist',
  // Eye
  'Ophthalmologist',
  'Retina Specialist',
  'Glaucoma Specialist',
  // ENT
  'ENT Specialist',
  'Otolaryngologist',
  'Head & Neck Surgeon',
  // Mental Health
  'Psychiatrist',
  'Psychologist',
  'Addiction Specialist',
  'Child & Adolescent Psychiatrist',
  // Imaging & Diagnostics
  'Radiologist',
  'Interventional Radiologist',
  'Pathologist',
  // Anesthesia & Critical Care
  'Anesthesiologist',
  'Critical Care Specialist',
  'Pain Management Specialist',
  // Rehabilitation
  'Physiotherapist',
  'Occupational Therapist',
  'Speech Therapist',
  // Other
  'Geriatrician',
  'Palliative Care Specialist',
  'Infectious Disease Specialist',
  'Emergency Medicine Specialist',
  'Family Medicine',
  'Dietitian & Nutritionist',
  'Naturopath',
  'Ayurvedic Doctor',
  'Homeopathic Doctor',
];

const DoctorRegister = () => {
  const navigate = useNavigate();
  // Added backendUrl to the destructuring
  const { doctorLogin, fetchDoctors, backendUrl } = useApp();
  const [form, setForm] = useState({ name:'', email:'', password:'', speciality:'', degree:'', experience:'', about:'', fees:'', address:'' });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [specSearch, setSpecSearch] = useState('');
  const [showSpecDropdown, setShowSpecDropdown] = useState(false);
  const fileInputRef = useRef();
  const specRef = useRef();

  const filteredSpecs = ALL_SPECIALITIES.filter(s =>
    s.toLowerCase().includes(specSearch.toLowerCase())
  );

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext !== 'jpg' && ext !== 'jpeg') { toast.error('Only JPG/JPEG files are allowed for doctor profiles'); return; }
    if (file.size > 5*1024*1024) { toast.error('Image must be under 5MB'); return; }
    setProfileImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profileImage) { toast.error('Profile photo is required (JPG format only)'); return; }
    if (!form.speciality) { toast.error('Please select a speciality'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      // Ensure all fields are appended correctly
      Object.entries(form).forEach(([k,v]) => fd.append(k,v));
      fd.append('image', profileImage);

      // Updated: Use backendUrl and corrected template literal
      const { data } = await axios.post(`${backendUrl}/doctors/register`, fd, { 
        headers:{ 'Content-Type':'multipart/form-data' } 
      });

      if (data.success) {
        doctorLogin(data.token, data.doctor);
        await fetchDoctors();
        toast.success('Doctor account created! Welcome 👨‍⚕️');
        navigate('/doctor/dashboard');
      } else {
        toast.error(data.message);
      }
    } catch(err) { 
      toast.error(err.response?.data?.message || 'Registration failed'); 
    } finally { 
      setLoading(false); 
    }
  };

  const inp = { width:'100%', padding:'12px 0', border:'none', borderBottom:'2px solid #bae6fd', fontSize:'14px', outline:'none', transition:'border-color .2s', background:'transparent', boxSizing:'border-box' };
  const lbl = { fontSize:'12px', color:'#64748b', fontWeight:'600', letterSpacing:'.5px', marginBottom:'4px', display:'block' };
  const foc = e => e.target.style.borderBottomColor='#0369a1';
  const blr = e => e.target.style.borderBottomColor='#bae6fd';

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#0f172a 0%,#0c4a6e 100%)', padding:'clamp(20px,4vw,40px) 16px' }}>
      <style>{`
        @media(max-width:600px){.dr-grid{grid-template-columns:1fr !important}.dr-card{padding:28px 20px !important}}
        .spec-item { padding:11px 16px; cursor:pointer; font-size:14px; color:#0c4a6e; transition:background 0.15s; display:flex; align-items:center; gap:8px; }
        .spec-item:hover { background:#dbeafe; }
        .spec-dropdown { max-height:220px; overflow-y:auto; border:1.5px solid #bae6fd; border-radius:0 0 10px 10px; background:#fff; box-shadow:0 8px 24px rgba(0,0,0,0.1); position:absolute; left:0; right:0; z-index:100; }
        @keyframes regFade { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .dr-card { animation: regFade 0.4s ease both; }
        @media(max-width:480px){
          .dr-card { border-radius:16px !important; }
          .dr-grid { grid-template-columns:1fr !important; }
        }
      `}</style>
      <div className="dr-card" style={{ background:'#fff', borderRadius:'24px', padding:'clamp(24px,4vw,48px)', width:'100%', maxWidth:'580px', boxShadow:'0 20px 60px rgba(0,0,0,.3)' }}>
        <div style={{ textAlign:'center', marginBottom:'28px' }}>
          <div style={{ width:'72px', height:'72px', background:'linear-gradient(135deg,#0369a1,#0c4a6e)', borderRadius:'20px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'32px', margin:'0 auto 14px' }}>🩺</div>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'26px', color:'#0c4a6e', marginBottom:'6px' }}>Doctor Registration</h2>
          <p style={{ color:'#64748b', fontSize:'14px' }}>Create your doctor account</p>
        </div>

        {/* Profile photo */}
        <div style={{ textAlign:'center', marginBottom:'28px' }}>
          <div onClick={() => fileInputRef.current.click()} style={{ width:'100px', height:'100px', borderRadius:'50%', margin:'0 auto 10px', background:imagePreview?'none':'linear-gradient(135deg,#dbeafe,#bfdbfe)', border:`3px ${imagePreview?'solid #0369a1':'dashed #0369a1'}`, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', transition:'transform 0.2s', }} title="Upload JPG profile photo (required)"
            onMouseEnter={e=>e.currentTarget.style.transform='scale(1.05)'}
            onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}
          >
            {imagePreview ? <img src={imagePreview} alt="Preview" style={{ width:'100%',height:'100%',objectFit:'cover' }}/> : <span style={{ fontSize:'32px' }}>📷</span>}
          </div>
          <input ref={fileInputRef} type="file" accept=".jpg,.jpeg" style={{ display:'none' }} onChange={handleImageChange}/>
          <p style={{ fontSize:'12px', color: imagePreview?'#16a34a':'#ef4444', fontWeight:'600' }}>
            {imagePreview ? '✅ Photo selected — click to change' : '⚠️ Profile photo required (JPG only)'}
          </p>
          {imagePreview && <button type="button" onClick={() => { setProfileImage(null); setImagePreview(null); fileInputRef.current.value=''; }} style={{ fontSize:'12px', color:'#ef4444', background:'none', border:'none', cursor:'pointer', marginTop:'4px' }}>✕ Remove</button>}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="dr-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'18px' }}>
            <div>
              <label style={lbl}>Full Name *</label>
              <input type="text" placeholder="Dr. John Smith" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required style={inp} onFocus={foc} onBlur={blr}/>
            </div>
            <div>
              <label style={lbl}>Email Address *</label>
              <input type="email" placeholder="doctor@email.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required style={inp} onFocus={foc} onBlur={blr}/>
            </div>
          </div>
          <div style={{ marginBottom:'18px' }}>
            <label style={lbl}>Password *</label>
            <div style={{ position:'relative' }}>
              <input type={showPw?'text':'password'} placeholder="Create a strong password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required style={{...inp,paddingRight:'36px'}} onFocus={foc} onBlur={blr}/>
              <button type="button" onClick={()=>setShowPw(p=>!p)} style={{ position:'absolute',right:'2px',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:'18px',color:'#94a3b8',padding:'2px',lineHeight:1 }}>{showPw?'🙈':'👁️'}</button>
            </div>
          </div>

          {/* Speciality — searchable dropdown */}
          <div className="dr-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'18px' }}>
            <div ref={specRef} style={{ position:'relative' }}>
              <label style={lbl}>Speciality *</label>
              <input
                type="text"
                placeholder="Search or select speciality..."
                value={specSearch || form.speciality}
                onChange={e => { setSpecSearch(e.target.value); setShowSpecDropdown(true); setForm({...form,speciality:''}); }}
                onFocus={() => setShowSpecDropdown(true)}
                onBlur={() => setTimeout(()=>setShowSpecDropdown(false), 180)}
                required={!form.speciality}
                style={{ ...inp, cursor:'pointer' }}
                onKeyDown={foc} />
              {form.speciality && <div style={{ fontSize:'11px', color:'#0369a1', marginTop:'2px' }}>✓ {form.speciality}</div>}
              {showSpecDropdown && (
                <div className="spec-dropdown">
                  {filteredSpecs.length === 0
                    ? <div className="spec-item" style={{ color:'#94a3b8' }}>No match found</div>
                    : filteredSpecs.map(s => (
                      <div key={s} className="spec-item" onMouseDown={() => { setForm({...form,speciality:s}); setSpecSearch(''); setShowSpecDropdown(false); }}>
                        🩺 {s}
                      </div>
                    ))}
                </div>
              )}
            </div>
            <div>
              <label style={lbl}>Degree *</label>
              <input type="text" placeholder="MBBS, MD, MS, etc." value={form.degree} onChange={e=>setForm({...form,degree:e.target.value})} required style={inp} onFocus={foc} onBlur={blr}/>
            </div>
          </div>
          <div className="dr-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'18px' }}>
            <div>
              <label style={lbl}>Experience</label>
              <input type="text" placeholder="e.g. 5 Years" value={form.experience} onChange={e=>setForm({...form,experience:e.target.value})} style={inp} onFocus={foc} onBlur={blr}/>
            </div>
            <div>
              <label style={lbl}>Consultation Fees (₹) *</label>
              <input type="number" placeholder="e.g. 500" value={form.fees} onChange={e=>setForm({...form,fees:e.target.value})} required style={inp} onFocus={foc} onBlur={blr}/>
            </div>
          </div>
          <div style={{ marginBottom:'18px' }}>
            <label style={lbl}>Clinic / Hospital Address</label>
            <input type="text" placeholder="e.g. 10 Health Avenue, Kolkata" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} style={inp} onFocus={foc} onBlur={blr}/>
          </div>
          <div style={{ marginBottom:'28px' }}>
            <label style={lbl}>About / Bio</label>
            <textarea placeholder="Brief description about yourself and your practice..." value={form.about} onChange={e=>setForm({...form,about:e.target.value})} rows={3} style={{...inp,resize:'none',paddingTop:'8px'}} onFocus={foc} onBlur={blr}/>
          </div>
          <button type="submit" disabled={loading} style={{ width:'100%', padding:'14px', borderRadius:'10px', border:'none', background:'linear-gradient(135deg,#0369a1,#0c4a6e)', color:'#fff', fontSize:'15px', fontWeight:'700', cursor:loading?'not-allowed':'pointer', opacity:loading?0.7:1, letterSpacing:'.5px', transition:'transform 0.2s, box-shadow 0.2s' }}
            onMouseEnter={e=>{if(!loading){e.target.style.transform='translateY(-2px)';e.target.style.boxShadow='0 8px 24px rgba(3,105,161,0.4)';}}}
            onMouseLeave={e=>{e.target.style.transform='translateY(0)';e.target.style.boxShadow='none';}}>
            {loading ? '⏳ Creating account...' : 'REGISTER AS DOCTOR'}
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
