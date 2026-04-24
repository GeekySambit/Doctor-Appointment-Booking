import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useSearchParams, useNavigate } from 'react-router-dom';
import DoctorCard from '../components/DoctorCard';

const specialities = [
  'All','General physician','Gynecologist','Dermatologist','Pediatricians','Neurologist',
  'Gastroenterologist','Dentist','Cardiologist','Orthopedic Surgeon','ENT Specialist',
  'Pulmonologist','Oncologist','Urologist','Nephrologist','Rheumatologist','Ophthalmologist',
  'Psychiatrist','Endocrinologist','Hematologist','Radiologist','Anesthesiologist',
  'Plastic Surgeon','Vascular Surgeon',
];

const Doctors = () => {
  const { doctors } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selected, setSelected] = useState('All');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [mobileSpecOpen, setMobileSpecOpen] = useState(false);
  const resultsRef = useRef(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q) setSearch(q);
  }, [searchParams]);

  // Only show approved doctors
  const approvedDoctors = doctors.filter(d => d.approved !== false);

  const filtered = approvedDoctors.filter((d) => {
    const matchSpec = selected === 'All' || 
      d.speciality?.toLowerCase() === selected.toLowerCase();
    const matchSearch = !search ||
      d.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.speciality?.toLowerCase().includes(search.toLowerCase());
    return matchSpec && matchSearch;
  });

  // Change 4: On mobile, when a speciality is selected (not 'All'), scroll to results
  const handleSpecSelect = (s) => {
    setSelected(s);
    if (s !== 'All') {
      setMobileSpecOpen(false);
      // Small delay to allow render, then scroll to results
      setTimeout(() => {
        if (resultsRef.current) {
          resultsRef.current.scrollIntoView({ behavior:'smooth', block:'start' });
        }
      }, 80);
    }
  };

  return (
    <div style={{ minHeight:'80vh' }} className="page-enter">
      <style>{`
        .spec-btn { padding:10px 16px; border-radius:8px; border:1px solid #d4e8d8; background:#fff; color:#3d5a45; font-size:13px; text-align:left; cursor:pointer; transition:all 0.18s; font-family:'DM Sans',sans-serif; font-weight:400; width:100%; display:flex; align-items:center; gap:8px; }
        .spec-btn:hover { background:#e8f5e9; border-color:#4a7c59; color:#4a7c59; }
        .spec-btn.active { background:#e8f5e9; border-color:#4a7c59; color:#4a7c59; font-weight:600; }
        .doc-search { padding:14px 24px; border-radius:99px; border:none; font-size:15px; width:min(480px,90%); outline:none; box-shadow:0 4px 20px rgba(0,0,0,.15); font-family:'DM Sans',sans-serif; }
        .doctors-layout { padding:clamp(24px,4vw,40px) clamp(16px,4vw,48px); display:flex; gap:clamp(16px,3vw,32px); flex-wrap:wrap; }
        .doctors-sidebar { width:220px; flex-shrink:0; }
        .doctors-main { flex:1; min-width:0; }
        /* Mobile spec toggle */
        .mobile-spec-toggle {
          display:none; width:100%; padding:13px 18px;
          background:#e8f5e9; border:1.5px solid #4a7c59; border-radius:10px;
          color:#4a7c59; font-size:14px; font-weight:600; cursor:pointer;
          font-family:'DM Sans',sans-serif; margin-bottom:12px;
          align-items:center; gap:10px; justify-content:space-between;
        }
        .spec-list-wrap { display:flex; flex-direction:column; gap:6px; }
        @media(max-width:768px){
          .doctors-sidebar { width:100% !important; }
          .doctors-layout { flex-direction:column; }
          .mobile-spec-toggle { display:flex; }
          /* On mobile, hide the "All Specialities" heading and only show list when open */
          .sidebar-heading { display:none; }
          .spec-list-wrap { display:none; }
          .spec-list-wrap.open { display:flex; }
          /* Hide 'All' option once a speciality is selected on mobile */
          .spec-btn.all-btn.hidden-on-filter { display:none; }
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
          <input className="doc-search" placeholder="Search by doctor name or speciality..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="doctors-layout">
        {/* Sidebar */}
        <aside className="doctors-sidebar">
          {/* Desktop heading */}
          <h3 className="sidebar-heading" style={{ fontFamily:'Playfair Display, serif', fontSize:'16px', marginBottom:'12px', color:'#1a2e1e' }}>All Specialities</h3>

          {/* Mobile toggle button */}
          <button className="mobile-spec-toggle" onClick={() => setMobileSpecOpen(o => !o)}>
            <span>
              <i className="fas fa-filter" style={{marginRight:'8px'}}></i>
              {selected === 'All' ? 'Filter by Speciality' : `Speciality: ${selected}`}
            </span>
            <i className={`fas fa-chevron-${mobileSpecOpen ? 'up' : 'down'}`}></i>
          </button>

          <div className={`spec-list-wrap${mobileSpecOpen ? ' open' : ''}`}>
            {specialities.map((s) => {
              // On mobile, hide 'All' once a filter is selected
              const isAllBtn = s === 'All';
              const mobileHideAll = isAllBtn && selected !== 'All';
              return (
                <button
                  key={s}
                  onClick={() => handleSpecSelect(s)}
                  className={`spec-btn${selected === s ? ' active' : ''}${isAllBtn ? ' all-btn' : ''}${mobileHideAll ? ' hidden-on-filter' : ''}`}
                >
                  {selected === s && <i className="fas fa-circle-check" style={{fontSize:'11px', color:'#4a7c59'}}></i>}
                  {s}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Grid */}
        <div className="doctors-main" ref={resultsRef}>
          {/* Active filter chip */}
          {selected !== 'All' && (
            <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'16px', flexWrap:'wrap' }}>
              <span style={{ fontSize:'13px', color:'#6b8070' }}>Filtered by:</span>
              <span style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'#e8f5e9', color:'#2d5a3d', border:'1px solid #4a7c59', borderRadius:'99px', padding:'4px 12px', fontSize:'13px', fontWeight:'600' }}>
                <i className="fas fa-stethoscope" style={{fontSize:'11px'}}></i> {selected}
                <button onClick={() => setSelected('All')} style={{ background:'none', border:'none', cursor:'pointer', color:'#2d5a3d', padding:'0', lineHeight:1 }}>
                  <i className="fas fa-times" style={{fontSize:'11px'}}></i>
                </button>
              </span>
            </div>
          )}

          {filtered.length === 0 ? (
            <div style={{ textAlign:'center', color:'#6b8070', padding:'80px 0' }}>
              <i className="fas fa-magnifying-glass" style={{ fontSize:'56px', marginBottom:'16px', display:'block', color:'#d4e8d8' }}></i>
              <p style={{ fontSize:'16px' }}>No doctors found matching your criteria.</p>
              {selected !== 'All' && (
                <button onClick={() => setSelected('All')} style={{ marginTop:'16px', padding:'10px 24px', borderRadius:'8px', border:'none', background:'#4a7c59', color:'#fff', cursor:'pointer', fontFamily:'DM Sans,sans-serif', fontWeight:'600', fontSize:'14px' }}>
                  Clear Filter
                </button>
              )}
            </div>
          ) : (
            <>
              <p style={{ color:'#6b8070', fontSize:'14px', marginBottom:'20px' }}>
                Showing {filtered.length} doctor{filtered.length !== 1 ? 's' : ''}
                {selected !== 'All' && <span> in <strong>{selected}</strong></span>}
              </p>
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
