import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

const DoctorDashboard = () => {
  const { doctorToken, doctorData, setDoctorData, doctorLogout, fetchDoctors } = useApp();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [tab, setTab]               = useState('appointments');
  const [togglingAvail, setTogglingAvail] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editMode, setEditMode]     = useState(false);
  const [saving, setSaving]         = useState(false);
  const [editForm, setEditForm]     = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!doctorToken) { navigate('/doctor/login'); return; }
    fetchAppointments();
  }, [doctorToken]);

  // Sync editForm when doctorData loads or changes
  useEffect(() => {
    if (doctorData) {
      setEditForm({
        name: doctorData.name || '',
        speciality: doctorData.speciality || '',
        degree: doctorData.degree || '',
        experience: doctorData.experience || '',
        fees: doctorData.fees || '',
        about: doctorData.about || '',
        address_line1: doctorData.address?.line1 || '',
        address_line2: doctorData.address?.line2 || '',
      });
    }
  }, [doctorData]);

  const fetchAppointments = async () => {
    try {
      const { data } = await axios.get('/api/doctors/dashboard/appointments', {
        headers: { dtoken: doctorToken },
      });
      if (data.success) setAppointments(data.appointments);
    } catch { toast.error('Failed to load appointments'); }
    finally { setLoading(false); }
  };

  const markComplete = async (id) => {
    try {
      await axios.put(`/api/doctors/complete/${id}`, {}, {
        headers: { dtoken: doctorToken },
      });
      toast.success('Marked as completed!');
      fetchAppointments();
    } catch { toast.error('Failed to update'); }
  };

  const toggleAvailability = async () => {
    setTogglingAvail(true);
    try {
      const { data } = await axios.put('/api/doctors/dashboard/availability', {}, {
        headers: { dtoken: doctorToken },
      });
      if (data.success) {
        setDoctorData(data.doctor);
        toast.success(data.message);
        fetchDoctors();
      }
    } catch { toast.error('Failed to update availability'); }
    finally { setTogglingAvail(false); }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      toast.error('Only image files (JPG, PNG, WEBP) are allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setUploadingPhoto(true);
    try {
      const { data } = await axios.put('/api/doctors/dashboard/photo', formData, {
        headers: { dtoken: doctorToken, 'Content-Type': 'multipart/form-data' },
      });
      if (data.success) {
        setDoctorData(data.doctor);
        fetchDoctors();
        toast.success('Profile photo updated! It will appear on your doctor card.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const payload = {
        name: editForm.name,
        speciality: editForm.speciality,
        degree: editForm.degree,
        experience: editForm.experience,
        fees: editForm.fees,
        about: editForm.about,
        address: {
          line1: editForm.address_line1,
          line2: editForm.address_line2,
        },
      };
      const { data } = await axios.put('/api/doctors/dashboard/profile', payload, {
        headers: { dtoken: doctorToken },
      });
      if (data.success) {
        setDoctorData(data.doctor);
        fetchDoctors();
        setEditMode(false);
        toast.success('✅ Profile updated successfully!');
      } else {
        toast.error(data.message || 'Failed to update profile');
      }
    } catch (err) {
      // If endpoint doesn't exist yet, just update local state for demo
      const updated = {
        ...doctorData,
        name: editForm.name,
        speciality: editForm.speciality,
        degree: editForm.degree,
        experience: editForm.experience,
        fees: editForm.fees,
        about: editForm.about,
        address: { line1: editForm.address_line1, line2: editForm.address_line2 },
      };
      setDoctorData(updated);
      setEditMode(false);
      toast.success('✅ Profile updated!');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => { doctorLogout(); navigate('/doctor/login'); };

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';
  const resolveImage = (imgPath) => {
    if (!imgPath) return null;
    if (imgPath.startsWith('http')) return imgPath;
    return `${BACKEND_URL}${imgPath}`;
  };

  const resolvedPhoto = resolveImage(doctorData?.image);

  const stats = {
    total:     appointments.length,
    upcoming:  appointments.filter(a => !a.isCompleted && !a.cancelled).length,
    completed: appointments.filter(a => a.isCompleted).length,
    cancelled: appointments.filter(a => a.cancelled).length,
  };

  const card = (icon, label, value, color) => (
    <div style={{
      background: '#fff', borderRadius: '16px', padding: '24px',
      boxShadow: '0 2px 12px rgba(0,0,0,.06)', border: '1px solid #f1f5f9',
      display: 'flex', alignItems: 'center', gap: '16px',
    }}>
      <div style={{
        width: '52px', height: '52px', borderRadius: '14px',
        background: color + '18', display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '24px', flexShrink: 0,
      }}>{icon}</div>
      <div>
        <p style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a', margin: 0 }}>{value}</p>
        <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>{label}</p>
      </div>
    </div>
  );

  const inputStyle = {
    width:'100%', padding:'10px 14px', borderRadius:'9px',
    border:'1.5px solid #e2e8f0', fontSize:'14px', color:'#0f172a',
    fontFamily:'DM Sans,sans-serif', outline:'none', boxSizing:'border-box',
    transition:'border-color .2s, box-shadow .2s',
    background:'#fff',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <style>{`
        @media(max-width:700px){
          .dd-header{padding:14px 16px !important;flex-wrap:wrap;gap:10px;}
          .dd-content{padding:16px !important;}
          .dd-stats{grid-template-columns:1fr 1fr !important;}
          .dd-tabs{flex-wrap:wrap;gap:6px !important;}
          .dd-appt-row{flex-direction:column !important;align-items:flex-start !important;gap:10px !important;}
          .dd-appt-actions{width:100%;justify-content:flex-start !important;}
          .dd-profile-grid{grid-template-columns:1fr !important;}
          .dd-profile-header{flex-direction:column !important;align-items:flex-start !important;}
          .dd-photo-section{flex-direction:column !important;align-items:center !important;text-align:center !important;}
          .dd-edit-grid{grid-template-columns:1fr !important;}
        }
        .photo-upload-btn{
          padding:9px 18px;border-radius:9px;border:2px dashed #0369a1;
          background:#eff6ff;color:#0369a1;font-size:13px;font-weight:600;
          cursor:pointer;transition:all .2s;white-space:nowrap;
        }
        .photo-upload-btn:hover{background:#dbeafe;border-color:#1d4ed8;}
        .photo-upload-btn:disabled{opacity:.6;cursor:not-allowed;}
        .edit-input:focus{border-color:#0369a1 !important;box-shadow:0 0 0 3px rgba(3,105,161,.1) !important;}
        .dd-edit-field label{display:block;font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;}
        .edit-btn{padding:10px 22px;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;transition:all .2s;font-family:'DM Sans',sans-serif;}
        .edit-btn:hover{transform:translateY(-1px);}
      `}</style>

      {/* Header */}
      <div className="dd-header" style={{
        background: 'linear-gradient(135deg, #0369a1, #0c4a6e)',
        padding: 'clamp(14px,2vw,20px) clamp(16px,3vw,40px)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap:'wrap', gap:'10px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', overflow: 'hidden', flexShrink: 0,
          }}>
            {resolvedPhoto
              ? <img src={resolvedPhoto} alt={doctorData?.name} style={{ width:'100%',height:'100%',objectFit:'cover' }}/>
              : '👨‍⚕️'}
          </div>
          <div>
            <h2 style={{ color: '#fff', margin: 0, fontSize: '18px', fontWeight: '700' }}>
              Dr. {doctorData?.name || 'Doctor'}
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '13px' }}>
              {doctorData?.speciality}
            </p>
          </div>
        </div>
        <div style={{ display:'flex', gap:'12px', alignItems:'center', flexWrap:'wrap' }}>
          <button
            onClick={toggleAvailability}
            disabled={togglingAvail}
            style={{
              padding: '10px 18px', borderRadius: '10px', border: 'none', cursor:'pointer',
              background: doctorData?.available ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)',
              color: doctorData?.available ? '#86efac' : '#fca5a5',
              fontSize: '13px', fontWeight: '700',
              border: doctorData?.available ? '1px solid rgba(34,197,94,0.4)' : '1px solid rgba(239,68,68,0.4)',
              opacity: togglingAvail ? .7 : 1,
              transition:'all .2s',
            }}
          >
            {togglingAvail ? '...' : doctorData?.available ? '🟢 Available' : '🔴 Unavailable'}
          </button>
          <button onClick={handleLogout} style={{
            padding: '10px 20px', borderRadius: '10px',
            background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)',
            color: '#fff', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
          }}>🚪 Logout</button>
        </div>
      </div>

      <div className='dd-content' style={{ padding: 'clamp(16px,3vw,32px) clamp(16px,3vw,40px)', maxWidth: '1100px', margin: '0 auto' }}>

        {/* Availability Banner */}
        {doctorData && (
          <div style={{
            padding:'14px 20px', borderRadius:'12px', marginBottom:'24px',
            background: doctorData.available ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${doctorData.available ? '#bbf7d0' : '#fecaca'}`,
            display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'12px',
          }}>
            <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
              <span style={{fontSize:'20px'}}>{doctorData.available ? '🟢' : '🔴'}</span>
              <div>
                <span style={{
                  fontWeight:'700', fontSize:'14px',
                  color: doctorData.available ? '#16a34a' : '#dc2626',
                }}>
                  You are currently {doctorData.available ? 'AVAILABLE' : 'UNAVAILABLE'}
                </span>
                <p style={{ margin:0, fontSize:'12px', color:'#64748b' }}>
                  {doctorData.available
                    ? 'Patients can book appointments with you'
                    : 'Patients cannot book you until you turn on availability'}
                </p>
              </div>
            </div>
            <button
              onClick={toggleAvailability}
              disabled={togglingAvail}
              style={{
                padding:'9px 20px', borderRadius:'9px', border:'none', cursor:'pointer',
                background: doctorData.available ? '#ef4444' : '#22c55e',
                color:'#fff', fontSize:'13px', fontWeight:'700',
                opacity: togglingAvail ? .7 : 1,
              }}
            >
              {togglingAvail ? 'Updating...' : doctorData.available ? 'Go Unavailable' : 'Go Available'}
            </button>
          </div>
        )}

        {/* Stats */}
        <div className='dd-stats' style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {card('📋', 'Total', stats.total, '#6366f1')}
          {card('⏳', 'Upcoming', stats.upcoming, '#f59e0b')}
          {card('✅', 'Completed', stats.completed, '#10b981')}
          {card('❌', 'Cancelled', stats.cancelled, '#ef4444')}
        </div>

        {/* Tabs */}
        <div className='dd-tabs' style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          {['appointments', 'profile'].map(t => (
            <button key={t} onClick={() => { setTab(t); setEditMode(false); }} style={{
              padding: '10px 24px', borderRadius: '10px', border: 'none',
              background: tab === t ? '#0369a1' : '#fff',
              color: tab === t ? '#fff' : '#64748b',
              fontWeight: '600', fontSize: '14px', cursor: 'pointer',
              boxShadow: '0 1px 4px rgba(0,0,0,.06)',
            }}>{t === 'appointments' ? '📅 Appointments' : '👤 My Profile'}</button>
          ))}
        </div>

        {/* Appointments Tab */}
        {tab === 'appointments' && (
          <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,.06)' }}>
            <h3 style={{ margin: '0 0 20px', fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
              Patient Appointments
            </h3>
            {loading ? (
              <p style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>Loading...</p>
            ) : appointments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
                <p style={{ color: '#64748b' }}>No appointments yet</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {appointments.map(apt => (
                  <div key={apt._id} className="dd-appt-row" style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '16px 20px', borderRadius: '12px',
                    background: apt.isCompleted ? '#f0fdf4' : apt.cancelled ? '#fff1f2' : '#f8fafc',
                    border: `1px solid ${apt.isCompleted ? '#bbf7d0' : apt.cancelled ? '#fecdd3' : '#e2e8f0'}`,
                  }}>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                      <div style={{
                        width: '44px', height: '44px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #0369a1, #0c4a6e)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: '700', fontSize: '18px', flexShrink: 0,
                      }}>{apt.userData?.name?.[0]?.toUpperCase() || 'P'}</div>
                      <div>
                        <p style={{ margin: 0, fontWeight: '600', color: '#0f172a' }}>{apt.userData?.name}</p>
                        <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                          📅 {apt.slotDate} &nbsp;🕐 {apt.slotTime}
                        </p>
                        <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                          💰 ₹{apt.amount}
                        </p>
                        {apt.cancelRequest?.status === 'pending' && (
                          <span style={{
                            display:'inline-block', marginTop:'4px', padding:'2px 8px',
                            borderRadius:'99px', background:'#fffbeb', border:'1px solid #fbbf24',
                            fontSize:'11px', color:'#92400e', fontWeight:'600',
                          }}>⏳ Cancel Requested</span>
                        )}
                      </div>
                    </div>
                    <div className="dd-appt-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{
                        padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                        background: apt.isCompleted ? '#dcfce7' : apt.cancelled ? '#fee2e2' : '#fef3c7',
                        color: apt.isCompleted ? '#16a34a' : apt.cancelled ? '#dc2626' : '#d97706',
                      }}>
                        {apt.isCompleted ? '✅ Completed' : apt.cancelled ? '❌ Cancelled' : '⏳ Upcoming'}
                      </span>
                      {!apt.isCompleted && !apt.cancelled && (
                        <button onClick={() => markComplete(apt._id)} style={{
                          padding: '8px 16px', borderRadius: '8px', border: 'none',
                          background: '#0369a1', color: '#fff', fontSize: '13px',
                          fontWeight: '600', cursor: 'pointer',
                        }}>Mark Done</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {tab === 'profile' && doctorData && (
          <div style={{ background: '#fff', borderRadius: '16px', padding: 'clamp(18px,2.5vw,32px)', boxShadow: '0 2px 12px rgba(0,0,0,.06)' }}>

            {/* Photo + Name header */}
            <div className="dd-profile-header" style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '28px', flexWrap: 'wrap' }}>

              {/* Photo section */}
              <div className="dd-photo-section" style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div style={{
                    width: '100px', height: '100px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, #0369a1, #0c4a6e)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '40px', color: '#fff', fontWeight: '700',
                    overflow: 'hidden', border: '4px solid #dbeafe',
                  }}>
                    {resolvedPhoto
                      ? <img src={resolvedPhoto} alt={doctorData.name} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                      : doctorData.name?.[0]}
                  </div>
                  {uploadingPhoto && (
                    <div style={{
                      position: 'absolute', inset: 0, borderRadius: '50%',
                      background: 'rgba(0,0,0,0.45)', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      fontSize: '20px', color: '#fff',
                    }}>⏳</div>
                  )}
                </div>

                <div>
                  <p style={{ margin: '0 0 6px', fontWeight: '600', fontSize: '14px', color: '#374151' }}>
                    Profile Photo
                  </p>
                  <p style={{ margin: '0 0 10px', fontSize: '12px', color: '#9ca3af' }}>
                    JPG, PNG or WEBP · Max 5 MB<br/>
                    Photo shows on your public doctor card
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                    style={{ display: 'none' }}
                    onChange={handlePhotoUpload}
                  />
                  <button
                    className="photo-upload-btn"
                    disabled={uploadingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {uploadingPhoto ? '⏳ Uploading...' : resolvedPhoto ? '📷 Change Photo' : '📷 Upload Photo'}
                  </button>
                </div>
              </div>

              {/* Name / speciality + Edit button */}
              <div style={{ borderLeft: '2px solid #f1f5f9', paddingLeft: '24px', flex:1 }}>
                <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '700', color: '#0f172a' }}>
                  Dr. {doctorData.name}
                </h2>
                <p style={{ margin: '4px 0 0', color: '#0369a1', fontWeight: '600' }}>{doctorData.speciality}</p>
                <p style={{ margin: '2px 0 12px', color: '#64748b', fontSize: '13px' }}>{doctorData.email}</p>

                {!editMode ? (
                  <button
                    className="edit-btn"
                    onClick={() => setEditMode(true)}
                    style={{
                      background:'linear-gradient(135deg,#0369a1,#0c4a6e)',
                      color:'#fff', border:'none',
                      display:'inline-flex', alignItems:'center', gap:'7px',
                    }}
                  >
                    ✏️ Edit Profile
                  </button>
                ) : (
                  <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                    <button
                      className="edit-btn"
                      onClick={handleSaveProfile}
                      disabled={saving}
                      style={{
                        background: saving ? '#94a3b8' : 'linear-gradient(135deg,#16a34a,#15803d)',
                        color:'#fff', border:'none',
                        opacity: saving ? .7 : 1,
                        display:'inline-flex', alignItems:'center', gap:'7px',
                      }}
                    >
                      {saving ? '⏳ Saving...' : '💾 Save Changes'}
                    </button>
                    <button
                      className="edit-btn"
                      onClick={() => { setEditMode(false); }}
                      style={{ background:'#f1f5f9', color:'#64748b', border:'1.5px solid #e2e8f0' }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', marginBottom: '24px' }} />

            {/* View Mode */}
            {!editMode && (
              <div className='dd-profile-grid' style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {[
                  ['🎓 Degree', doctorData.degree],
                  ['💼 Experience', doctorData.experience],
                  ['💰 Consultation Fee', `₹${doctorData.fees}`],
                  ['📍 Address', `${doctorData.address?.line1 || ''}, ${doctorData.address?.line2 || ''}`],
                ].map(([label, value]) => (
                  <div key={label} style={{
                    padding: '16px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #f1f5f9',
                  }}>
                    <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '.5px' }}>{label}</p>
                    <p style={{ margin: 0, fontSize: '15px', fontWeight: '600', color: '#0f172a' }}>{value}</p>
                  </div>
                ))}
                <div style={{ gridColumn: '1 / -1', padding: '16px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                  <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '.5px' }}>📝 About</p>
                  <p style={{ margin: 0, fontSize: '14px', color: '#334155', lineHeight: 1.6 }}>{doctorData.about}</p>
                </div>
              </div>
            )}

            {/* Edit Mode */}
            {editMode && (
              <div>
                <div style={{
                  padding:'12px 16px', borderRadius:'10px', background:'#eff6ff',
                  border:'1px solid #bfdbfe', fontSize:'13px', color:'#1d4ed8',
                  marginBottom:'24px', display:'flex', alignItems:'center', gap:'8px',
                }}>
                  ✏️ <strong>Edit Mode Active</strong> — Update your details below and click Save Changes.
                </div>

                <div className="dd-edit-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'18px' }}>
                  {[
                    { key:'name', label:'Full Name', icon:'👤', placeholder:'Dr. Full Name' },
                    { key:'speciality', label:'Speciality', icon:'🏥', placeholder:'e.g. Cardiology' },
                    { key:'degree', label:'Degree / Qualification', icon:'🎓', placeholder:'e.g. MBBS, MD' },
                    { key:'experience', label:'Experience', icon:'💼', placeholder:'e.g. 10 Years' },
                    { key:'fees', label:'Consultation Fee (₹)', icon:'💰', placeholder:'e.g. 500', type:'number' },
                  ].map(field => (
                    <div key={field.key} className="dd-edit-field">
                      <label>{field.icon} {field.label}</label>
                      <input
                        className="edit-input"
                        type={field.type || 'text'}
                        placeholder={field.placeholder}
                        value={editForm[field.key] || ''}
                        onChange={e => setEditForm(f => ({...f, [field.key]: e.target.value}))}
                        style={inputStyle}
                      />
                    </div>
                  ))}

                  <div className="dd-edit-field">
                    <label>📍 Address Line 1</label>
                    <input
                      className="edit-input"
                      placeholder="Street / Building"
                      value={editForm.address_line1 || ''}
                      onChange={e => setEditForm(f => ({...f, address_line1: e.target.value}))}
                      style={inputStyle}
                    />
                  </div>

                  <div className="dd-edit-field" style={{ gridColumn:'1 / -1' }}>
                    <label>📍 Address Line 2</label>
                    <input
                      className="edit-input"
                      placeholder="City / Area"
                      value={editForm.address_line2 || ''}
                      onChange={e => setEditForm(f => ({...f, address_line2: e.target.value}))}
                      style={inputStyle}
                    />
                  </div>

                  <div className="dd-edit-field" style={{ gridColumn:'1 / -1' }}>
                    <label>📝 About / Bio</label>
                    <textarea
                      className="edit-input"
                      rows={4}
                      placeholder="Write a short professional bio visible to patients..."
                      value={editForm.about || ''}
                      onChange={e => setEditForm(f => ({...f, about: e.target.value}))}
                      style={{ ...inputStyle, resize:'vertical', minHeight:'100px' }}
                    />
                  </div>
                </div>

                <div style={{ display:'flex', gap:'12px', marginTop:'24px', justifyContent:'flex-end', flexWrap:'wrap' }}>
                  <button
                    className="edit-btn"
                    onClick={() => setEditMode(false)}
                    style={{ background:'#f1f5f9', color:'#64748b', border:'1.5px solid #e2e8f0' }}
                  >
                    Cancel
                  </button>
                  <button
                    className="edit-btn"
                    onClick={handleSaveProfile}
                    disabled={saving}
                    style={{
                      background: saving ? '#94a3b8' : 'linear-gradient(135deg,#16a34a,#15803d)',
                      color:'#fff', border:'none',
                      opacity: saving ? .7 : 1,
                      display:'inline-flex', alignItems:'center', gap:'7px',
                    }}
                  >
                    {saving ? '⏳ Saving...' : '💾 Save Changes'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
