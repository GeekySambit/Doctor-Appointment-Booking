import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useSearchParams } from 'react-router-dom';
import DoctorCard from '../components/DoctorCard';

const specialities = [
  'All','General physician','Gynecologist','Dermatologist','Pediatricians','Neurologist',
  'Gastroenterologist','Dentist','Cardiologist','Orthopedic Surgeon','ENT Specialist',
  'Pulmonologist','Oncologist','Urologist','Nephrologist','Rheumatologist','Ophthalmologist',
  'Psychiatrist','Endocrinologist','Hematologist','Radiologist','Anesthesiologist',
  'Plastic Surgeon','Vascular Surgeon',
];

const Doctors = () => {
  // backendUrl is not needed for axios here, but ensure AppContext.jsx is 
  // fetching doctors using the correct ${backendUrl}/doctors path we fixed earlier.
  const { doctors } = useApp();
  const [searchParams] = useSearchParams();
  const [selected, setSelected] = useState('All');
  const [search, setSearch] = useState(searchParams.get('search') || '');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q) setSearch(q);
  }, [searchParams]);

  const filtered = doctors.filter((d) => {
    // FIX: Case-insensitive matching for speciality selection to prevent empty lists
    const matchSpec = selected === 'All' || 
      d.speciality.toLowerCase() === selected.toLowerCase();
    
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.speciality.toLowerCase().includes(search.toLowerCase());
      
    return matchSpec && matchSearch;
  });

  // ... (Rest of your JSX)

  return (
    <div style={{ minHeight:'80vh' }} className="page-enter">
      <style>{`
        .spec-btn { padding:10px 16px; border-radius:8px; border:1px solid #d4e8d8; background:#fff; color:#3d5a45; font-size:13px; text-align:left; cursor:pointer; transition:all 0.18s; font-family:'DM Sans',sans-serif; font-weight:400; width:100%; }
        .spec-btn:hover { background:#e8f5e9; border-color:#4a7c59; color:#4a7c59; }
        .spec-btn.active { background:#e8f5e9; border-color:#4a7c59; color:#4a7c59; font-weight:600; }
        .doc-search { padding:14px 24px; border-radius:99px; border:none; font-size:15px; width:min(480px,90%); outline:none; box-shadow:0 4px 20px rgba(0,0,0,.15); font-family:'DM Sans',sans-serif; }
        .doctors-layout { padding:clamp(24px,4vw,40px) clamp(16px,4vw,48px); display:flex; gap:clamp(16px,3vw,32px); flex-wrap:wrap; }
        .doctors-sidebar { width:220px; flex-shrink:0; }
        .doctors-main { flex:1; min-width:0; }
        .spec-btn { padding:10px 16px; border-radius:8px; border:1px solid #d4e8d8; background:#fff; color:#3d5a45; font-size:13px; text-align:left; cursor:pointer; transition:all 0.18s; font-family:'DM Sans',sans-serif; font-weight:400; width:100%; }
        .spec-btn:hover { background:#e8f5e9; border-color:#4a7c59; color:#4a7c59; }
        .spec-btn.active { background:#e8f5e9; border-color:#4a7c59; color:#4a7c59; font-weight:600; }
        .mobile-spec-toggle { display:none; width:100%; padding:12px 16px; background:#e8f5e9; border:1px solid #4a7c59; border-radius:10px; color:#4a7c59; font-size:14px; font-weight:600; cursor:pointer; font-family:'DM Sans',sans-serif; margin-bottom:16px; }
        @media(max-width:768px){
          .doctors-sidebar { width:100% !important; }
          .doctors-layout { flex-direction:column; }
          .mobile-spec-toggle { display:block; }
          .spec-list-wrap { display:none; }
          .spec-list-wrap.open { display:flex; flex-direction:column; gap:6px; margin-bottom:16px; }
        }
        @media(max-width:480px){
          .doc-search { font-size:13px; padding:12px 18px; }
        }
      `}</style>

      {/* Header */}
      <div style={{ background:'linear-gradient(135deg, #2d5a3d, #4a7c59)', color:'#fff', padding:'clamp(36px,5vw,56px) clamp(16px,4vw,48px)', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, backgroundImage:'url("https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1400&auto=format&fit=crop&q=50")', backgroundSize:'cover', backgroundPosition:'center', opacity:0.12 }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'clamp(28px,5vw,40px)', marginBottom:'12px' }}>Our Specialist Doctors</h1>
          <p style={{ opacity:.85, fontSize:'15px', marginBottom:'24px' }}>Select a Doctor and book your appointment online now!</p>
          <input className="doc-search" placeholder="🔍 Search by doctor name or speciality..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="doctors-layout">
        {/* Sidebar */}
        <aside className="doctors-sidebar">
          <h3 style={{ fontFamily:'Playfair Display, serif', fontSize:'16px', marginBottom:'12px', color:'#1a2e1e' }}>All Specialities</h3>
          <div className="spec-list-wrap open">
            {specialities.map((s) => (
              <button key={s} onClick={() => setSelected(s)} className={`spec-btn${selected === s ? ' active' : ''}`}>{s}</button>
            ))}
          </div>
        </aside>

        {/* Grid */}
        <div className="doctors-main">
          {filtered.length === 0 ? (
            <div style={{ textAlign:'center', color:'#6b8070', padding:'80px 0' }}>
              <div style={{ fontSize:'56px', marginBottom:'16px' }}>🔍</div>
              <p style={{ fontSize:'16px' }}>No doctors found matching your criteria.</p>
            </div>
          ) : (
            <>
              <p style={{ color:'#6b8070', fontSize:'14px', marginBottom:'20px' }}>Showing {filtered.length} doctor{filtered.length !== 1 ? 's' : ''}</p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))', gap:'16px' }}>
                {filtered.map((doc) => <DoctorCard key={doc._id} doctor={doc} />)}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Doctors;
