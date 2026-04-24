import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/* ─────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────── */
const G = {
  green:      '#4a7c59',
  greenDark:  '#2d5a3d',
  greenMid:   '#6b9e7a',
  greenLight: '#e8f5e9',
  greenPale:  '#f1f8f2',
  cream:      '#faf8f4',
  white:      '#ffffff',
  accent:     '#c8a84b',
  navy:       '#1a2e1e',
  slate:      '#3d5a45',
  muted:      '#6b8070',
  border:     '#d4e8d8',
  shadow:     '0 4px 24px rgba(45,90,61,0.10)',
  shadowLg:   '0 8px 40px rgba(45,90,61,0.16)',
  danger:     '#ef4444',
  success:    '#22c55e',
};

// Ensure this matches your VITE variable
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || ''; 

const imgUrl = (src) => {
  if (!src) return null;
  if (src.startsWith('http')) return src;
  
  // If your BACKEND_URL ends with /api, we need to remove /api for image serving 
  // because images are usually served from the root /uploads folder
  const base = BACKEND_URL.replace('/api', '');
  return `${base}${src}`;
};

/* ─── Confirm Modal ─── */
const ConfirmModal = ({ message, onConfirm, onCancel }) => (
  <div style={{
    position:'fixed',inset:0,background:'rgba(13,35,24,0.65)',
    display:'flex',alignItems:'center',justifyContent:'center',zIndex:9999,
  }}>
    <div style={{
      background:G.white,borderRadius:'20px',padding:'40px',
      maxWidth:'420px',width:'90%',textAlign:'center',
      boxShadow:G.shadowLg,border:`1px solid ${G.border}`,
      animation:'modalIn .3s cubic-bezier(0.22,1,0.36,1) both',
    }}>
      <div style={{
        width:'64px',height:'64px',borderRadius:'50%',margin:'0 auto 20px',
        background:'#fef2f2',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'28px',
      }}>⚠️</div>
      <p style={{fontSize:'17px',color:G.navy,fontWeight:'700',marginBottom:'8px'}}>Are you sure?</p>
      <p style={{fontSize:'14px',color:G.muted,marginBottom:'28px',lineHeight:1.6}}>{message}</p>
      <div style={{display:'flex',gap:'12px',justifyContent:'center'}}>
        <button onClick={onCancel} style={{
          padding:'11px 28px',borderRadius:'10px',border:`2px solid ${G.border}`,
          background:G.white,color:G.muted,fontSize:'14px',fontWeight:'600',cursor:'pointer',
          transition:'all .2s',fontFamily:'inherit',
        }}
          onMouseEnter={e=>{e.target.style.borderColor=G.green;e.target.style.color=G.green;}}
          onMouseLeave={e=>{e.target.style.borderColor=G.border;e.target.style.color=G.muted;}}
        >Cancel</button>
        <button onClick={onConfirm} style={{
          padding:'11px 28px',borderRadius:'10px',border:'none',
          background:`linear-gradient(135deg,${G.danger},#dc2626)`,
          color:G.white,fontSize:'14px',fontWeight:'700',cursor:'pointer',
          boxShadow:'0 4px 14px rgba(239,68,68,.3)',fontFamily:'inherit',
        }}>Yes, Confirm</button>
      </div>
    </div>
  </div>
);

/* ─── Status Badge ─── */
const Badge = ({ cancelled, isCompleted, cancelPending }) => {
  const cfg = cancelled
    ? { bg:'#fef2f2',    color:G.danger,    label:'Cancelled' }
    : isCompleted
    ? { bg:G.greenLight, color:G.green,     label:'Completed' }
    : cancelPending
    ? { bg:'#fffbeb',    color:'#d97706',   label:'Cancel Pending' }
    : { bg:G.greenPale,  color:G.greenDark, label:'Active' };
  return (
    <span style={{
      padding:'4px 13px',borderRadius:'99px',fontSize:'11px',fontWeight:'700',
      background:cfg.bg,color:cfg.color,textTransform:'uppercase',letterSpacing:'.5px',
      border:`1px solid ${cfg.color}33`,whiteSpace:'nowrap',
    }}>{cfg.label}</span>
  );
};

/* ─── Empty State ─── */
const EmptyState = ({ icon, text }) => (
  <div style={{textAlign:'center',padding:'60px 24px',color:G.muted}}>
    <div style={{
      width:'80px',height:'80px',borderRadius:'50%',margin:'0 auto 16px',
      background:G.greenLight,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'36px',
    }}>{icon}</div>
    <p style={{fontSize:'15px',fontWeight:'500',color:G.slate}}>{text}</p>
  </div>
);

/* ─── Doctor Card ─── */
const DoctorCard = ({ doc, onToggle, onDelete }) => (
  <div className="ad-card-hover" style={{
    background:G.white,borderRadius:'18px',border:`1px solid ${G.border}`,
    overflow:'hidden',boxShadow:G.shadow,
  }}>
    <div style={{height:'5px',background:doc.available
      ? `linear-gradient(90deg,${G.green},${G.greenMid})`
      : 'linear-gradient(90deg,#ef4444,#f87171)',
      transition:'background .3s'}}/>
    <div style={{padding:'22px'}}>
      <div style={{display:'flex',alignItems:'center',gap:'14px',marginBottom:'16px'}}>
        <div style={{
          width:'60px',height:'60px',borderRadius:'16px',flexShrink:0,
          background:G.greenLight,display:'flex',alignItems:'center',
          justifyContent:'center',fontSize:'28px',overflow:'hidden',
          border:`2px solid ${G.border}`,
        }}>
          {doc.image
            ? <img src={imgUrl(doc.image)} style={{width:'100%',height:'100%',objectFit:'cover'}} alt={doc.name}
                onError={e=>{e.target.style.display='none';e.target.parentNode.textContent='👨‍⚕️';}}/>
            : <i className="fas fa-user-doctor" style={{fontSize:'22px',color:'#4a7c59'}}></i>}
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontWeight:'700',color:G.navy,fontSize:'14px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
            Dr. {doc.name}
          </div>
          <div style={{color:G.green,fontSize:'12px',fontWeight:'600',marginTop:'2px'}}>{doc.speciality}</div>
          <div style={{color:G.muted,fontSize:'11px',marginTop:'2px'}}>{doc.degree} · {doc.experience}</div>
        </div>
      </div>
      <div style={{
        display:'flex',justifyContent:'space-between',alignItems:'center',
        padding:'10px 14px',background:G.greenPale,borderRadius:'10px',
        border:`1px solid ${G.border}`,marginBottom:'14px',
      }}>
        <span style={{fontSize:'12px',color:G.slate}}>Consultation Fee</span>
        <span style={{fontWeight:'800',color:G.navy,fontSize:'15px'}}>₹{doc.fees}</span>
      </div>
      <div style={{display:'flex',gap:'10px'}}>
        <button onClick={onToggle} style={{
          flex:1,padding:'9px 12px',borderRadius:'10px',border:'none',cursor:'pointer',
          fontSize:'12px',fontWeight:'700',transition:'all .2s',fontFamily:'inherit',
          background:doc.available ? G.greenLight : '#fef2f2',
          color:doc.available ? G.green : G.danger,
        }}>{doc.available ? 'Available' : 'Unavailable'}</button>
        <button onClick={onDelete} style={{
          padding:'9px 14px',borderRadius:'10px',border:`1px solid #fecaca`,
          background:'#fef2f2',color:G.danger,cursor:'pointer',fontSize:'14px',
          transition:'all .2s',fontFamily:'inherit',
        }}
          onMouseEnter={e=>e.currentTarget.style.background='#fee2e2'}
          onMouseLeave={e=>e.currentTarget.style.background='#fef2f2'}
        >🗑️</button>
      </div>
    </div>
  </div>
);

/* ─── User Card ─── */
const UserCard = ({ user: u, onDelete }) => {
  const palette = [G.green,G.greenDark,'#8b5cf6','#f59e0b','#ec4899','#0ea5e9'];
  const color = palette[(u.name?.charCodeAt(0) || 0) % palette.length];
  const initials = u.name?.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase() || '?';
  return (
    <div className="ad-card-hover" style={{
      background:G.white,borderRadius:'16px',border:`1px solid ${G.border}`,
      padding:'18px 20px',display:'flex',alignItems:'center',gap:'14px',boxShadow:G.shadow,
    }}>
      <div style={{
        width:'46px',height:'46px',borderRadius:'13px',flexShrink:0,
        background:color,display:'flex',alignItems:'center',
        justifyContent:'center',color:G.white,fontWeight:'700',fontSize:'16px',
      }}>{initials}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontWeight:'700',color:G.navy,fontSize:'14px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{u.name}</div>
        <div style={{color:G.muted,fontSize:'12px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{u.email}</div>
        <div style={{fontSize:'11px',color:G.muted,marginTop:'2px'}}>{u.gender} · {u.phone||'No phone'}</div>
      </div>
      <button onClick={onDelete} style={{
        padding:'7px 10px',borderRadius:'8px',border:`1px solid #fecaca`,
        background:'#fef2f2',color:G.danger,cursor:'pointer',fontSize:'13px',flexShrink:0,fontFamily:'inherit',
      }}>🗑️</button>
    </div>
  );
};

/* ═══════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════ */
const AdminDashboard = () => {
  // Add backendUrl here
  const { adminToken, adminLogout, backendUrl } = useApp(); 
  const navigate = useNavigate();

  /* ── Responsive state ── */
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 900);
  const [sidebarOpen, setSidebarOpen]     = useState(true);   // desktop collapse
  const [mobileSidebar, setMobileSidebar] = useState(false);  // mobile drawer

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* Close mobile sidebar on route/tab change */
  const closeMobile = useCallback(() => setMobileSidebar(false), []);

  const [tab, setTab]                       = useState('dashboard');
  const [stats, setStats]                   = useState({ totalDoctors:0, totalUsers:0, totalAppointments:0, pendingCancelRequests:0 });
  const [latestApts, setLatestApts]         = useState([]);
  const [doctors, setDoctors]               = useState([]);
  const [appointments, setAppointments]     = useState([]);
  const [cancelRequests, setCancelRequests] = useState([]);
  const [users, setUsers]                   = useState([]);
  const [confirm, setConfirm]               = useState(null);
  const [search, setSearch]                 = useState('');
  const [loading, setLoading]               = useState(false);
  const [contacts, setContacts]             = useState([]);
  const [pendingDoctors, setPendingDoctors]   = useState([]);
  const [addDocForm, setAddDocForm]         = useState({
    name:'',email:'',password:'',speciality:'',degree:'',experience:'',about:'',fees:'',address:'',
  });
  const [docImage, setDocImage]   = useState(null);
  const [addingDoc, setAddingDoc] = useState(false);

  const H = { admintoken: adminToken };

  useEffect(() => {
    if (!adminToken) { navigate('/admin'); return; }
    fetchDashboard();
  }, [adminToken]);

  useEffect(() => {
    setSearch('');
    if      (tab==='doctors')          fetchDoctors();
    else if (tab==='appointments')     fetchAppointments();
    else if (tab==='users')            fetchUsers();
    else if (tab==='contacts')         fetchContacts();
    else if (tab==='cancel-requests')  fetchCancelRequests();
    else if (tab==='dashboard')        fetchDashboard();
  }, [tab]);

const askDelete = (message, onConfirm) => setConfirm({ message, onConfirm });

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      // Updated path
      const { data } = await axios.get(`${backendUrl}/admin/dashboard`, { headers:H });
      if (data.success) { setStats(data.stats); setLatestApts(data.latestAppointments||[]); }
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backendUrl}/admin/doctors`, { headers:H });
      if (data.success) setDoctors(data.doctors);
    } catch { toast.error('Failed to load doctors'); }
    finally { setLoading(false); }
  };

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backendUrl}/admin/appointments`, { headers:H });
      if (data.success) setAppointments(data.appointments);
    } catch { toast.error('Failed to load appointments'); }
    finally { setLoading(false); }
  };

  const fetchCancelRequests = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backendUrl}/admin/cancel-requests`, { headers:H });
      if (data.success) setCancelRequests(data.requests);
    } catch { toast.error('Failed to load cancel requests'); }
    finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backendUrl}/admin/users`, { headers:H });
      if (data.success) setUsers(data.users);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backendUrl}/contact`, { headers:H });
      if (data.success) setContacts(data.messages);
    } catch { toast.error('Failed to load messages'); }
    finally { setLoading(false); }
  };

  const fetchPendingDoctors = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backendUrl}/admin/pending-doctors`, { headers:H });
      if (data.success) setPendingDoctors(data.doctors);
    } catch { toast.error('Failed to load pending doctors'); }
    finally { setLoading(false); }
  };

  const approveDoctor = async (id) => {
    try {
      await axios.put(`${backendUrl}/admin/doctors/${id}/approve`, {}, { headers:H });
      toast.success('Doctor approved! They can now log in.');
      fetchPendingDoctors(); fetchDoctors(); fetchDashboard();
    } catch { toast.error('Failed to approve doctor'); }
  };

  const rejectDoctor = (id) => askDelete(
    'This will permanently delete this pending doctor registration.',
    async () => {
      setConfirm(null);
      try {
        await axios.delete(`${backendUrl}/admin/doctors/${id}`, { headers:H });
        toast.success('Pending doctor removed'); fetchPendingDoctors();
      } catch { toast.error('Failed to reject'); }
    }
  );

  const toggleAvailability = async (id) => {
    try {
      await axios.put(`${backendUrl}/admin/doctors/${id}/availability`, {}, { headers:H });
      toast.success('Availability updated!');
      fetchDoctors();
    } catch { toast.error('Failed to update'); }
  };

  const deleteDoctor = (id) => askDelete(
    'This will permanently remove the doctor account and cancel all their pending appointments.',
    async () => {
      setConfirm(null);
      try {
        await axios.delete(`${backendUrl}/admin/doctors/${id}`, { headers:H });
        toast.success('Doctor removed'); fetchDoctors();
      } catch { toast.error('Failed to delete doctor'); }
    }
  );

  const deleteUser = (id) => askDelete(
    'This will permanently delete the user account.',
    async () => {
      setConfirm(null);
      try {
        await axios.delete(`${backendUrl}/admin/users/${id}`, { headers:H });
        toast.success('User removed'); fetchUsers();
      } catch { toast.error('Failed to delete user'); }
    }
  );

  const cancelAppointment = (id) => askDelete(
    "Cancel this appointment and free the doctor's slot?",
    async () => {
      setConfirm(null);
      try {
        await axios.put(`${backendUrl}/admin/appointments/${id}/cancel`, {}, { headers:H });
        toast.success('Appointment cancelled'); fetchAppointments();
      } catch { toast.error('Failed to cancel'); }
    }
  );

  const approveCancelRequest = async (id) => {
    try {
      await axios.put(`${backendUrl}/admin/cancel-requests/${id}/approve`, {}, { headers:H });
      toast.success('✅ Cancel request approved');
      fetchCancelRequests(); fetchDashboard();
    } catch { toast.error('Failed to approve'); }
  };

  const rejectCancelRequest = async (id) => {
    try {
      await axios.put(`${backendUrl}/admin/cancel-requests/${id}/reject`, {}, { headers:H });
      toast.success('❌ Cancel request rejected');
      fetchCancelRequests(); fetchDashboard();
    } catch { toast.error('Failed to reject'); }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setAddingDoc(true);
    try {
      const fd = new FormData();
      Object.entries(addDocForm).forEach(([k,v]) => { if(k!=='address') fd.append(k,v); });
      if (docImage) fd.append('image', docImage);
      fd.append('address', JSON.stringify({ line1:addDocForm.address, line2:'' }));
      const { data } = await axios.post(`${backendUrl}/admin/add-doctor`, fd, {
        headers:{...H,'Content-Type':'multipart/form-data'},
      });
      if (data.success) {
        toast.success('Doctor added!');
        setAddDocForm({name:'',email:'',password:'',speciality:'',degree:'',experience:'',about:'',fees:'',address:''});
        setDocImage(null); setTab('doctors');
      } else toast.error(data.message);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add doctor'); }
    finally { setAddingDoc(false); }
  };

  /* Filtered lists */
  const fDoctors = doctors.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.speciality?.toLowerCase().includes(search.toLowerCase())
  );
  const fUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );
  const fApts = appointments.filter(a =>
    a.userData?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.docData?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const pendingCount = stats.pendingCancelRequests || 0;
  const pendingDoctorCount = pendingDoctors.length;
  const navItems = [
    { id:'dashboard',       label:'Overview',       fa:'fa-chart-pie' },
    { id:'doctors',         label:'Doctors',         fa:'fa-user-doctor' },
    { id:'add-doctor',      label:'Add Doctor',      fa:'fa-user-plus' },
    { id:'appointments',    label:'Appointments',    fa:'fa-calendar-check' },
    { id:'cancel-requests', label:'Cancel Requests', fa:'fa-bell', badge: pendingCount },
    { id:'pending-doctors', label:'Pending Doctors', fa:'fa-clock', badge: pendingDoctorCount },
    { id:'users',           label:'Users',           fa:'fa-users' },
    { id:'contacts',        label:'Messages',        fa:'fa-envelope' },
  ];

  /* ── Layout calculations (JS-controlled, no CSS override fights) ── */
  const SIDEBAR_W = isMobile ? '260px' : sidebarOpen ? '260px' : '72px';
  const MAIN_ML   = isMobile ? '0px' : sidebarOpen ? '260px' : '72px';

  const inp = {
    width:'100%',padding:'12px 16px',borderRadius:'10px',
    border:`1.5px solid ${G.border}`,fontSize:'14px',
    outline:'none',boxSizing:'border-box',
    background:G.white,color:G.navy,fontFamily:'inherit',
    transition:'border-color .2s, box-shadow .2s',
  };
  const card = {
    background:G.white,borderRadius:'18px',
    border:`1px solid ${G.border}`,padding:'24px',boxShadow:G.shadow,
  };

  const tabChange = (id) => { setTab(id); closeMobile(); };

  return (
    <div style={{display:'flex',minHeight:'100vh',fontFamily:'"DM Sans",sans-serif',background:G.cream}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-track{background:${G.cream}}
        ::-webkit-scrollbar-thumb{background:${G.greenMid};border-radius:99px}

        @keyframes slideBar{0%{transform:translateX(-200%)}100%{transform:translateX(600%)}}
        @keyframes fadeSlideIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes modalIn{from{opacity:0;transform:scale(0.92) translateY(20px)}to{opacity:1;transform:scale(1) translateY(0)}}
        .page-fade{animation:fadeSlideIn .4s cubic-bezier(0.22,1,0.36,1) both}

        .ad-card-hover{transition:transform .25s cubic-bezier(0.22,1,0.36,1),box-shadow .25s ease}
        .ad-card-hover:hover{transform:translateY(-4px);box-shadow:${G.shadowLg}}

        .admin-nav-btn{
          width:100%;padding:11px 13px;border-radius:11px;border:none;
          margin-bottom:3px;cursor:pointer;font-size:14px;
          display:flex;align-items:center;gap:12px;transition:all .18s;
          background:transparent;color:rgba(255,255,255,0.6);
          font-family:'DM Sans',sans-serif;font-weight:500;
          border-left:3px solid transparent;text-align:left;
        }
        .admin-nav-btn:hover{background:rgba(255,255,255,.08);color:#fff}
        .admin-nav-btn.active{
          background:rgba(200,168,75,.15);color:${G.accent};
          border-left:3px solid ${G.accent};font-weight:700;
        }
        .admin-input:focus{
          border-color:${G.green} !important;
          box-shadow:0 0 0 3px rgba(74,124,89,.12) !important;
        }
        @media(max-width:600px){
          .ad-stats-grid{grid-template-columns:1fr 1fr !important}
          .ad-doc-grid{grid-template-columns:1fr !important}
          .ad-users-grid{grid-template-columns:1fr !important}
          .ad-form-grid{grid-template-columns:1fr !important}
        }
        @media(max-width:380px){
          .ad-stats-grid{grid-template-columns:1fr !important}
        }
      `}</style>

      <ToastContainer position="top-right" autoClose={3000}/>
      {confirm && <ConfirmModal message={confirm.message} onConfirm={confirm.onConfirm} onCancel={()=>setConfirm(null)}/>}

      {/* ── Mobile overlay (NO blur — just dark tint) ── */}
      {isMobile && mobileSidebar && (
        <div
          onClick={closeMobile}
          style={{
            position:'fixed',inset:0,
            background:'rgba(13,35,24,0.55)',  /* solid tint, no backdropFilter */
            zIndex:48,
          }}
        />
      )}

      {/* ═══ SIDEBAR ═══ */}
      <aside style={{
        width:'260px',
        background:`linear-gradient(180deg,${G.navy} 0%,${G.greenDark} 100%)`,
        display:'flex',flexDirection:'column',
        position:'fixed',top:0,left:0,height:'100vh',zIndex:50,
        overflowY:'auto',overflowX:'hidden',
        boxShadow:'4px 0 32px rgba(13,35,24,.25)',
        /* JS-controlled transform for mobile drawer */
        transform: isMobile ? (mobileSidebar ? 'translateX(0)' : 'translateX(-100%)') : 'translateX(0)',
        transition:'transform .28s cubic-bezier(0.22,1,0.36,1)',
      }}>
        {/* Logo */}
        <div style={{
          padding:'22px 20px',
          borderBottom:'1px solid rgba(255,255,255,.08)',
          display:'flex',alignItems:'center',justifyContent:'space-between',
          minHeight:'76px',flexShrink:0,
        }}>
          <div style={{display:'flex',alignItems:'center',gap:'11px'}}>
            <div style={{
              width:'38px',height:'38px',
              background:`linear-gradient(135deg,${G.green},${G.greenDark})`,
              borderRadius:'11px',display:'flex',alignItems:'center',
              justifyContent:'center',fontSize:'18px',flexShrink:0,
              boxShadow:'0 4px 12px rgba(0,0,0,.25)',
}}><i className="fas fa-hospital-user" style={{color:'#fff',fontSize:'16px'}}></i></div>
            <div>
              <div style={{color:G.white,fontSize:'13.5px',fontWeight:'700',lineHeight:1.2}}>Admin Panel</div>
              <div style={{color:'rgba(255,255,255,.4)',fontSize:'11px',marginTop:'1px'}}>Genx Nursing Home</div>
            </div>
          </div>
          {/* Close button — only show on mobile */}
          {isMobile && (
            <button onClick={closeMobile} style={{
              background:'rgba(255,255,255,.08)',border:'none',color:'rgba(255,255,255,.7)',
              width:'30px',height:'30px',borderRadius:'8px',cursor:'pointer',
              display:'flex',alignItems:'center',justifyContent:'center',fontSize:'16px',flexShrink:0,
            }}>✕</button>
          )}
          {/* Collapse button — only on desktop */}
          {!isMobile && (
            <button onClick={()=>setSidebarOpen(o=>!o)} style={{
              background:'rgba(255,255,255,.07)',border:'none',color:'rgba(255,255,255,.6)',
              width:'30px',height:'30px',borderRadius:'8px',cursor:'pointer',
              display:'flex',alignItems:'center',justifyContent:'center',fontSize:'13px',flexShrink:0,
            }}>{sidebarOpen?'◀':'▶'}</button>
          )}
        </div>

        {/* Nav */}
        <nav style={{flex:1,padding:'14px 10px'}}>
          {navItems.map(item => {
            const active = tab === item.id;
            return (
              <button key={item.id} onClick={()=>tabChange(item.id)}
                className={`admin-nav-btn${active?' active':''}`}
              >
                <span style={{fontSize:'17px',flexShrink:0,position:'relative'}}>
                  <i className={`fas ${item.fa}`} style={{fontSize:'15px'}}></i>
                  {item.badge > 0 && (
                    <span style={{
                      position:'absolute',top:'-5px',right:'-7px',
                      background:G.danger,color:G.white,borderRadius:'99px',
                      fontSize:'9px',fontWeight:'800',width:'15px',height:'15px',
                      display:'flex',alignItems:'center',justifyContent:'center',
                    }}>{item.badge > 9 ? '9+' : item.badge}</span>
                  )}
                </span>
                <span style={{display:'flex',alignItems:'center',gap:'6px',flex:1,fontSize:'13.5px'}}>
                  {item.label}
                  {item.badge > 0 && (
                    <span style={{
                      marginLeft:'auto',background:G.danger,color:G.white,
                      borderRadius:'99px',fontSize:'10px',fontWeight:'800',padding:'1px 7px',
                    }}>{item.badge}</span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div style={{padding:'10px 10px 18px',borderTop:'1px solid rgba(255,255,255,.07)',flexShrink:0}}>
          <button onClick={()=>{adminLogout();navigate('/admin');}} style={{
            width:'100%',padding:'11px 13px',borderRadius:'11px',border:'none',
            background:'rgba(239,68,68,.12)',color:'#fca5a5',
            fontSize:'13.5px',fontWeight:'600',cursor:'pointer',
            display:'flex',alignItems:'center',gap:'12px',fontFamily:'inherit',
            transition:'background .18s',
          }}
            onMouseEnter={e=>e.currentTarget.style.background='rgba(239,68,68,.22)'}
            onMouseLeave={e=>e.currentTarget.style.background='rgba(239,68,68,.12)'}
          >
            <span style={{fontSize:'16px'}}>⎋</span> Logout
          </button>
        </div>
      </aside>

      {/* ═══ MAIN CONTENT ═══ */}
      <main style={{
        marginLeft: MAIN_ML,
        flex:1,
        padding: isMobile ? '12px' : 'clamp(16px,2.5vw,28px) clamp(16px,2.5vw,32px)',
        transition:'margin-left .25s ease',
        minHeight:'100vh',
        width: isMobile ? '100%' : `calc(100% - ${MAIN_ML})`,
        boxSizing:'border-box',
        minWidth:0,
      }}>

        {/* ── Top bar ── */}
        <div style={{
          display:'flex',justifyContent:'space-between',alignItems:'center',
          marginBottom:'24px',flexWrap:'wrap',gap:'12px',
        }}>
          <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
            {/* Hamburger — only on mobile */}
            {isMobile && (
              <button onClick={()=>setMobileSidebar(true)} style={{
                padding:'9px 12px',borderRadius:'10px',border:`1.5px solid ${G.border}`,
                background:G.white,fontSize:'18px',cursor:'pointer',color:G.navy,
                boxShadow:G.shadow,flexShrink:0,lineHeight:1,
              }}>☰</button>
            )}
            <div>
              <h1 style={{fontSize: isMobile ? '18px' : '22px',fontWeight:'800',color:G.navy,margin:0}}>
                {tab==='dashboard'       && 'Dashboard Overview'}
                {tab==='doctors'         && `Doctors (${doctors.length})`}
                {tab==='add-doctor'      && 'Add New Doctor'}
                {tab==='appointments'    && `Appointments (${appointments.length})`}
                {tab==='cancel-requests' && `Cancel Requests (${cancelRequests.length})`}
                {tab==='users'           && `Users (${users.length})`}
                {tab==='contacts'        && `Contact Messages (${contacts.length})`}
                {tab==='pending-doctors'  && `Pending Doctor Approvals (${pendingDoctors.length})`}
              </h1>
              <p style={{margin:'3px 0 0',color:G.muted,fontSize:'12px'}}>
                {new Date().toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
              </p>
            </div>
          </div>
          {['doctors','users','appointments'].includes(tab) && (
            <div style={{position:'relative',width: isMobile ? '100%' : 'auto'}}>
              <span style={{
                position:'absolute',left:'13px',top:'50%',transform:'translateY(-50%)',
                fontSize:'14px',pointerEvents:'none',
              }}>🔍</span>
              <input
                className="admin-input"
                placeholder={`Search ${tab}...`}
                value={search}
                onChange={e=>setSearch(e.target.value)}
                style={{...inp,paddingLeft:'40px',width: isMobile ? '100%' : '220px'}}
              />
            </div>
          )}
        </div>

        {/* Loading bar */}
        {loading && (
          <div style={{marginBottom:'20px',height:'3px',background:G.greenLight,borderRadius:'99px',overflow:'hidden'}}>
            <div style={{
              height:'100%',width:'40%',
              background:`linear-gradient(90deg,${G.green},${G.greenMid})`,
              borderRadius:'99px',animation:'slideBar 1s ease-in-out infinite',
            }}/>
          </div>
        )}

        {/* ══════════ DASHBOARD ══════════ */}
        {tab==='dashboard' && (
          <div className="page-fade">
            <div className="ad-stats-grid" style={{
              display:'grid',
              gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',
              gap:'14px',marginBottom:'24px',
            }}>
              {[
                { label:'Total Doctors',        value:stats.totalDoctors,             fa:'fa-user-doctor', accent:G.green,    bg:G.greenLight, sub:'Registered physicians' },
                { label:'Total Patients',        value:stats.totalUsers,               fa:'fa-users',       accent:'#3b82f6',  bg:'#eff6ff',    sub:'Registered patients' },
                { label:'Total Appointments',    value:stats.totalAppointments,        fa:'fa-calendar',    accent:G.accent,   bg:'#fffbeb',    sub:'All time bookings' },
                { label:'Pending Cancellations', value:stats.pendingCancelRequests||0, fa:'fa-bell',        accent:G.danger,   bg:'#fef2f2',    sub:'Awaiting review',
                  onClick:()=>setTab('cancel-requests') },
              ].map(s=>(
                <div key={s.label} onClick={s.onClick} className="ad-card-hover" style={{
                  ...card,display:'flex',alignItems:'center',gap:'14px',
                  borderTop:`4px solid ${s.accent}`,cursor:s.onClick?'pointer':'default',
                }}>
                  <div style={{
                    width:'50px',height:'50px',background:s.bg,borderRadius:'14px',
                    display:'flex',alignItems:'center',justifyContent:'center',
                    fontSize:'22px',flexShrink:0,
                  }}><i className={`fas ${s.fa}`} style={{fontSize:'20px',color:s.accent}}></i></div>
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:'28px',fontWeight:'800',color:s.accent,lineHeight:1}}>{s.value}</div>
                    <div style={{fontWeight:'700',color:G.navy,fontSize:'11.5px',marginTop:'3px'}}>{s.label}</div>
                    <div style={{color:G.muted,fontSize:'10.5px',marginTop:'1px'}}>{s.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Latest Appointments */}
            <div style={card}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'18px'}}>
                <h3 style={{fontSize:'15px',fontWeight:'700',color:G.navy,margin:0}}>Latest Appointments</h3>
                <button onClick={()=>setTab('appointments')} style={{
                  background:'none',border:'none',color:G.green,fontSize:'13px',
                  fontWeight:'700',cursor:'pointer',fontFamily:'inherit',
                }}>View all →</button>
              </div>
              {latestApts.length===0 ? <EmptyState icon="📅" text="No appointments yet"/> : (
                <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
                  {latestApts.map(apt=>{
                    const di = imgUrl(apt.docData?.image);
                    return (
                      <div key={apt._id} style={{
                        padding:'12px 14px',borderRadius:'12px',
                        background:G.greenPale,border:`1px solid ${G.border}`,
                      }}>
                        <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'8px'}}>
                          <div style={{
                            width:'38px',height:'38px',borderRadius:'10px',flexShrink:0,
                            background:G.greenLight,display:'flex',alignItems:'center',
                            justifyContent:'center',fontSize:'16px',overflow:'hidden',
                            border:`1.5px solid ${G.border}`,
                          }}>
                            {di ? <img src={di} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}}
                              onError={e=>{e.target.style.display='none';e.target.parentNode.textContent='👨‍⚕️';}}/>
                            : '👨‍⚕️'}
                          </div>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{fontWeight:'700',color:G.navy,fontSize:'13px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{apt.userData?.name||'Patient'}</div>
                            <div style={{color:G.green,fontSize:'11.5px',fontWeight:'600',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>Dr. {apt.docData?.name} · {apt.docData?.speciality}</div>
                          </div>
                          <Badge cancelled={apt.cancelled} isCompleted={apt.isCompleted} cancelPending={apt.cancelRequest?.status==='pending'}/>
                        </div>
                        <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
                          {[
                            {icon:'📅',v:apt.slotDate?.split('_').reverse().join('-')},
                            {icon:'🕐',v:apt.slotTime},
                            {icon:'💰',v:`₹${apt.amount}`},
                          ].map(({icon,v},i)=>(
                            <span key={i} style={{fontSize:'11.5px',color:G.slate,background:G.white,padding:'3px 9px',borderRadius:'6px',border:`1px solid ${G.border}`}}>
                              {icon} {v}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══════════ DOCTORS ══════════ */}
        {tab==='doctors' && (
          <div className="page-fade">
            <div style={{display:'flex',justifyContent:'flex-end',marginBottom:'18px'}}>
              <button onClick={()=>setTab('add-doctor')} style={{
                padding:'11px 22px',borderRadius:'11px',border:'none',
                background:`linear-gradient(135deg,${G.green},${G.greenDark})`,
                color:G.white,fontSize:'14px',fontWeight:'700',cursor:'pointer',
                boxShadow:`0 4px 16px rgba(74,124,89,.35)`,fontFamily:'inherit',
              }}>+ Add Doctor</button>
            </div>
            {fDoctors.length===0
              ? <div style={card}><EmptyState icon="👨‍⚕️" text={search?'No doctors match':'No doctors yet'}/></div>
              : <div className="ad-doc-grid" style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(270px,1fr))',gap:'16px'}}>
                  {fDoctors.map(doc=>(
                    <DoctorCard key={doc._id} doc={doc}
                      onToggle={()=>toggleAvailability(doc._id)}
                      onDelete={()=>deleteDoctor(doc._id)}
                    />
                  ))}
                </div>
            }
          </div>
        )}

        {/* ══════════ ADD DOCTOR ══════════ */}
        {tab==='add-doctor' && (
          <div className="page-fade" style={{maxWidth:'820px'}}>
            <div style={card}>
              <h2 style={{fontSize:'17px',fontWeight:'700',color:G.navy,margin:'0 0 24px',paddingBottom:'16px',borderBottom:`1px solid ${G.border}`}}>
                🩺 New Doctor Registration
              </h2>
              <form onSubmit={handleAddDoctor}>
                <div style={{textAlign:'center',marginBottom:'28px'}}>
                  <label htmlFor="docImg" style={{cursor:'pointer',display:'inline-block'}}>
                    <div style={{
                      width:'100px',height:'100px',borderRadius:'50%',margin:'0 auto',
                      border:`2.5px dashed ${G.green}`,
                      background:docImage?'transparent':G.greenPale,
                      display:'flex',alignItems:'center',justifyContent:'center',
                      overflow:'hidden',fontSize:'38px',
                    }}>
                      {docImage
                        ? <img src={URL.createObjectURL(docImage)} style={{width:'100%',height:'100%',objectFit:'cover'}} alt="preview"/>
                        : '📷'}
                    </div>
                    <p style={{color:G.green,fontSize:'12px',marginTop:'8px',fontWeight:'600'}}>Upload Doctor Photo</p>
                  </label>
                  <input id="docImg" type="file" accept="image/*" onChange={e=>setDocImage(e.target.files[0])} style={{display:'none'}}/>
                </div>
                <div className="ad-form-grid" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px'}}>
                  {[
                    {k:'name',       p:"Doctor's Full Name",        t:'text',    r:true},
                    {k:'email',      p:"Doctor's Email",             t:'email',   r:true},
                    {k:'password',   p:'Set Password',               t:'password',r:true},
                    {k:'fees',       p:'Consultation Fee (₹)',       t:'number',  r:true},
                    {k:'degree',     p:'Degree (e.g. MBBS, MD)',     t:'text',    r:true},
                    {k:'experience', p:'Experience (e.g. 5 Years)', t:'text',    r:true},
                    {k:'address',    p:'Clinic Address',             t:'text',    r:false},
                  ].map(({k,p,t,r})=>(
                    <input key={k} type={t} placeholder={p} value={addDocForm[k]}
                      onChange={e=>setAddDocForm({...addDocForm,[k]:e.target.value})}
                      required={r} className="admin-input" style={inp}
                    />
                  ))}
                  <select value={addDocForm.speciality}
                    onChange={e=>setAddDocForm({...addDocForm,speciality:e.target.value})}
                    required className="admin-input" style={inp}
                  >
                    <option value="">Select Speciality</option>
                    {['General physician','Gynecologist','Dermatologist','Pediatricians',
                      'Neurologist','Gastroenterologist','Dentist','Cardiologist','Orthopedic'].map(s=>(
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <textarea placeholder="About Doctor (qualifications, expertise...)"
                    value={addDocForm.about}
                    onChange={e=>setAddDocForm({...addDocForm,about:e.target.value})}
                    required rows={4} className="admin-input"
                    style={{...inp,gridColumn:'1 / -1',resize:'vertical'}}
                  />
                </div>
                <div style={{marginTop:'20px',display:'flex',gap:'12px',flexWrap:'wrap'}}>
                  <button type="submit" disabled={addingDoc} style={{
                    padding:'13px 36px',borderRadius:'11px',border:'none',
                    background:`linear-gradient(135deg,${G.green},${G.greenDark})`,
                    color:G.white,fontSize:'14px',fontWeight:'700',
                    cursor:addingDoc?'not-allowed':'pointer',opacity:addingDoc?.7:1,
                    fontFamily:'inherit',
                  }}>{addingDoc?'⏳ Adding…':'+ Add Doctor'}</button>
                  <button type="button" onClick={()=>setTab('doctors')} style={{
                    padding:'13px 28px',borderRadius:'11px',
                    border:`2px solid ${G.border}`,background:G.white,
                    color:G.muted,fontSize:'14px',fontWeight:'600',
                    cursor:'pointer',fontFamily:'inherit',
                  }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ══════════ APPOINTMENTS ══════════ */}
        {tab==='appointments' && (
          <div className="page-fade">
            {fApts.length===0
              ? <div style={card}><EmptyState icon="📅" text={search?'No appointments match':'No appointments yet'}/></div>
              : <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                  {fApts.map((apt,i)=>{
                    const di = imgUrl(apt.docData?.image);
                    return (
                      <div key={apt._id} className="ad-card-hover" style={{
                        ...card,padding:'18px 20px',
                        borderLeft:`4px solid ${G.green}`,
                      }}>
                        {/* Serial + status */}
                        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'12px',flexWrap:'wrap',gap:'8px'}}>
                          <span style={{
                            fontSize:'11px',color:G.muted,fontWeight:'700',
                            background:G.greenPale,padding:'3px 11px',borderRadius:'99px',
                            border:`1px solid ${G.border}`,
                          }}>#{i+1}</span>
                          <Badge cancelled={apt.cancelled} isCompleted={apt.isCompleted} cancelPending={apt.cancelRequest?.status==='pending'}/>
                        </div>
                        {/* Doctor + patient */}
                        <div style={{display:'flex',gap:'12px',alignItems:'center',marginBottom:'12px'}}>
                          <div style={{
                            width:'52px',height:'52px',borderRadius:'14px',flexShrink:0,
                            background:G.greenLight,display:'flex',alignItems:'center',
                            justifyContent:'center',fontSize:'22px',overflow:'hidden',
                            border:`2px solid ${G.border}`,
                          }}>
                            {di
                              ? <img src={di} alt={apt.docData?.name} style={{width:'100%',height:'100%',objectFit:'cover'}}
                                  onError={e=>{e.target.style.display='none';e.target.parentNode.textContent='👨‍⚕️';}}/>
                              : '👨‍⚕️'}
                          </div>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{fontWeight:'700',color:G.navy,fontSize:'14px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{apt.userData?.name||'Patient'}</div>
                            <div style={{color:G.green,fontWeight:'600',fontSize:'12px',marginTop:'2px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
                              Dr. {apt.docData?.name||'—'} · {apt.docData?.speciality||'—'}
                            </div>
                          </div>
                        </div>
                        {/* Info pills */}
                        <div style={{display:'flex',flexWrap:'wrap',gap:'8px',marginBottom:(!apt.cancelled&&!apt.isCompleted)?'12px':'0'}}>
                          {[
                            {icon:'📅',label:'Date',val:apt.slotDate?.split('_').reverse().join('-')||'—'},
                            {icon:'🕐',label:'Time',val:apt.slotTime||'—'},
                            {icon:'💰',label:'Fee', val:`₹${apt.amount}`},
                          ].map(({icon,label,val})=>(
                            <div key={label} style={{
                              display:'flex',alignItems:'center',gap:'7px',
                              background:G.greenPale,border:`1px solid ${G.border}`,
                              borderRadius:'10px',padding:'7px 12px',
                            }}>
                              <span style={{fontSize:'13px'}}>{icon}</span>
                              <div>
                                <div style={{fontSize:'9.5px',color:G.muted,fontWeight:'700',textTransform:'uppercase',letterSpacing:'.5px'}}>{label}</div>
                                <div style={{fontSize:'12.5px',color:G.navy,fontWeight:'700'}}>{val}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                        {/* Cancel button */}
                        {!apt.cancelled && !apt.isCompleted && (
                          <button onClick={()=>cancelAppointment(apt._id)} style={{
                            padding:'8px 20px',borderRadius:'9px',
                            border:`1.5px solid #fca5a5`,background:'#fef2f2',
                            color:G.danger,fontSize:'12.5px',fontWeight:'700',
                            cursor:'pointer',fontFamily:'inherit',
                          }}>❌ Cancel Appointment</button>
                        )}
                      </div>
                    );
                  })}
                </div>
            }
          </div>
        )}

        {/* ══════════ CANCEL REQUESTS ══════════ */}
        {tab==='cancel-requests' && (
          <div className="page-fade">
            {cancelRequests.length === 0 ? (
              <div style={{...card,textAlign:'center',padding:'64px 24px'}}>
                <div style={{
                  width:'80px',height:'80px',borderRadius:'50%',margin:'0 auto 20px',
                  background:G.greenLight,display:'flex',alignItems:'center',
                  justifyContent:'center',fontSize:'36px',border:`2px solid ${G.border}`,
                }}>✅</div>
                <h3 style={{fontSize:'18px',fontWeight:'700',color:G.navy,marginBottom:'8px',fontFamily:'inherit'}}>No Pending Requests</h3>
                <p style={{color:G.muted}}>All cancellation requests have been resolved.</p>
              </div>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                {cancelRequests.map(apt=>{
                  const di = imgUrl(apt.docData?.image);
                  return (
                    <div key={apt._id} className="ad-card-hover" style={{...card,borderLeft:`4px solid ${G.accent}`}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:'14px'}}>
                        <div style={{display:'flex',gap:'14px',alignItems:'flex-start',flex:1,minWidth:0}}>
                          <div style={{
                            width:'52px',height:'52px',borderRadius:'14px',
                            background:G.greenLight,display:'flex',alignItems:'center',
                            justifyContent:'center',fontSize:'22px',flexShrink:0,
                            overflow:'hidden',border:`2px solid ${G.border}`,
                          }}>
                            {di
                              ? <img src={di} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'12px'}}
                                  onError={e=>{e.target.style.display='none';e.target.parentNode.textContent='👨‍⚕️';}}/>
                              : '👨‍⚕️'}
                          </div>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{fontWeight:'700',color:G.navy,fontSize:'15px',marginBottom:'2px'}}>{apt.userData?.name||'Patient'}</div>
                            <div style={{color:G.green,fontWeight:'600',fontSize:'12.5px'}}>Dr. {apt.docData?.name} — {apt.docData?.speciality}</div>
                            <div style={{display:'flex',gap:'8px',marginTop:'10px',flexWrap:'wrap'}}>
                              {[
                                {l:'Date',v:apt.slotDate?.split('_').reverse().join('-')},
                                {l:'Time',v:apt.slotTime},
                                {l:'Fee', v:`₹${apt.amount}`},
                              ].map(({l,v})=>(
                                <div key={l} style={{background:G.greenPale,padding:'4px 10px',borderRadius:'7px',border:`1px solid ${G.border}`}}>
                                  <div style={{fontSize:'9.5px',color:G.muted,fontWeight:'700',textTransform:'uppercase'}}>{l}</div>
                                  <div style={{fontSize:'12px',color:G.navy,fontWeight:'700'}}>{v}</div>
                                </div>
                              ))}
                            </div>
                            {apt.cancelRequest?.reason && (
                              <div style={{marginTop:'10px',padding:'8px 12px',background:'#fffbeb',border:'1px solid #fde68a',borderRadius:'9px',fontSize:'12px',color:'#92400e'}}>
                                <strong>Reason:</strong> {apt.cancelRequest.reason}
                              </div>
                            )}
                            <div style={{fontSize:'11px',color:G.muted,marginTop:'6px'}}>
                              Requested: {apt.cancelRequest?.requestedAt ? new Date(apt.cancelRequest.requestedAt).toLocaleString('en-IN') : '—'}
                            </div>
                          </div>
                        </div>
                        <div style={{display:'flex',gap:'10px',flexWrap:'wrap',alignItems:'center'}}>
                          <button onClick={()=>rejectCancelRequest(apt._id)} style={{
                            padding:'9px 20px',borderRadius:'10px',border:`1.5px solid #fca5a5`,
                            background:'#fef2f2',color:G.danger,fontSize:'13px',fontWeight:'700',
                            cursor:'pointer',fontFamily:'inherit',
                          }}>❌ Reject</button>
                          <button onClick={()=>approveCancelRequest(apt._id)} style={{
                            padding:'9px 20px',borderRadius:'10px',border:'none',
                            background:`linear-gradient(135deg,${G.green},${G.greenDark})`,
                            color:G.white,fontSize:'13px',fontWeight:'700',cursor:'pointer',
                            fontFamily:'inherit',boxShadow:`0 4px 14px rgba(74,124,89,.3)`,
                          }}>✅ Approve</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ══════════ USERS ══════════ */}
        {tab==='users' && (
          <div className="page-fade">
            {fUsers.length===0
              ? <div style={card}><EmptyState icon="👥" text={search?'No users match':'No users yet'}/></div>
              : <div className="ad-users-grid" style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))',gap:'12px'}}>
                  {fUsers.map(u=>(
                    <UserCard key={u._id} user={u} onDelete={()=>deleteUser(u._id)}/>
                  ))}
                </div>
            }
          </div>
        )}

        {/* ══════════ PENDING DOCTORS ══════════ */}
        {tab==='pending-doctors' && (
          <div className="page-fade">
            {pendingDoctors.length === 0 ? (
              <div style={{...card,textAlign:'center',padding:'64px 24px'}}>
                <div style={{width:'80px',height:'80px',borderRadius:'50%',margin:'0 auto 20px',background:G.greenLight,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'36px',border:`2px solid ${G.border}`}}>✅</div>
                <h3 style={{fontSize:'18px',fontWeight:'700',color:G.navy,marginBottom:'8px',fontFamily:'inherit'}}>No Pending Registrations</h3>
                <p style={{color:G.muted}}>All doctor registrations have been reviewed.</p>
              </div>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                <p style={{fontSize:'13px',color:G.muted,margin:0}}>
                  {pendingDoctors.length} doctor registration{pendingDoctors.length!==1?'s':''} awaiting approval
                </p>
                {pendingDoctors.map(doc=>{
                  const di = imgUrl(doc.image);
                  return (
                    <div key={doc._id} className="ad-card-hover" style={{...card,borderLeft:`4px solid #f59e0b`}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:'14px'}}>
                        <div style={{display:'flex',gap:'14px',alignItems:'flex-start',flex:1,minWidth:0}}>
                          <div style={{width:'64px',height:'64px',borderRadius:'16px',flexShrink:0,background:G.greenLight,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'22px',overflow:'hidden',border:`2px solid ${G.border}`}}>
                            {di?<img src={di} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} onError={e=>{e.target.style.display='none';e.target.parentNode.textContent='👨‍⚕️';}}/>:'👨‍⚕️'}
                          </div>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{fontWeight:'700',color:G.navy,fontSize:'16px',marginBottom:'2px'}}>Dr. {doc.name}</div>
                            <div style={{color:G.green,fontWeight:'600',fontSize:'13px',marginBottom:'4px'}}>{doc.speciality}</div>
                            <div style={{color:G.muted,fontSize:'12px',marginBottom:'8px'}}>{doc.degree} · {doc.experience} · ₹{doc.fees}</div>
                            <div style={{color:G.muted,fontSize:'12px',marginBottom:'8px'}}><strong>Email:</strong> {doc.email}</div>
                            {doc.about && <p style={{fontSize:'12.5px',color:G.slate,lineHeight:1.6,margin:0,background:G.greenPale,padding:'8px 12px',borderRadius:'8px',border:`1px solid ${G.border}`}}>{doc.about}</p>}
                            <div style={{display:'inline-flex',alignItems:'center',gap:'6px',background:'#fffbeb',border:'1px solid #fde68a',borderRadius:'99px',padding:'4px 12px',fontSize:'11px',color:'#92400e',marginTop:'8px',fontWeight:'600'}}>
                              ⏳ Pending Admin Approval
                            </div>
                          </div>
                        </div>
                        <div style={{display:'flex',gap:'10px',flexWrap:'wrap',alignItems:'center'}}>
                          <button onClick={()=>rejectDoctor(doc._id)} style={{padding:'9px 20px',borderRadius:'10px',border:`1.5px solid #fca5a5`,background:'#fef2f2',color:G.danger,fontSize:'13px',fontWeight:'700',cursor:'pointer',fontFamily:'inherit'}}>
                            ❌ Reject
                          </button>
                          <button onClick={()=>approveDoctor(doc._id)} style={{padding:'9px 20px',borderRadius:'10px',border:'none',background:`linear-gradient(135deg,${G.green},${G.greenDark})`,color:G.white,fontSize:'13px',fontWeight:'700',cursor:'pointer',fontFamily:'inherit',boxShadow:`0 4px 14px rgba(74,124,89,.3)`}}>
                            ✅ Approve
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ══════════ CONTACTS ══════════ */}
        {tab==='contacts' && (
          <div className="page-fade">
            {contacts.length===0
              ? <div style={card}><EmptyState icon="📩" text="No messages yet"/></div>
              : <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                  <p style={{fontSize:'13px',color:G.muted,margin:0}}>
                    {contacts.length} message{contacts.length!==1?'s':''} received
                  </p>
                  {contacts.map(msg=>{
                    const subjectMatch = msg.message?.match(/^\[Subject:\s*(.+?)\]\s*/);
                    const subject = subjectMatch ? subjectMatch[1] : null;
                    const body = subjectMatch ? msg.message.replace(subjectMatch[0],'') : msg.message;
                    return (
                      <div key={msg._id} className="ad-card-hover" style={{...card,borderLeft:`4px solid ${G.green}`}}>
                        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:'10px',marginBottom:'14px'}}>
                          <div style={{display:'flex',gap:'12px',alignItems:'center'}}>
                            <div style={{
                              width:'44px',height:'44px',borderRadius:'50%',
                              background:G.greenLight,display:'flex',alignItems:'center',
                              justifyContent:'center',fontSize:'18px',flexShrink:0,
                              border:`2px solid ${G.border}`,
                            }}>👤</div>
                            <div>
                              <div style={{fontWeight:'700',color:G.navy,fontSize:'15px'}}>{msg.name}</div>
                              <a href={`mailto:${msg.email}`} style={{color:G.green,fontSize:'13px',textDecoration:'none',fontWeight:'500'}}>{msg.email}</a>
                            </div>
                          </div>
                          <div style={{display:'flex',alignItems:'center',gap:'8px',flexWrap:'wrap'}}>
                            <div style={{fontSize:'12px',color:G.muted,background:G.greenPale,padding:'5px 12px',borderRadius:'8px',border:`1px solid ${G.border}`}}>
                              🕐 {new Date(msg.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                            </div>
                            <button
                              onClick={()=>askDelete('Delete this message permanently?',async()=>{
                                setConfirm(null);
                                try{
                                  const{data}=await axios.delete(`${backendUrl}/contact/${msg._id}`,{headers:H});
                                  if(data.success){toast.success('Message deleted');fetchContacts();}
                                  else toast.error('Failed to delete');
                                }catch{toast.error('Failed to delete message');}
                              })}
                              style={{padding:'5px 12px',background:'#fef2f2',color:G.danger,border:`1px solid #fecaca`,borderRadius:'8px',fontSize:'12px',cursor:'pointer',fontWeight:'600',fontFamily:'inherit'}}
                            ><i className="fas fa-trash-can"></i> Delete</button>
                          </div>
                        </div>
                        {subject && (
                          <div style={{background:G.greenPale,border:`1px solid ${G.border}`,borderRadius:'9px',padding:'8px 14px',marginBottom:'10px',fontSize:'13px',fontWeight:'600',color:G.greenDark}}>
                            📌 {subject}
                          </div>
                        )}
                        <p style={{fontSize:'14px',color:G.slate,lineHeight:1.8,margin:0,background:G.greenPale,padding:'12px 16px',borderRadius:'10px',border:`1px solid ${G.border}`,whiteSpace:'pre-wrap'}}>{body}</p>
                      </div>
                    );
                  })}
                </div>
            }
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
