import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { toast } from 'react-toastify';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home',        path: '/' },
    { label: 'About',       path: '/about' },
    { label: 'Departments', path: '/departments' },
    { label: 'Doctors',     path: '/doctors' },
    { label: 'Contact',     path: '/contact' },
  ];

  const handleLogout = () => { logout(); toast.success('Logged out successfully'); navGo('/'); };
  const isActive = (path) => location.pathname === path;
  const navGo = (path) => { navigate(path); window.scrollTo({ top: 0, behavior: 'smooth' }); setMenuOpen(false); };

  return (
    <>
      <style>{`
        .nav-link-btn {
          padding:20px 14px; border:none; background:none; font-size:14.5px;
          cursor:pointer; font-weight:500; border-bottom:3px solid transparent;
          transition:color 0.2s, border-color 0.2s; font-family:'DM Sans',sans-serif;
          position:relative;
        }
        .nav-link-btn:hover { color:#4a7c59 !important; border-bottom-color:#4a7c59 !important; }
        .nav-book-btn {
          padding:10px 22px; border:2px solid #4a7c59; border-radius:8px;
          background:none; color:#4a7c59; font-size:14px; font-weight:600;
          transition:background 0.22s, color 0.22s, transform 0.18s, box-shadow 0.2s;
          font-family:'DM Sans',sans-serif;
        }
        .nav-book-btn:hover { background:#4a7c59; color:#fff; transform:translateY(-2px); box-shadow:0 5px 16px rgba(74,124,89,0.3); }
        .nav-login-btn {
          padding:10px 20px; border:none; background:none; color:#1a2e1e;
          font-size:14px; font-weight:600; transition:color 0.2s; font-family:'DM Sans',sans-serif;
        }
        .nav-login-btn:hover { color:#4a7c59; }
        .hamburger-btn { display:none; flex-direction:column; gap:5px; background:none; border:none; cursor:pointer; padding:8px; flex-shrink:0; }
        @media (max-width:900px) {
          .nav-links-desktop { display:none !important; }
          .nav-actions-desktop { display:none !important; }
          .hamburger-btn { display:flex !important; }
        }
        .mobile-menu {
          position:absolute; top:100%; left:0; right:0; background:#fff;
          border-top:2px solid #d4e8d8; padding:12px 0;
          box-shadow:0 8px 24px rgba(45,90,61,0.18); z-index:199;
          max-height:0; overflow:hidden;
          transition:max-height 0.35s cubic-bezier(0.22,1,0.36,1), opacity 0.3s ease, padding 0.3s ease;
          opacity:0;
        }
        .mobile-menu.open { max-height:600px; opacity:1; padding:12px 0; }
        .mobile-link {
          display:block; width:100%; padding:14px 24px; border:none; background:none;
          text-align:left; font-size:15px; font-weight:500; color:#1a2e1e; cursor:pointer;
          transition:background 0.18s, color 0.18s; font-family:'DM Sans',sans-serif;
        }
        .mobile-link:hover, .mobile-link.active { background:#e8f5e9; color:#4a7c59; }
        .mobile-book {
          display:block; width:calc(100% - 48px); margin:8px 24px; padding:12px;
          background:#4a7c59; color:#fff; border:none; border-radius:8px;
          font-size:15px; font-weight:600; cursor:pointer;
          transition:background 0.2s; font-family:'DM Sans',sans-serif;
        }
        .mobile-book:hover { background:#2d5a3d; }
        @media (max-width:480px) {
          .mobile-link { padding:12px 18px; font-size:14px; }
          .mobile-book { width:calc(100% - 36px); margin:6px 18px; }
        }
        .nav-user-btn {
          padding:8px 16px; border:none; background:#e8f5e9; color:#4a7c59;
          border-radius:8px; font-size:14px; font-weight:600;
          transition:background 0.2s; font-family:'DM Sans',sans-serif; cursor:pointer;
        }
        .nav-user-btn:hover { background:#c8e6c9; }
        .nav-logout-btn {
          padding:8px 16px; border:none; background:#ef4444; color:#fff;
          border-radius:8px; font-size:14px; font-weight:600;
          font-family:'DM Sans',sans-serif; transition:background 0.2s; cursor:pointer;
        }
        .nav-logout-btn:hover { background:#dc2626; }
      `}</style>

      <nav style={{ background:'#fff', borderBottom:'1px solid #d4e8d8', padding:'0 clamp(12px,3vw,48px)', display:'flex', alignItems:'center', position:'sticky', top:0, zIndex:200, boxShadow:'0 2px 12px rgba(45,90,61,0.08)', overflow:'visible' }}>
        {/* Brand */}
        <div onClick={() => navGo('/')} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'14px 0', marginRight:'auto', cursor:'pointer' }}>
          <div style={{ width:'50px', height:'50px', background:'linear-gradient(135deg, #4a7c59, #2d5a3d)', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 3px 10px rgba(45,90,61,0.3)', transition:'transform 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.transform='scale(1.06)'}
            onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}>
            <svg width="28" height="28" viewBox="0 0 30 30" fill="none">
              <rect x="11" y="3" width="8" height="24" rx="3" fill="white"/>
              <rect x="3" y="11" width="24" height="8" rx="3" fill="white"/>
            </svg>
          </div>
          <div>
            <div style={{ fontFamily:'Playfair Display, serif', fontSize:'clamp(14px,2.5vw,19px)', color:'#1a2e1e', lineHeight:1, fontWeight:'700' }}>Genx Nursing Home</div>
            <div style={{ fontSize:'10px', color:'#6b8070', textTransform:'uppercase', letterSpacing:'.7px' }}>Super Speciality Hospital</div>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <div className="nav-links-desktop" style={{ display:'flex', gap:'2px' }}>
          {navLinks.map((link) => (
            <button key={link.label} onClick={() => navGo(link.path)} className="nav-link-btn"
              style={{ color: isActive(link.path) ? '#4a7c59' : '#3d5a45', borderBottom: `3px solid ${isActive(link.path) ? '#4a7c59' : 'transparent'}` }}>
              {link.label}
            </button>
          ))}
        </div>

        {/* Desktop Actions — NO search bar */}
        <div className="nav-actions-desktop" style={{ display:'flex', gap:'10px', marginLeft:'16px', alignItems:'center' }}>
          <button className="nav-book-btn" onClick={() => navGo('/doctors')}>Book Appointment</button>
          {user ? (
            <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
              <button className="nav-user-btn" onClick={() => navGo('/my-profile')}
                style={{ display:'flex', alignItems:'center', gap:'7px', padding:'6px 14px 6px 6px' }}>
                <span style={{ width:'28px', height:'28px', borderRadius:'50%', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', flexShrink:0 }}>
                  {user.image
                    ? <img src={user.image.startsWith('http') ? user.image : `${import.meta.env.VITE_BACKEND_URL || ''}${user.image}`} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                    : <span style={{ fontSize:'14px', color:'#fff', fontWeight:'700' }}>{user.name?.[0]?.toUpperCase()}</span>}
                </span>
                <span>{user.name?.split(' ')[0]}</span>
              </button>
              <button className="nav-logout-btn" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <button className="nav-login-btn" onClick={() => navGo('/login')}>LOGIN</button>
          )}
        </div>

        {/* Hamburger */}
        <button className="hamburger-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          <span style={{ display:'block', width:'24px', height:'2.5px', background: menuOpen ? '#4a7c59' : '#1a2e1e', transition:'all 0.3s', transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }} />
          <span style={{ display:'block', width:'24px', height:'2.5px', background:'#4a7c59', transition:'all 0.3s', opacity: menuOpen ? 0 : 1 }} />
          <span style={{ display:'block', width:'24px', height:'2.5px', background: menuOpen ? '#4a7c59' : '#1a2e1e', transition:'all 0.3s', transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }} />
        </button>

        {/* Mobile Menu — NO search bar */}
        <div className={`mobile-menu${menuOpen ? ' open' : ''}`}>
        {navLinks.map((link) => (
          <button key={link.label} className={`mobile-link${isActive(link.path) ? ' active' : ''}`} onClick={() => navGo(link.path)}>{link.label}</button>
        ))}
        <button className="mobile-book" onClick={() => navGo('/doctors')}>
          <i className="fas fa-calendar-check" style={{marginRight:'8px'}}></i>Book Appointment
        </button>
        {user ? (
          <>
            <button className="mobile-link" onClick={() => navGo('/my-profile')} style={{ display:'flex', alignItems:'center', gap:'10px' }}>
              <span style={{ width:'26px', height:'26px', borderRadius:'50%', background:'linear-gradient(135deg,#4a7c59,#2d5a3d)', display:'inline-flex', alignItems:'center', justifyContent:'center', overflow:'hidden', flexShrink:0 }}>
                {user?.image ? <img src={user.image.startsWith('http') ? user.image : `${import.meta.env.VITE_BACKEND_URL || ''}${user.image}`} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : <span style={{ fontSize:'13px', color:'#fff', fontWeight:'700' }}>{user?.name?.[0]?.toUpperCase()}</span>}
              </span>
              My Profile ({user?.name?.split(' ')[0]})
            </button>
            <button className="mobile-link" onClick={handleLogout} style={{ color:'#ef4444' }}>Logout</button>
          </>
        ) : (
          <button className="mobile-link" onClick={() => navGo('/login')}>Login</button>
        )}
        </div>
      </nav>
    </>
  );
};

export default Navbar;
