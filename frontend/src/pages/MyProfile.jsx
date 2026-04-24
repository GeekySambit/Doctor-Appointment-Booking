import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

const MyProfile = () => {
  const { token, user, setUser, backendUrl } = useApp();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name:'', phone:'', address:'', gender:'Male', dob:'' });
  const [saving, setSaving] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [errors, setErrors] = useState({});
  const fileRef = useRef();

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    if (user) setForm({ name:user.name||'', phone:user.phone||'', address:user.address||'', gender:user.gender||'Male', dob:user.dob||'' });
  }, [user, token]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required.';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';
    if (form.phone && !/^\+?[0-9\s\-()]{7,15}$/.test(form.phone)) e.phone = 'Enter a valid phone number.';
    if (form.dob) {
      const dobDate = new Date(form.dob);
      const today = new Date();
      if (dobDate >= today) e.dob = 'Date of birth must be in the past.';
    }
    return e;
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select a valid image file'); return; }
    if (file.size > 5*1024*1024) { toast.error('Image must be under 5MB'); return; }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = async () => {
    if (!photoFile) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('image', photoFile);
      const { data } = await axios.put(`${backendUrl}/auth/profile/photo`, fd, {
        headers: { Authorization:`Bearer ${token}`, 'Content-Type':'multipart/form-data' },
      });
      if (data.success) {
        setUser(data.user);
        setPhotoFile(null);
        setPhotoPreview(null);
        toast.success('Profile photo updated!');
      }
    } catch { toast.error('Failed to upload photo'); }
    finally { setUploadingPhoto(false); }
  };

  const handleChange = (k, v) => {
    setForm({ ...form, [k]: v });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
  };

  const handleSave = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setErrors({});
    setSaving(true);
    try {
      const { data } = await axios.put(`${backendUrl}/auth/profile`, form, {
        headers: { Authorization:`Bearer ${token}` },
      });
      if (data.success) { setUser(data.user); toast.success('Profile updated!'); setEditing(false); }
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const resolveImg = (src) => {
    if (!src) return null;
    if (src.startsWith('http')) return src;
    const baseUrl = backendUrl ? backendUrl.replace('/api', '') : '';
    return `${baseUrl}${src}`;
  };

  const avatarSrc = photoPreview || resolveImg(user?.image) || null;
  const initials = user?.name?.[0]?.toUpperCase() || '?';

  const inp = (k, editable) => ({
    width:'100%', padding:'12px 16px', borderRadius:'10px',
    border:`1.5px solid ${errors[k] ? '#ef4444' : editable ? '#e2e8f0' : 'transparent'}`,
    fontSize:'14px', outline:'none',
    background:editable?'#fff':'#f8fafc', color:'#0f172a', transition:'border-color .2s',
    boxSizing:'border-box',
  });
  const errStyle = { fontSize:'11.5px', color:'#ef4444', marginTop:'4px', display:'flex', alignItems:'center', gap:'4px' };

  return (
    <div className="page-enter" style={{ padding:'clamp(20px,4vw,40px) clamp(16px,3vw,24px)', maxWidth:'700px', margin:'0 auto', minHeight:'70vh' }}>
      <style>{`@media(max-width:600px){.mp-grid{grid-template-columns:1fr !important}.mp-actions{flex-direction:column !important}}`}</style>
      <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'28px', color:'#0f172a', marginBottom:'6px' }}>My Profile</h1>
      <p style={{ color:'#64748b', marginBottom:'28px' }}>Manage your personal information</p>

      <div style={{ background:'#fff', borderRadius:'20px', padding:'clamp(20px,3vw,36px)', boxShadow:'0 4px 24px rgba(0,0,0,.06)', border:'1px solid #e2e8f0' }}>
        {/* Avatar section */}
        <div style={{ display:'flex', alignItems:'center', gap:'20px', marginBottom:'28px', flexWrap:'wrap' }}>
          <div style={{ position:'relative', flexShrink:0 }}>
            <div style={{ width:'88px', height:'88px', borderRadius:'50%', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'32px', color:'#fff', fontWeight:'700', overflow:'hidden', border:'3px solid #e8f5e9' }}>
              {avatarSrc
                ? <img src={avatarSrc} alt="Profile" style={{ width:'100%',height:'100%',objectFit:'cover' }}
                    onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.innerText = initials; }}/>
                : initials}
            </div>
            <button onClick={() => fileRef.current.click()} style={{ position:'absolute', bottom:0, right:0, width:'28px', height:'28px', borderRadius:'50%', background:'#4a7c59', border:'2px solid #fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff' }} title="Change photo">
              <i className="fas fa-camera" style={{fontSize:'11px'}}></i>
            </button>
          </div>
          <div style={{ flex:1 }}>
            <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'20px', color:'#0f172a', marginBottom:'2px' }}>{user?.name}</h2>
            <p style={{ color:'#64748b', fontSize:'13px', marginBottom:'8px' }}>{user?.email}</p>
            {photoPreview && (
              <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                <button onClick={handlePhotoUpload} disabled={uploadingPhoto} style={{ padding:'6px 14px', borderRadius:'8px', border:'none', background:'#4a7c59', color:'#fff', fontSize:'12px', fontWeight:'600', cursor:'pointer', display:'flex', alignItems:'center', gap:'6px' }}>
                  {uploadingPhoto ? <><i className="fas fa-spinner fa-spin"></i> Uploading...</> : <><i className="fas fa-cloud-upload-alt"></i> Save Photo</>}
                </button>
                <button onClick={() => { setPhotoFile(null); setPhotoPreview(null); fileRef.current.value=''; }} style={{ padding:'6px 14px', borderRadius:'8px', border:'1px solid #e2e8f0', background:'none', color:'#64748b', fontSize:'12px', cursor:'pointer' }}>Cancel</button>
              </div>
            )}
            {!photoPreview && <p style={{ fontSize:'11px', color:'#94a3b8' }}>Click the camera icon to update your photo</p>}
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handlePhotoChange}/>

        <hr style={{ border:'none', borderTop:'1px solid #f1f5f9', marginBottom:'24px' }}/>

        <div className="mp-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
          <div>
            <label style={{ display:'block', fontSize:'11px', fontWeight:'700', color:'#64748b', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'.6px' }}>Full Name *</label>
            <input type="text" value={form.name} onChange={e=>handleChange('name',e.target.value)} disabled={!editing} style={inp('name',editing)}
              onFocus={e=>editing&&!errors.name&&(e.target.style.borderColor='#4a7c59')}
              onBlur={e=>!errors.name&&(e.target.style.borderColor='#e2e8f0')}/>
            {errors.name && editing && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.name}</div>}
          </div>

          <div>
            <label style={{ display:'block', fontSize:'11px', fontWeight:'700', color:'#64748b', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'.6px' }}>Phone Number</label>
            <input type="tel" value={form.phone} onChange={e=>handleChange('phone',e.target.value)} disabled={!editing} style={inp('phone',editing)}
              onFocus={e=>editing&&!errors.phone&&(e.target.style.borderColor='#4a7c59')}
              onBlur={e=>!errors.phone&&(e.target.style.borderColor='#e2e8f0')}/>
            {errors.phone && editing && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.phone}</div>}
          </div>

          <div>
            <label style={{ display:'block', fontSize:'11px', fontWeight:'700', color:'#64748b', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'.6px' }}>Date of Birth</label>
            <input type="date" value={form.dob} onChange={e=>handleChange('dob',e.target.value)} disabled={!editing} style={inp('dob',editing)}
              onFocus={e=>editing&&!errors.dob&&(e.target.style.borderColor='#4a7c59')}
              onBlur={e=>!errors.dob&&(e.target.style.borderColor='#e2e8f0')}/>
            {errors.dob && editing && <div style={errStyle}><i className="fas fa-circle-exclamation"></i>{errors.dob}</div>}
          </div>

          <div>
            <label style={{ display:'block', fontSize:'11px', fontWeight:'700', color:'#64748b', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'.6px' }}>Gender</label>
            <select value={form.gender} onChange={e=>handleChange('gender',e.target.value)} disabled={!editing} style={inp('gender',editing)}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>

          <div style={{ gridColumn:'1 / -1' }}>
            <label style={{ display:'block', fontSize:'11px', fontWeight:'700', color:'#64748b', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'.6px' }}>Address</label>
            <input type="text" value={form.address} onChange={e=>handleChange('address',e.target.value)} disabled={!editing} style={inp('address',editing)}
              onFocus={e=>editing&&(e.target.style.borderColor='#4a7c59')}
              onBlur={e=>(e.target.style.borderColor='#e2e8f0')}/>
          </div>
        </div>

        <div className="mp-actions" style={{ display:'flex', gap:'12px', marginTop:'28px', flexWrap:'wrap' }}>
          {editing ? (
            <>
              <button onClick={handleSave} disabled={saving} style={{ padding:'12px 28px', borderRadius:'10px', border:'none', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', color:'#fff', fontSize:'14px', fontWeight:'600', cursor:'pointer', flex:'1', minWidth:'140px', display:'flex', alignItems:'center', justifyContent:'center', gap:'7px' }}>
                {saving ? <><i className="fas fa-spinner fa-spin"></i> Saving...</> : <><i className="fas fa-check"></i> Save Changes</>}
              </button>
              <button onClick={() => { setEditing(false); setErrors({}); }} style={{ padding:'12px 28px', borderRadius:'10px', border:'1.5px solid #e2e8f0', background:'none', color:'#334155', fontSize:'14px', fontWeight:'600', cursor:'pointer' }}>Cancel</button>
            </>
          ) : (
            <>
              <button onClick={() => setEditing(true)} style={{ padding:'12px 28px', borderRadius:'10px', border:'none', background:'#4a7c59', color:'#fff', fontSize:'14px', fontWeight:'600', cursor:'pointer', display:'flex', alignItems:'center', gap:'7px' }}>
                <i className="fas fa-pen"></i> Edit Profile
              </button>
              <button onClick={() => navigate('/my-appointments')} style={{ padding:'12px 28px', borderRadius:'10px', border:'1.5px solid #4a7c59', background:'none', color:'#4a7c59', fontSize:'14px', fontWeight:'600', cursor:'pointer', display:'flex', alignItems:'center', gap:'7px' }}>
                <i className="fas fa-calendar-check"></i> My Appointments
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
export default MyProfile;
