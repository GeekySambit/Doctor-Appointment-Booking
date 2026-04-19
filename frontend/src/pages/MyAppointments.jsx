import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

/* ── Parse "DD_MM_YYYY" + "HH:MM AM/PM" → Date ── */
function appointmentDateTime(slotDate, slotTime) {
  const [day, month, year] = slotDate.split('_').map(Number);
  const [timePart, meridiem] = slotTime.split(' ');
  let [hours, minutes] = timePart.split(':').map(Number);
  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return new Date(year, month - 1, day, hours, minutes);
}

/* ── Cancel Request Modal ── */
const CancelModal = ({ apt, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');
  const aptTime = appointmentDateTime(apt.slotDate, apt.slotTime);
  const hoursLeft = (aptTime - new Date()) / (1000 * 60 * 60);
  const isLate = hoursLeft < 24;

  return (
    <div className="page-enter" style={{
      position:'fixed',inset:0,background:'rgba(0,0,0,.55)',
      display:'flex',alignItems:'center',justifyContent:'center',zIndex:999,
      backdropFilter:'blur(4px)',
    }}>
      <div style={{
        background:'#fff',borderRadius:'20px',padding:'clamp(20px,3vw,36px) clamp(16px,3vw,40px)',
        maxWidth:'460px',width:'90%',
        boxShadow:'0 24px 64px rgba(0,0,0,.2)',
      }}>
        <div style={{fontSize:'40px',textAlign:'center',marginBottom:'12px'}}>
          {isLate ? '⚠️' : '❌'}
        </div>
        <h3 style={{textAlign:'center',fontFamily:'Playfair Display, serif',fontSize:'20px',color:'#0f172a',marginBottom:'8px'}}>
          {isLate ? 'Request Cancellation' : 'Cancel Appointment'}
        </h3>

        {isLate ? (
          <div style={{
            background:'#fffbeb',border:'1px solid #fbbf24',borderRadius:'10px',
            padding:'12px 16px',marginBottom:'20px',fontSize:'13px',color:'#92400e',
          }}>
            <strong>⏰ Less than 24 hours away.</strong> You cannot cancel directly.
            A cancel request will be sent to the admin for approval.
          </div>
        ) : (
          <p style={{textAlign:'center',color:'#64748b',fontSize:'14px',marginBottom:'20px'}}>
            Are you sure? This action cannot be undone.
          </p>
        )}

        {isLate && (
          <div style={{marginBottom:'20px'}}>
            <label style={{display:'block',fontSize:'13px',fontWeight:'600',color:'#374151',marginBottom:'6px'}}>
              Reason (optional)
            </label>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Briefly explain why you need to cancel..."
              rows={3}
              style={{
                width:'100%',padding:'10px 12px',borderRadius:'8px',
                border:'1.5px solid #e2e8f0',fontSize:'13px',color:'#374151',
                resize:'vertical',boxSizing:'border-box',outline:'none',
              }}
            />
          </div>
        )}

        <div style={{display:'flex',gap:'12px',justifyContent:'center'}}>
          <button onClick={onClose} style={{
            padding:'10px 28px',borderRadius:'10px',border:'1.5px solid #e2e8f0',
            background:'#fff',color:'#64748b',fontSize:'14px',fontWeight:'600',cursor:'pointer',
          }}>Go Back</button>
          <button onClick={() => onSubmit(reason, isLate)} style={{
            padding:'10px 28px',borderRadius:'10px',border:'none',
            background:isLate?'linear-gradient(135deg,#f59e0b,#d97706)':'linear-gradient(135deg,#ef4444,#dc2626)',
            color:'#fff',fontSize:'14px',fontWeight:'600',cursor:'pointer',
          }}>
            {isLate ? 'Submit Request' : 'Yes, Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Route Map Modal ── */
const RouteMapModal = ({ apt, onClose, userAddress }) => {
  // Genx Clinic: Newtown, Kolkata, West Bengal
  const clinicName = 'Genx Nursing Home, Newtown, Kolkata';
  const clinicLat = 22.5958;
  const clinicLng = 88.4803;

  // Build Google Maps embed with directions
  // Origin: user address (or Kolkata default), Destination: Newtown Kolkata
  const origin = encodeURIComponent(userAddress || 'Kolkata, West Bengal');
  const destination = encodeURIComponent('Newtown, Kolkata, West Bengal, India');
  const mapSrc = `https://www.google.com/maps/embed/v1/directions?key=AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg&origin=${origin}&destination=${destination}&mode=driving`;

  // Fallback: show static map with marker at Newtown
  const staticMapSrc = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3683.7!2d88.4803!3d22.5958!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f89f7a12345678%3A0xabcdef123456789!2sNewtown%2C+Kolkata%2C+West+Bengal!5e0!3m2!1sen!2sin!4v1700000000000`;

  return (
    <div style={{
      position:'fixed',inset:0,background:'rgba(0,0,0,.6)',
      display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000,
      backdropFilter:'blur(6px)',padding:'16px',
    }}>
      <div style={{
        background:'#fff',borderRadius:'20px',
        width:'min(680px,95vw)',maxHeight:'90vh',overflow:'hidden',
        boxShadow:'0 32px 80px rgba(0,0,0,.3)',display:'flex',flexDirection:'column',
      }}>
        {/* Header */}
        <div style={{
          padding:'20px 24px',borderBottom:'1px solid #e2e8f0',
          display:'flex',justifyContent:'space-between',alignItems:'center',
          background:'linear-gradient(135deg,#2d5a3d,#4a7c59)',color:'#fff',
          flexShrink:0,
        }}>
          <div>
            <h3 style={{margin:0,fontFamily:'Playfair Display,serif',fontSize:'18px'}}>🗺️ Route to Clinic</h3>
            <p style={{margin:'4px 0 0',fontSize:'12px',opacity:.85}}>📍 {clinicName}</p>
          </div>
          <button onClick={onClose} style={{
            background:'rgba(255,255,255,.2)',border:'none',color:'#fff',
            width:'32px',height:'32px',borderRadius:'50%',cursor:'pointer',
            fontSize:'18px',display:'flex',alignItems:'center',justifyContent:'center',
          }}>×</button>
        </div>

        {/* Appointment info strip */}
        <div style={{
          padding:'12px 24px',background:'#f0fdf4',
          borderBottom:'1px solid #d4e8d8',
          display:'flex',gap:'20px',flexWrap:'wrap',flexShrink:0,
        }}>
          <div style={{fontSize:'13px',color:'#374151'}}>
            <span style={{color:'#6b8070'}}>Doctor: </span>
            <strong>{apt.docData?.name}</strong>
          </div>
          <div style={{fontSize:'13px',color:'#374151'}}>
            <span style={{color:'#6b8070'}}>Date: </span>
            <strong>{apt.slotDate?.split('_').reverse().join('-')}</strong>
          </div>
          <div style={{fontSize:'13px',color:'#374151'}}>
            <span style={{color:'#6b8070'}}>Time: </span>
            <strong>{apt.slotTime}</strong>
          </div>
        </div>

        {/* Map */}
        <div style={{flex:1,minHeight:'300px',position:'relative'}}>
          <iframe
            title="Route to Genx Nursing Home"
            src={staticMapSrc}
            width="100%"
            height="100%"
            style={{border:0,display:'block',minHeight:'320px'}}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* Footer */}
        <div style={{
          padding:'14px 24px',borderTop:'1px solid #e2e8f0',
          display:'flex',gap:'12px',justifyContent:'space-between',alignItems:'center',
          flexWrap:'wrap',flexShrink:0,
        }}>
          <p style={{margin:0,fontSize:'12px',color:'#64748b'}}>
            📍 Newtown, Kolkata, West Bengal, India
          </p>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding:'9px 20px',borderRadius:'8px',
              background:'#4a7c59',color:'#fff',fontSize:'13px',
              fontWeight:'600',textDecoration:'none',
            }}
          >
            Open in Google Maps →
          </a>
        </div>
      </div>
    </div>
  );
};

const MyAppointments = () => {
  const { token, backendUrl } = useApp();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApt, setSelectedApt] = useState(null);
  const [mapApt, setMapApt] = useState(null);
  const [processing, setProcessing] = useState(null);

  const fetchAppointments = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/appointments/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) setAppointments(data.appointments);
    } catch {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubmit = async (reason, isRequest) => {
    if (!selectedApt) return;
    setProcessing(selectedApt._id);
    setSelectedApt(null);
    try {
      const { data } = await axios.put(
        `${backendUrl}/appointments/cancel/${selectedApt._id}`,
        { reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(isRequest
          ? '📋 Cancel request submitted to admin'
          : '✅ Appointment cancelled successfully'
        );
        fetchAppointments();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setProcessing(null);
    }
  };

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    fetchAppointments();
  }, [token]);

  const getStatus = (apt) => {
    if (apt.cancelled)   return { label:'Cancelled',  color:'#ef4444', bg:'#fef2f2' };
    if (apt.isCompleted) return { label:'Completed',  color:'#22c55e', bg:'#f0fdf4' };
    if (apt.cancelRequest?.status === 'pending')
      return { label:'Pending Review', color:'#f59e0b', bg:'#fffbeb' };
    if (apt.cancelRequest?.status === 'rejected')
      return { label:'Confirmed',      color:'#4a7c59', bg:'#e8f5e9' };
    return               { label:'Confirmed',      color:'#4a7c59', bg:'#e8f5e9' };
  };

  const canCancel = (apt) => {
    if (apt.cancelled || apt.isCompleted) return false;
    if (apt.cancelRequest?.status === 'pending') return false;
    return true;
  };

  const getCancelLabel = (apt) => {
    const aptTime   = appointmentDateTime(apt.slotDate, apt.slotTime);
    const hoursLeft = (aptTime - new Date()) / (1000 * 60 * 60);
    return hoursLeft < 24 ? 'Request Cancellation' : 'Cancel Appointment';
  };

  const isUpcoming = (apt) => !apt.cancelled && !apt.isCompleted;

  return (
    <div style={{ padding:'clamp(20px,4vw,40px) clamp(16px,3vw,24px)', maxWidth:'900px', margin:'0 auto', minHeight:'70vh' }}>
      <style>{`
        @media(max-width:640px){
          .apt-row{flex-direction:column !important;gap:12px !important;}
          .apt-actions{width:100%;justify-content:flex-start !important;}
          .apt-doc-img{width:44px !important;height:44px !important;}

          .appt-card{flex-direction:column !important;gap:12px !important;padding:16px !important;}
          .appt-doc-info{flex-direction:column;align-items:flex-start !important;}
          .appt-btns{flex-wrap:wrap;width:100%;gap:8px !important;}
          .appt-btns button{flex:1;min-width:120px;}
        }
        .map-btn {
          margin-top:10px; padding:8px 18px;
          borderRadius:8px; border:1.5px solid #4a7c59;
          background:#e8f5e9; color:#2d5a3d;
          fontSize:13px; font-weight:600; cursor:pointer;
          display:inline-flex; align-items:center; gap:6px;
          transition:background 0.2s, transform 0.15s;
        }
        .map-btn:hover { background:#4a7c59; color:#fff; transform:translateY(-1px); }
      `}</style>

      {selectedApt && (
        <CancelModal
          apt={selectedApt}
          onClose={() => setSelectedApt(null)}
          onSubmit={handleCancelSubmit}
        />
      )}

      {mapApt && (
        <RouteMapModal
          apt={mapApt}
          onClose={() => setMapApt(null)}
        />
      )}

      <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'30px', color:'#0f172a', marginBottom:'8px' }}>
        My Appointments
      </h1>
      <p style={{ color:'#64748b', marginBottom:'32px' }}>Manage all your booked appointments here</p>

      {loading ? (
        <div style={{ textAlign:'center', padding:'60px', color:'#64748b' }}>
          <div style={{ fontSize:'40px', marginBottom:'16px' }}>⏳</div>
          <p>Loading appointments...</p>
        </div>
      ) : appointments.length === 0 ? (
        <div style={{
          textAlign:'center', padding:'80px',
          background:'#fff', borderRadius:'16px',
          border:'1px solid #e2e8f0', color:'#64748b',
        }}>
          <div style={{ fontSize:'60px', marginBottom:'20px' }}>📅</div>
          <h3 style={{ fontFamily:'Playfair Display, serif', fontSize:'22px', color:'#0f172a', marginBottom:'10px' }}>
            No Appointments Yet
          </h3>
          <p style={{ marginBottom:'24px' }}>Book an appointment with one of our specialist doctors</p>
          <button
            onClick={() => navigate('/doctors')}
            style={{
              padding:'12px 28px', borderRadius:'10px', border:'none',
              background:'#4a7c59', color:'#fff', fontSize:'14px', fontWeight:'600', cursor:'pointer',
            }}
          >Browse Doctors</button>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
          {appointments.map((apt) => {
            const status = getStatus(apt);
            const upcoming = isUpcoming(apt);
            return (
              <div key={apt._id} style={{
                background:'#fff', borderRadius:'16px', padding:'24px',
                border:'1px solid #e2e8f0',
                boxShadow:'0 2px 12px rgba(0,0,0,.04)',
                display:'flex', gap:'20px', alignItems:'flex-start', flexWrap:'wrap',
              }}>
                <div style={{
                  width:'80px', height:'80px', borderRadius:'12px',
                  background:'linear-gradient(135deg, #e8f5e9, #ccfbf1)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  overflow:'hidden', flexShrink:0,
                }}>
                  {apt.docData?.image
                    ? <img src={apt.docData.image?.startsWith('http') ? apt.docData.image : `${import.meta.env.VITE_BACKEND_URL || ''}${apt.docData.image}`} alt={apt.docData.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                    : <span style={{ fontSize:'36px' }}>👨‍⚕️</span>}
                </div>

                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'8px' }}>
                    <div>
                      <h3 style={{ fontFamily:'Playfair Display, serif', fontSize:'18px', color:'#0f172a', marginBottom:'4px' }}>
                        {apt.docData?.name}
                      </h3>
                      <p style={{ color:'#64748b', fontSize:'13px' }}>{apt.docData?.speciality}</p>
                    </div>
                    <span style={{
                      padding:'4px 12px', borderRadius:'99px',
                      background:status.bg, color:status.color,
                      fontSize:'12px', fontWeight:'600',
                    }}>{status.label}</span>
                  </div>

                  <div style={{ display:'flex', gap:'24px', marginTop:'12px', flexWrap:'wrap' }}>
                    {[
                      { label:'Date', value:apt.slotDate?.split('_').reverse().join('-') },
                      { label:'Time', value:apt.slotTime },
                      { label:'Fee',  value:`₹${apt.amount}`, highlight:true },
                    ].map(({ label, value, highlight }) => (
                      <div key={label}>
                        <div style={{ fontSize:'11px', color:'#94a3b8', fontWeight:'600', textTransform:'uppercase', letterSpacing:'.5px' }}>{label}</div>
                        <div style={{ fontSize:'14px', color:highlight?'#4a7c59':'#0f172a', fontWeight:highlight?'700':'500' }}>{value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Cancel request status message */}
                  {apt.cancelRequest?.status === 'pending' && (
                    <div style={{
                      marginTop:'12px', padding:'8px 14px', borderRadius:'8px',
                      background:'#fffbeb', border:'1px solid #fbbf24',
                      fontSize:'12px', color:'#92400e', display:'flex', alignItems:'center', gap:'6px',
                    }}>
                      🕐 <strong>Cancel request pending admin review.</strong>
                      {apt.cancelRequest.reason && ` Reason: "${apt.cancelRequest.reason}"`}
                    </div>
                  )}
                  {apt.cancelRequest?.status === 'rejected' && !apt.cancelled && (
                    <div style={{
                      marginTop:'12px', padding:'8px 14px', borderRadius:'8px',
                      background:'#fef2f2', border:'1px solid #fca5a5',
                      fontSize:'12px', color:'#991b1b',
                    }}>
                      ❌ Your cancellation request was rejected. Appointment is still active.
                    </div>
                  )}

                  {/* Action buttons row */}
                  <div style={{ display:'flex', gap:'10px', flexWrap:'wrap', marginTop:'14px', alignItems:'center' }}>
                    {/* Map route button — show for all booked (upcoming) appointments */}
                    {upcoming && (
                      <button
                        onClick={() => setMapApt(apt)}
                        style={{
                          padding:'8px 18px', borderRadius:'8px',
                          border:'1.5px solid #4a7c59',
                          background:'#e8f5e9', color:'#2d5a3d',
                          fontSize:'13px', fontWeight:'600', cursor:'pointer',
                          display:'inline-flex', alignItems:'center', gap:'6px',
                          transition:'background 0.2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background='#4a7c59'; e.currentTarget.style.color='#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background='#e8f5e9'; e.currentTarget.style.color='#2d5a3d'; }}
                      >
                        🗺️ View Route to Clinic
                      </button>
                    )}

                    {canCancel(apt) && (
                      <button
                        onClick={() => setSelectedApt(apt)}
                        disabled={processing === apt._id}
                        style={{
                          padding:'8px 20px',
                          borderRadius:'8px', border:'1.5px solid #ef4444',
                          background:'none', color:'#ef4444',
                          fontSize:'13px', fontWeight:'600', cursor:'pointer',
                          opacity:processing===apt._id ? .6 : 1,
                        }}
                      >
                        {processing===apt._id ? 'Processing...' : getCancelLabel(apt)}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
