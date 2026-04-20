import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import DoctorCard from '../components/DoctorCard';

const departments = [
  { icon:'🦷', name:'Dental' },
  { icon:'🫀', name:'Cardiology' },
  { icon:'🦴', name:'Orthopedics' },
  { icon:'👶', name:'Pediatrics' },
  { icon:'🧬', name:'Gynecology' },
  { icon:'🧴', name:'Dermatology' },
  { icon:'👂', name:'ENT' },
  { icon:'🧠', name:'Neurology' },
  { icon:'🫁', name:'Pulmonology' },
  { icon:'🔬', name:'Oncology' },
  { icon:'🦺', name:'Urology' },
  { icon:'🩺', name:'General Medicine' },
  { icon:'🧪', name:'Gastroenterology' },
  { icon:'🦾', name:'Nephrology' },
  { icon:'👁️', name:'Ophthalmology' },
  { icon:'🧘', name:'Psychiatry' },
  { icon:'💉', name:'Endocrinology' },
  { icon:'🩸', name:'Hematology' },
  { icon:'🫸', name:'Rheumatology' },
  { icon:'🩻', name:'Radiology' },
];

const reviews = [
  { name:'Priya Sharma', location:'Kolkata', rating:5, text:'The doctors here are incredibly knowledgeable and compassionate. My father received exceptional care in the cardiology department. The entire team made us feel at ease during a very stressful time.', dept:'Cardiology', avatar:'P' },
  { name:'Rajesh Mukherjee', location:'Howrah', rating:5, text:'Booking an appointment online was so simple and fast. Dr. Kapoor took so much time to explain everything clearly. I\'ve never felt so well-informed about my own health before.', dept:'General Medicine', avatar:'R' },
  { name:'Ananya Bose', location:'Barasat', rating:5, text:'Outstanding pediatric care for my daughter. The doctors are gentle, patient, and truly wonderful with children. We drive 40 minutes just to come here — absolutely worth every minute.', dept:'Pediatrics', avatar:'A' },
  { name:'Suresh Patel', location:'Salt Lake', rating:5, text:'After years of back pain, the orthopedic team finally gave me real solutions. The diagnosis was thorough, the treatment worked, and I\'m back to my daily walks. Truly life-changing care.', dept:'Orthopedics', avatar:'S' },
];

const blogs = [
  { tag:'Heart Health', title:'10 Daily Habits That Protect Your Heart', excerpt:'Small lifestyle changes can dramatically reduce your risk of cardiovascular disease. From the foods you eat to how much you sleep, here\'s what our cardiologists recommend for a stronger heart.', readTime:'5 min read', icon:'🫀', color:'#fee2e2', accent:'#ef4444' },
  { tag:'Nutrition', title:'The Power of an Anti-Inflammatory Diet', excerpt:'Chronic inflammation is at the root of many serious diseases. Our nutritionists explain which foods fight inflammation, which foods trigger it, and how to build a diet that heals from within.', readTime:'7 min read', icon:'🥦', color:'#dcfce7', accent:'#16a34a' },
  { tag:'Mental Wellness', title:'Recognising Early Signs of Burnout', excerpt:'Burnout is more than just tiredness — it\'s a state of chronic stress that can severely impact your health. Learn the early warning signs and what our psychiatrists suggest for prevention and recovery.', readTime:'6 min read', icon:'🧠', color:'#ede9fe', accent:'#7c3aed' },
  { tag:'Women\'s Health', title:'Understanding Your Hormonal Health at Every Age', excerpt:'Hormonal changes affect women throughout life — from puberty to pregnancy to menopause. Our gynecologists explain what\'s normal, what\'s not, and when to seek specialist guidance.', readTime:'8 min read', icon:'🧬', color:'#fce7f3', accent:'#db2777' },
];

function RevealSection({ children, style, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); } });
    }, { threshold: 0.08 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return <section ref={ref} className={`reveal${className ? ' ' + className : ''}`} style={style}>{children}</section>;
}

const Home = () => {
  const navigate = useNavigate();
  const { doctors } = useApp();
  const [deptSearch, setDeptSearch] = useState('');
  const [docSearch, setDocSearch] = useState('');
  const [activeTab, setActiveTab] = useState('department');
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [showDocDropdown, setShowDocDropdown] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 80);
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDeptDropdown(false);
        setShowDocDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => { clearTimeout(t); document.removeEventListener('mousedown', handleClick); };
  }, []);


  const filteredDepts = departments.filter(d => 
    d.name.toLowerCase().includes(deptSearch.toLowerCase())
  );

  const filteredDocs = doctors.filter(d =>
    // Added optional chaining (?.) and case-insensitive matching
    d.name?.toLowerCase().includes(docSearch.toLowerCase()) ||
    d.speciality?.toLowerCase().includes(docSearch.toLowerCase())
  );

  // Example for the Doctor search results click handler
  const handleDocClick = (id) => {
    navigate(`/doctors/${id}`);
    setShowDocDropdown(false);
    setDocSearch('');
  };
  
  return (
    <div className="page-enter">
      <style>{`
        /* ── Hero ── */
        .hero-content-enter { opacity:0; transform:translateY(28px); transition:opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1); }
        .hero-content-enter.visible { opacity:1; transform:translateY(0); }
        .hero-img-enter { opacity:0; transform:translateX(32px); transition:opacity 0.85s cubic-bezier(0.22,1,0.36,1) 0.2s, transform 0.85s cubic-bezier(0.22,1,0.36,1) 0.2s; }
        .hero-img-enter.visible { opacity:1; transform:translateX(0); }

        .doctor-hero-img {
          width:100%; height:100%;
          object-fit:cover; object-position:top center;
          display:block;
        }
        .doctor-img-frame {
          width:90%; height:88%;
          position:absolute; right:5%; top:6%;
          overflow:hidden;
          z-index:2;
          min-width:260px;
          max-width:440px;
          border-radius:24px 24px 80px 24px;
          border:4px solid rgba(255,255,255,0.35);
          box-shadow:0 24px 64px rgba(13,35,24,0.45), 0 0 0 1px rgba(255,255,255,0.12), inset 0 1px 0 rgba(255,255,255,0.2);
        }
        .doctor-img-frame::before {
          content:'';
          position:absolute; inset:0;
          border-radius:20px 20px 76px 20px;
          background:linear-gradient(160deg, rgba(126,200,153,0.18) 0%, transparent 60%);
          z-index:4; pointer-events:none;
        }

        /* floating badge */
        .hero-badge {
          position:absolute; background:#fff; border-radius:14px;
          padding:10px 16px; box-shadow:0 8px 28px rgba(0,0,0,0.14);
          z-index:4; display:flex; align-items:center; gap:10px;
          animation: badgeFloat 3.5s ease-in-out infinite;
        }
        .hero-badge-2 {
          position:absolute; border-radius:14px;
          padding:12px 18px; z-index:4; text-align:center;
          box-shadow:0 8px 28px rgba(45,90,61,0.4);
          animation: badgeFloat 3.5s ease-in-out infinite 1.8s;
        }
        @keyframes badgeFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }

        .stat-card {
          background:rgba(255,255,255,0.1); backdrop-filter:blur(10px);
          border-radius:16px; padding:20px 24px; text-align:center;
          min-width:110px; border:1px solid rgba(255,255,255,.18);
          transition:transform 0.25s, background 0.25s;
          cursor:default;
        }
        .stat-card:hover { transform:translateY(-5px) scale(1.04); background:rgba(255,255,255,0.18); }

        /* ── Search section (cream) ── */
        .fw-search-section {
          background: linear-gradient(180deg, #f5f0e8 0%, #faf8f4 100%);
          padding:40px 64px;
          border-top: 1px solid #e8dfd0;
          border-bottom: 1px solid #e8dfd0;
        }
        .fw-search-title {
          color:#1a2e1e; font-family:'Playfair Display',serif;
          font-size:24px; font-weight:700; text-align:center;
          margin-bottom:8px; letter-spacing:0.2px;
        }
        .fw-search-sub { text-align:center; color:#6b8070; font-size:14px; margin-bottom:24px; }
        .fw-tabs { display:flex; justify-content:center; margin-bottom:20px; }
        .fw-tab-group { display:flex; border-radius:12px; overflow:hidden; border:2px solid #d4c9b8; background:#fff; }
        .fw-tab {
          flex:1; padding:12px 32px; border:none; cursor:pointer;
          font-size:14px; font-weight:600; font-family:'DM Sans',sans-serif;
          transition:background 0.22s, color 0.22s;
        }
        .fw-tab.active { background:#4a7c59; color:#fff; }
        .fw-tab:not(.active) { background:transparent; color:#6b8070; }
        .fw-tab:not(.active):hover { background:#e8f5e9; color:#4a7c59; }
        .fw-inputs { display:flex; gap:12px; align-items:stretch; max-width:900px; margin:0 auto; }
        .fw-field { flex:1; position:relative; }
        .fw-input {
          width:100%; padding:16px 20px; border:2px solid #d4c9b8;
          border-radius:10px; font-size:15px; font-family:'DM Sans',sans-serif;
          outline:none; background:#fff; color:#1a2e1e;
          transition:border-color 0.2s, box-shadow 0.2s; box-sizing:border-box;
        }
        .fw-input:focus { border-color:#4a7c59; box-shadow:0 0 0 3px rgba(74,124,89,0.12); }
        .fw-dropdown {
          position:absolute; top:calc(100% + 6px); left:0; right:0;
          background:#fff; border-radius:10px;
          box-shadow:0 12px 40px rgba(0,0,0,0.15);
          max-height:240px; overflow-y:auto; z-index:200;
          border:1.5px solid #d4e8d8;
          animation:dropFade 0.15s ease;
        }
        @keyframes dropFade { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
        .fw-dropdown-item {
          padding:12px 18px; cursor:pointer; display:flex;
          align-items:center; gap:10px; color:#1a2e1e;
          font-size:14px; transition:background 0.15s; font-family:'DM Sans',sans-serif;
        }
        .fw-dropdown-item:hover { background:#e8f5e9; }
        .fw-search-btn {
          padding:16px 40px; background:#4a7c59; color:#fff;
          border:none; border-radius:10px; font-size:15px; font-weight:700;
          cursor:pointer; font-family:'DM Sans',sans-serif; white-space:nowrap;
          transition:background 0.2s, transform 0.2s, box-shadow 0.2s;
        }
        .fw-search-btn:hover { background:#2d5a3d; transform:translateY(-2px); box-shadow:0 8px 24px rgba(45,90,61,0.3); }

        /* ── Common buttons ── */
        .hero-cta-btn {
          background:#fff; color:#4a7c59; padding:14px 32px; border-radius:10px; border:none;
          font-size:15px; font-weight:700; box-shadow:0 4px 16px rgba(0,0,0,.15);
          transition:transform 0.2s, box-shadow 0.2s; cursor:pointer; font-family:'DM Sans',sans-serif;
        }
        .hero-cta-btn:hover { transform:translateY(-3px) scale(1.03); box-shadow:0 8px 24px rgba(0,0,0,.22); }
        .hero-outline-btn {
          background:transparent; color:#fff; padding:14px 32px; border-radius:10px;
          border:2px solid rgba(255,255,255,0.5); font-size:15px; font-weight:600;
          transition:background 0.22s, border-color 0.22s; cursor:pointer; font-family:'DM Sans',sans-serif;
        }
        .hero-outline-btn:hover { background:rgba(255,255,255,0.12); border-color:rgba(255,255,255,0.8); }
        .dept-pill {
          display:flex; flex-direction:column; align-items:center;
          padding:18px 20px; border-radius:14px; border:1.5px solid #d4e8d8;
          background:#fff; cursor:pointer; min-width:90px;
          transition:background 0.22s, border-color 0.22s, transform 0.2s, box-shadow 0.2s;
        }
        .dept-pill:hover { background:#4a7c59; border-color:#4a7c59; transform:translateY(-4px); box-shadow:0 8px 20px rgba(74,124,89,0.25); }
        .dept-pill:hover .dept-label { color:#fff; }
        .dept-label { font-size:12.5px; color:#3d5a45; font-weight:500; margin-top:8px; text-align:center; transition:color 0.22s; }
        .why-card { padding:32px 28px; border-radius:16px; border:1px solid #d4e8d8; text-align:center; transition:box-shadow 0.25s, border-color 0.25s, transform 0.25s; background:#fff; }
        .why-card:hover { box-shadow:0 12px 36px rgba(74,124,89,0.16); border-color:#4a7c59; transform:translateY(-4px); }
        .view-all-btn {
          padding:14px 40px; border-radius:10px; border:2px solid #4a7c59;
          background:transparent; color:#4a7c59; font-size:15px; font-weight:600;
          transition:background 0.22s, color 0.22s, transform 0.18s, box-shadow 0.2s; cursor:pointer; font-family:'DM Sans',sans-serif;
        }
        .view-all-btn:hover { background:#4a7c59; color:#fff; transform:translateY(-2px); box-shadow:0 6px 20px rgba(74,124,89,0.22); }

        /* ── Blog cards ── */
        .blog-card {
          background:#fff; border-radius:20px; overflow:hidden;
          border:1px solid #e8dfd0; cursor:pointer;
          transition:transform 0.3s cubic-bezier(0.22,1,0.36,1), box-shadow 0.3s ease;
          display:flex; flex-direction:column;
        }
        .blog-card:hover { transform:translateY(-6px); box-shadow:0 20px 48px rgba(45,90,61,0.14); }
        .blog-card-img { height:140px; display:flex; align-items:center; justify-content:center; font-size:52px; position:relative; overflow:hidden; }
        .blog-card-img::after { content:''; position:absolute; inset:0; background:rgba(0,0,0,0.04); }
        .blog-read-btn {
          display:inline-flex; align-items:center; gap:6px; font-size:13px; font-weight:700;
          color:#4a7c59; background:none; border:none; cursor:pointer; padding:0;
          font-family:'DM Sans',sans-serif; transition:gap 0.2s;
        }
        .blog-read-btn:hover { gap:10px; }

        /* ── Reviews ── */
        .review-card {
          background:#fff; border-radius:20px; padding:32px 28px;
          border:1px solid #e8dfd0; position:relative;
          transition:transform 0.3s cubic-bezier(0.22,1,0.36,1), box-shadow 0.3s ease;
        }
        .review-card:hover { transform:translateY(-6px); box-shadow:0 20px 48px rgba(45,90,61,0.14); }
        .review-quote { position:absolute; top:20px; right:24px; font-size:72px; line-height:1; color:#e8f5e9; font-family:'Playfair Display',serif; user-select:none; }
        .review-stars { color:#f59e0b; font-size:16px; letter-spacing:2px; margin-bottom:14px; }
        .review-text { font-style:italic; color:#3d5a45; line-height:1.8; font-size:14.5px; margin-bottom:20px; font-family:'Lora',serif; }
        .review-avatar {
          width:44px; height:44px; border-radius:50%;
          background:linear-gradient(135deg,#4a7c59,#2d5a3d);
          display:flex; align-items:center; justify-content:center;
          font-size:18px; font-weight:700; color:#fff; flex-shrink:0;
        }

        /* ── Reveal ── */
        .reveal { opacity:0; transform:translateY(28px); transition:opacity 0.65s ease, transform 0.65s ease; }
        .reveal.revealed { opacity:1; transform:translateY(0); }

        /* ── Responsive ── */
        @media(max-width:1000px){
          .hero-section-inner{ padding:48px 32px !important; flex-wrap:wrap; gap:32px !important; padding-right:38% !important; }
          .doctor-img-frame{ min-width:220px !important; }
          .fw-search-section{ padding:32px 24px !important; }
          .fw-inputs{ flex-direction:column; }
        }
        @media(max-width:768px){
          .hero-section-inner{ padding:40px 20px !important; flex-direction:column; align-items:center !important; text-align:center; padding-right:20px !important; padding-bottom:280px !important; }
          .doctor-img-frame{ min-width:unset !important; width:100% !important; max-width:100% !important; height:260px !important; top:auto !important; bottom:0 !important; border-radius:0 !important; }
          .hero-badge,.hero-badge-2{ display:none; }
          .fw-search-section{ padding:24px 16px !important; }
          .fw-tab{ padding:10px 16px !important; font-size:13px !important; }
          .fw-inputs{ gap:10px; }
          .stat-card{ min-width:80px; padding:14px 16px; }
        }
        @media(max-width:500px){
          .hero-section-inner{ padding:32px 16px !important; padding-bottom:240px !important; }
          .dept-pill{ min-width:72px !important; padding:12px 10px !important; }
          .doctor-img-frame{ height:220px !important; }
          .stat-card{ padding:12px 10px; }
          .fw-search-btn{ width:100%; }
          .blog-card-img{ height:110px; }
          .review-card{ padding:24px 18px; }
        }
        @media(max-width:400px){
          .fw-tab-group{ flex-direction:column; }
          .stat-card{ min-width:70px; }
        }
      `}</style>

      {/* ═══════════════════════════════════════
          HERO — Full bleed with clinic bg image
          ═══════════════════════════════════════ */}
      <section style={{ position:'relative', overflow:'hidden', color:'#fff', minHeight:'580px' }}>

        {/* Layer 1 — actual clinic/hospital photo as wide background */}
        <div style={{
          position:'absolute', inset:0,
          backgroundImage:'url("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=1800&auto=format&fit=crop&q=70")',
          backgroundSize:'cover', backgroundPosition:'center 30%',
        }} />
        {/* Layer 2 — left-heavy dark gradient so text is always readable */}
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(100deg, rgba(13,35,24,0.92) 0%, rgba(26,61,36,0.88) 38%, rgba(45,90,61,0.72) 62%, rgba(74,124,89,0.38) 80%, rgba(74,124,89,0.05) 100%)',
        }} />
        {/* Subtle teal vignette at bottom */}
        <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'120px', background:'linear-gradient(to top, rgba(13,35,24,0.5), transparent)' }} />

        {/* Inner layout */}
        <div className="hero-section-inner" style={{ display:'flex', alignItems:'center', gap:'80px', padding:'clamp(40px,6vw,80px) clamp(16px,5vw,80px) 40px', position:'relative', zIndex:2, minHeight:'520px', paddingRight:'clamp(16px,42%,520px)' }}>

          {/* ── LEFT: Text content ── */}
          <div className={`hero-content-enter${heroVisible ? ' visible' : ''}`} style={{ flex:'1 1 380px', minWidth:0 }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(200,168,75,0.18)', border:'1px solid rgba(200,168,75,0.45)', padding:'6px 16px', borderRadius:'99px', fontSize:'12.5px', marginBottom:'22px', backdropFilter:'blur(6px)', color:'#f0d87a' }}>
              🏆 Trusted by 10,000+ Patients — Genx Nursing Home
            </div>
            <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'clamp(32px, 4.2vw, 56px)', lineHeight:1.1, marginBottom:'22px', textShadow:'0 2px 12px rgba(0,0,0,0.35)' }}>
              Medical Services<br />
              <em style={{ color:'#7ec899', fontStyle:'italic' }}>That You Can Trust</em>
            </h1>
            <p style={{ fontSize:'16px', opacity:.88, lineHeight:1.82, marginBottom:'36px', maxWidth:'440px', color:'rgba(255,255,255,0.9)' }}>
              Browse our extensive list of trusted specialists and schedule your appointment hassle-free — all from the comfort of your home.
            </p>
            <div style={{ display:'flex', gap:'16px', flexWrap:'wrap' }}>
              <button className="hero-cta-btn" onClick={() => navigate('/doctors')}>Book Appointment →</button>
              <button className="hero-outline-btn" onClick={() => navigate('/about')}>Learn More</button>
            </div>

            {/* Inline mini feature pills */}
            <div style={{ display:'flex', gap:'12px', flexWrap:'wrap', marginTop:'32px' }}>
              {['✅ Verified Doctors','📅 24/7 Booking','🔒 Secure & Private'].map(t => (
                <span key={t} style={{ fontSize:'12.5px', background:'rgba(255,255,255,0.13)', backdropFilter:'blur(4px)', border:'1px solid rgba(255,255,255,0.22)', padding:'6px 14px', borderRadius:'99px', color:'rgba(255,255,255,0.9)' }}>{t}</span>
              ))}
            </div>
          </div>

          {/* ── RIGHT: Doctor image, pill-shaped frame ── */}
          <div className={`hero-img-enter${heroVisible ? ' visible' : ''}`} style={{ position:'absolute', right:0, top:0, bottom:0, width:'clamp(260px,38%,500px)', zIndex:1 }}>
            <div className="doctor-img-frame">
              <img
                className="doctor-hero-img"
                src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=700&auto=format&fit=crop&q=85"
                alt="Trusted Doctor at Genx Nursing Home"
                style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'center 15%', display:'block' }}
              />
              {/* Gradient blend on left edge so text stays readable */}
              <div style={{ position:'absolute', inset:0, background:'linear-gradient(to right, rgba(13,35,24,0.35) 0%, rgba(13,35,24,0.05) 35%, transparent 65%)', zIndex:3, borderRadius:'inherit' }} />
            </div>

            {/* Floating badge — bottom left */}
            <div className="hero-badge" style={{ bottom:'32px', left:'12px', zIndex:5 }}>
              <div style={{ width:38, height:38, borderRadius:'50%', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px', flexShrink:0 }}>✅</div>
              <div>
                <div style={{ fontSize:'13px', fontWeight:'700', color:'#1a2e1e', lineHeight:1.2 }}>Verified Doctors</div>
                <div style={{ fontSize:'11px', color:'#6b8070', marginTop:'2px' }}>200+ Specialists</div>
              </div>
            </div>

            {/* Floating badge — top right */}
            <div className="hero-badge-2" style={{ top:'36px', right:'20px', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', color:'#fff', zIndex:5 }}>
              <div style={{ fontSize:'22px', marginBottom:'4px' }}>⭐</div>
              <div style={{ fontSize:'18px', fontWeight:'800', lineHeight:1 }}>4.9/5</div>
              <div style={{ fontSize:'11px', opacity:.85, marginTop:'4px' }}>Patient Rating</div>
            </div>
          </div>
        </div>

        {/* ── Stats strip — sits at bottom of hero ── */}
        <div style={{ display:'flex', gap:'20px', flexWrap:'wrap', justifyContent:'flex-start', padding:'0 clamp(16px,5vw,80px) 40px', position:'relative', zIndex:2, marginTop: '40px' }}>
          {[
            { icon:'👨‍⚕️', value:'200+', label:'Specialist Doctors' },
            { icon:'🏥', value:'20+', label:'Departments' },
            { icon:'😊', value:'10K+', label:'Happy Patients' },
            { icon:'🏆', value:'15+', label:'Years of Excellence' },
          ].map((stat) => (
            <div key={stat.label} className="stat-card">
              <div style={{ fontSize:'24px', marginBottom:'6px' }}>{stat.icon}</div>
              <div style={{ fontSize:'21px', fontWeight:'700', fontFamily:'Playfair Display, serif' }}>{stat.value}</div>
              <div style={{ fontSize:'11.5px', opacity:.8, marginTop:'3px' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════
          FULL-WIDTH SEARCH — cream background
          ═══════════════════════════════════════ */}
      <div ref={searchRef} className="fw-search-section">
        <h2 className="fw-search-title">Search Doctors &amp; Book Your Appointment</h2>
        <p className="fw-search-sub">Search by department or by doctor name — find the right specialist in seconds</p>
        <div className="fw-tabs">
          <div className="fw-tab-group">
            <button className={`fw-tab${activeTab === 'department' ? ' active' : ''}`} onClick={() => setActiveTab('department')}>🏥 Search By Department</button>
            <button className={`fw-tab${activeTab === 'doctor' ? ' active' : ''}`} onClick={() => setActiveTab('doctor')}>👨‍⚕️ Search By Doctor</button>
          </div>
        </div>
        <div className="fw-inputs">
          {activeTab === 'department' ? (
            <div className="fw-field">
              <input className="fw-input" placeholder="e.g. Cardiology, Dental, Pediatrics..." value={deptSearch} autoComplete="off"
                onChange={e => { setDeptSearch(e.target.value); setShowDeptDropdown(true); }}
                onFocus={() => setShowDeptDropdown(true)}
                onKeyDown={e => e.key === 'Enter' && navigate('/departments')} />
              {showDeptDropdown && deptSearch && (
                <div className="fw-dropdown">
                  {filteredDepts.length === 0
                    ? <div className="fw-dropdown-item" style={{ color:'#6b8070' }}>No departments found</div>
                    : filteredDepts.map(d => (
                      <div key={d.name} className="fw-dropdown-item"
                        onClick={() => { setDeptSearch(d.name); setShowDeptDropdown(false); navigate('/departments'); }}>
                        <span style={{ fontSize:'20px' }}>{d.icon}</span>{d.name}
                      </div>
                    ))}
                </div>
              )}
            </div>
          ) : (
            <div className="fw-field">
              <input className="fw-input" placeholder="e.g. Dr. Kapoor, Cardiologist..." value={docSearch} autoComplete="off"
                onChange={e => { setDocSearch(e.target.value); setShowDocDropdown(true); }}
                onFocus={() => setShowDocDropdown(true)}
                onKeyDown={e => e.key === 'Enter' && navigate(`/doctors?search=${encodeURIComponent(docSearch)}`)} />
              {showDocDropdown && docSearch && (
                <div className="fw-dropdown">
                  {filteredDocs.length === 0
                    ? <div className="fw-dropdown-item" style={{ color:'#6b8070' }}>No doctors found</div>
                    : filteredDocs.slice(0, 8).map(d => (
                      <div key={d._id} className="fw-dropdown-item"
                        onClick={() => { setDocSearch(d.name); setShowDocDropdown(false); navigate(`/doctors/${d._id}`); }}>
                        {d.image && <img src={d.image.startsWith('http') ? d.image : `${import.meta.env.VITE_BACKEND_URL || ''}${d.image}`} alt="" style={{ width:32, height:32, borderRadius:'50%', objectFit:'cover' }} onError={e => e.target.style.display = 'none'} />}
                        <div>
                          <div style={{ fontWeight:'600' }}>{d.name}</div>
                          <div style={{ fontSize:'12px', color:'#6b8070' }}>{d.speciality}</div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
          <button className="fw-search-btn"
            onClick={() => {
              if (activeTab === 'department') navigate('/departments');
              else navigate(`/doctors?search=${encodeURIComponent(docSearch)}`);
            }}>🔍 Search</button>
        </div>
      </div>

      {/* ═══════════════════════════════════
          DEPARTMENTS BROWSE
          ═══════════════════════════════════ */}
      <RevealSection style={{ padding:'clamp(32px,5vw,64px) clamp(16px,4vw,64px)', background:'#fff' }}>
        <div style={{ textAlign:'center', marginBottom:'40px' }}>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'32px', color:'#1a2e1e', marginBottom:'12px' }}>Browse by Department</h2>
          <p style={{ color:'#6b8070', fontSize:'15px' }}>Explore our specialised departments and find the right care for you</p>
        </div>
        <div style={{ display:'flex', gap:'14px', flexWrap:'wrap', justifyContent:'center', maxWidth:'1100px', margin:'0 auto 32px' }}>
          {departments.slice(0, 12).map((d) => (
            <button key={d.name} className="dept-pill" onClick={() => navigate('/departments')}>
              <span style={{ fontSize:'30px' }}>{d.icon}</span>
              <span className="dept-label">{d.name}</span>
            </button>
          ))}
        </div>
        <div style={{ textAlign:'center' }}>
          <button className="view-all-btn" onClick={() => navigate('/departments')}>View All Departments</button>
        </div>
      </RevealSection>

      {/* ═══════════════════════════════════
          TOP DOCTORS (no search bar)
          ═══════════════════════════════════ */}
      <RevealSection style={{ padding:'clamp(32px,5vw,64px) clamp(16px,4vw,64px)', background:'#faf8f4', backgroundImage:'url("https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=1400&auto=format&fit=crop&q=40")', backgroundSize:'cover', backgroundAttachment:'fixed', backgroundPosition:'center', position:'relative' }}>
        <div style={{ position:'absolute', inset:0, background:'rgba(250,248,244,0.95)' }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <div style={{ textAlign:'center', marginBottom:'40px' }}>
            <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'32px', color:'#1a2e1e', marginBottom:'12px' }}>Top Doctors to Book</h2>
            <p style={{ color:'#6b8070', fontSize:'15px' }}>Meet our trusted specialists — click any card to book an appointment</p>
          </div>
          {doctors.length === 0 ? (
            <div style={{ textAlign:'center', color:'#6b8070', padding:'60px 0' }}>
              <div style={{ fontSize:'48px', marginBottom:'16px' }}>👨‍⚕️</div>
              <p>No doctors available yet. They will appear here once added by admin.</p>
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))', gap:'16px', maxWidth:'1200px', margin:'0 auto' }}>
              {doctors.slice(0, 8).map((doc) => (
                <DoctorCard key={doc._id} doctor={doc} />
              ))}
            </div>
          )}
          <div style={{ textAlign:'center', marginTop:'40px' }}>
            <button className="view-all-btn" onClick={() => navigate('/doctors')}>View All Doctors</button>
          </div>
        </div>
      </RevealSection>

      {/* ═══════════════════════════════════
          WHY CHOOSE US
          ═══════════════════════════════════ */}
      <RevealSection style={{ padding:'clamp(32px,5vw,64px) clamp(16px,4vw,64px)', background:'#fff' }}>
        <div style={{ textAlign:'center', marginBottom:'48px' }}>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'32px', marginBottom:'12px', color:'#1a2e1e' }}>Why Choose Us?</h2>
          <p style={{ color:'#6b8070' }}>We are committed to providing exceptional healthcare services</p>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'28px', maxWidth:'1100px', margin:'0 auto' }}>
          {[
            { icon:'🩺', title:'Expert Doctors', desc:'Access to 200+ verified specialist doctors across all departments.' },
            { icon:'📅', title:'Easy Scheduling', desc:'Book appointments online in seconds, 24/7 from anywhere.' },
            { icon:'🔒', title:'Secure & Private', desc:'Your health data is encrypted and completely private.' },
            { icon:'⚡', title:'Quick Consultation', desc:'Get connected with doctors fast with minimal wait times.' },
          ].map((item) => (
            <div key={item.title} className="why-card">
              <div style={{ fontSize:'40px', marginBottom:'16px' }}>{item.icon}</div>
              <h3 style={{ fontFamily:'Playfair Display, serif', fontSize:'19px', marginBottom:'10px', color:'#1a2e1e' }}>{item.title}</h3>
              <p style={{ color:'#6b8070', fontSize:'14px', lineHeight:1.7 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* ═══════════════════════════════════════════════
          HEALTH BLOGS — cream bg, editorial style
          ═══════════════════════════════════════════════ */}
      <RevealSection style={{ padding:'clamp(36px,6vw,72px) clamp(16px,4vw,64px)', background:'linear-gradient(180deg, #f7f3eb 0%, #faf8f4 100%)', borderTop:'1px solid #e8dfd0' }}>
        <div style={{ textAlign:'center', marginBottom:'48px' }}>
          <div style={{ display:'inline-block', background:'rgba(74,124,89,0.1)', border:'1px solid rgba(74,124,89,0.2)', padding:'5px 16px', borderRadius:'99px', fontSize:'12px', color:'#4a7c59', fontWeight:'700', letterSpacing:'1px', textTransform:'uppercase', marginBottom:'14px' }}>Health Insights</div>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'34px', color:'#1a2e1e', marginBottom:'12px' }}>
            <em>Stories, Tips &amp; Expert Advice</em>
          </h2>
          <p style={{ color:'#6b8070', fontSize:'15px', maxWidth:'520px', margin:'0 auto', lineHeight:1.7 }}>
            Our doctors and specialists share knowledge to help you live healthier — one article at a time.
          </p>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:'24px', maxWidth:'1200px', margin:'0 auto 40px' }}>
          {blogs.map((b) => (
            <div key={b.title} className="blog-card" onClick={() => navigate('/about')}>
              {/* Coloured icon header */}
              <div className="blog-card-img" style={{ background:b.color }}>
                <span>{b.icon}</span>
                {/* decorative circles */}
                <div style={{ position:'absolute', top:'-20px', right:'-20px', width:'80px', height:'80px', borderRadius:'50%', background:'rgba(255,255,255,0.25)' }} />
                <div style={{ position:'absolute', bottom:'-12px', left:'-12px', width:'50px', height:'50px', borderRadius:'50%', background:'rgba(255,255,255,0.18)' }} />
              </div>
              <div style={{ padding:'24px 24px 28px', flex:1, display:'flex', flexDirection:'column' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'12px' }}>
                  <span style={{ fontSize:'11px', fontWeight:'700', color:b.accent, background:`${b.color}`, padding:'4px 10px', borderRadius:'99px', textTransform:'uppercase', letterSpacing:'0.8px' }}>{b.tag}</span>
                  <span style={{ fontSize:'11.5px', color:'#9ca3af' }}>· {b.readTime}</span>
                </div>
                <h3 style={{ fontFamily:'Playfair Display, serif', fontSize:'17px', color:'#1a2e1e', lineHeight:1.4, marginBottom:'12px', fontWeight:'700' }}>{b.title}</h3>
                <p style={{ fontSize:'13.5px', color:'#6b8070', lineHeight:1.75, fontStyle:'italic', flex:1, marginBottom:'20px' }}>{b.excerpt}</p>
                <button className="blog-read-btn">Read Article <span>→</span></button>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign:'center' }}>
          <button className="view-all-btn" onClick={() => navigate('/about')}>View All Articles</button>
        </div>
      </RevealSection>

      {/* ═══════════════════════════════════════════════
          PATIENT REVIEWS — cream, italic, elegant
          ═══════════════════════════════════════════════ */}
      <RevealSection style={{ padding:'clamp(36px,6vw,72px) clamp(16px,4vw,64px)', background:'#faf8f4', borderTop:'1px solid #e8dfd0', position:'relative', overflow:'hidden' }}>
        {/* Big decorative quote behind everything */}
        <div style={{ position:'absolute', top:'-20px', left:'50%', transform:'translateX(-50%)', fontSize:'300px', lineHeight:1, color:'rgba(74,124,89,0.04)', fontFamily:'Playfair Display,serif', userSelect:'none', pointerEvents:'none', zIndex:0 }}>❝</div>

        <div style={{ position:'relative', zIndex:1 }}>
          <div style={{ textAlign:'center', marginBottom:'48px' }}>
            <div style={{ display:'inline-block', background:'rgba(74,124,89,0.1)', border:'1px solid rgba(74,124,89,0.2)', padding:'5px 16px', borderRadius:'99px', fontSize:'12px', color:'#4a7c59', fontWeight:'700', letterSpacing:'1px', textTransform:'uppercase', marginBottom:'14px' }}>Patient Stories</div>
            <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'34px', color:'#1a2e1e', marginBottom:'12px' }}>
              <em>What Our Patients Say</em>
            </h2>
            <p style={{ color:'#6b8070', fontSize:'15px', maxWidth:'480px', margin:'0 auto' }}>
              Real words from real patients who trusted us with their health journey.
            </p>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'24px', maxWidth:'1200px', margin:'0 auto' }}>
            {reviews.map((r) => (
              <div key={r.name} className="review-card">
                <div className="review-quote">❝</div>
                <div className="review-stars">{'★'.repeat(r.rating)}</div>
                <p className="review-text">"{r.text}"</p>
                <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                  <div className="review-avatar">{r.avatar}</div>
                  <div>
                    <div style={{ fontWeight:'700', fontSize:'14px', color:'#1a2e1e' }}>{r.name}</div>
                    <div style={{ fontSize:'12px', color:'#6b8070' }}>{r.location} · {r.dept}</div>
                  </div>
                  <div style={{ marginLeft:'auto', background:'#e8f5e9', color:'#4a7c59', fontSize:'11px', fontWeight:'700', padding:'4px 10px', borderRadius:'99px' }}>Verified</div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom decorative line */}
          <div style={{ textAlign:'center', marginTop:'52px' }}>
            <div style={{ display:'inline-flex', gap:'8px', alignItems:'center' }}>
              {['⭐','⭐','⭐','⭐','⭐'].map((s,i) => <span key={i} style={{ fontSize:'22px' }}>{s}</span>)}
            </div>
            <p style={{ fontFamily:'Playfair Display, serif', fontSize:'18px', color:'#1a2e1e', marginTop:'10px', fontStyle:'italic' }}>
              "4.9 out of 5 — based on 3,200+ verified reviews"
            </p>
          </div>
        </div>
      </RevealSection>

      {/* ═══════════════════════════════════
          CTA BANNER
          ═══════════════════════════════════ */}
      <section style={{ padding:'clamp(32px,5vw,64px) clamp(16px,4vw,48px)', background:'linear-gradient(135deg, #2d5a3d, #4a7c59)', color:'#fff', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, backgroundImage:'url("https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?w=1200&auto=format&fit=crop&q=50")', backgroundSize:'cover', backgroundPosition:'center', opacity:0.08 }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'clamp(24px,4vw,38px)', marginBottom:'16px' }}>Ready to Book Your Appointment?</h2>
          <p style={{ opacity:.85, fontSize:'16px', maxWidth:'500px', margin:'0 auto 32px' }}>Join thousands of patients who trust Genx Nursing Home for their healthcare needs.</p>
          <div style={{ display:'flex', gap:'16px', justifyContent:'center', flexWrap:'wrap' }}>
            <button className="hero-cta-btn" onClick={() => navigate('/doctors')}>Find a Doctor →</button>
            <button className="hero-outline-btn" onClick={() => navigate('/contact')}>Contact Us</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
