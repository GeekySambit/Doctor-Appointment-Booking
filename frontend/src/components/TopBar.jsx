import { useEffect, useState } from 'react';

/* ─────────────────────────────────────────────────────
   Google Translate initialiser — injected once globally
───────────────────────────────────────────────────────*/
function loadGoogleTranslate() {
  if (window._gtLoaded) return;
  window._gtLoaded = true;

  // Define the callback BEFORE loading the script
  window.googleTranslateElementInit = function () {
    new window.google.translate.TranslateElement(
      {
        pageLanguage: 'en',
        includedLanguages: 'en,hi,bn,te,ta,mr,gu,kn,ml,pa,or,as,ur,es,fr,de,zh-CN,ja,ar,ru,pt,ko',
        layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
        autoDisplay: false,
      },
      'google_translate_element'
    );
  };

  const script = document.createElement('script');
  script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  script.async = true;
  document.body.appendChild(script);
}

/* ─────────────────────────────────────────────────────
   Geolocation popup — shown once per browser session
───────────────────────────────────────────────────────*/
const GeoPopup = ({ onClose }) => {
  const [status, setStatus] = useState('idle'); // idle | loading | granted | denied

  const requestLocation = () => {
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStatus('granted');
        // Store coordinates so the app can use them if needed
        sessionStorage.setItem('userLat', pos.coords.latitude);
        sessionStorage.setItem('userLng', pos.coords.longitude);
        setTimeout(onClose, 1400);
      },
      () => {
        setStatus('denied');
        setTimeout(onClose, 1800);
      },
      { timeout: 10000 }
    );
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(13,35,24,0.62)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 99999, padding: '16px',
      animation: 'geoFadeIn .35s ease both',
    }}>
      <style>{`
        @keyframes geoFadeIn { from{opacity:0;transform:scale(0.94)} to{opacity:1;transform:scale(1)} }
        @keyframes spin { to{transform:rotate(360deg)} }
      `}</style>
      <div style={{
        background: '#fff', borderRadius: '20px', padding: '36px 32px',
        maxWidth: '380px', width: '100%', textAlign: 'center',
        boxShadow: '0 20px 60px rgba(13,35,24,0.3)',
        border: '1px solid #d4e8d8',
      }}>
        {/* Icon */}
        <div style={{
          width: '72px', height: '72px', borderRadius: '50%',
          background: 'linear-gradient(135deg,#4a7c59,#2d5a3d)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          boxShadow: '0 8px 24px rgba(74,124,89,0.3)',
        }}>
          {status === 'loading' ? (
            <i className="fas fa-spinner" style={{ color: '#fff', fontSize: '28px', animation: 'spin 1s linear infinite' }}></i>
          ) : status === 'granted' ? (
            <i className="fas fa-circle-check" style={{ color: '#fff', fontSize: '28px' }}></i>
          ) : status === 'denied' ? (
            <i className="fas fa-location-crosshairs" style={{ color: '#fff', fontSize: '28px' }}></i>
          ) : (
            <i className="fas fa-location-dot" style={{ color: '#fff', fontSize: '28px' }}></i>
          )}
        </div>

        {status === 'idle' && (
          <>
            <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: '20px', color: '#1a2e1e', marginBottom: '10px' }}>
              Allow Location Access
            </h3>
            <p style={{ color: '#6b8070', fontSize: '14px', lineHeight: 1.7, marginBottom: '24px' }}>
              Genx Nursing Home would like to access your location to show you nearby doctors and personalise your experience.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                onClick={requestLocation}
                style={{
                  padding: '11px 28px', borderRadius: '10px', border: 'none',
                  background: 'linear-gradient(135deg,#4a7c59,#2d5a3d)',
                  color: '#fff', fontSize: '14px', fontWeight: '700', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '8px',
                  boxShadow: '0 4px 14px rgba(74,124,89,0.3)',
                }}>
                <i className="fas fa-location-dot"></i> Allow
              </button>
              <button
                onClick={onClose}
                style={{
                  padding: '11px 24px', borderRadius: '10px',
                  border: '1.5px solid #d4e8d8', background: '#fff',
                  color: '#6b8070', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                }}>
                Not Now
              </button>
            </div>
          </>
        )}

        {status === 'loading' && (
          <>
            <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: '20px', color: '#1a2e1e', marginBottom: '10px' }}>
              Detecting Location…
            </h3>
            <p style={{ color: '#6b8070', fontSize: '14px' }}>Please allow location access in your browser.</p>
          </>
        )}

        {status === 'granted' && (
          <>
            <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: '20px', color: '#4a7c59', marginBottom: '10px' }}>
              Location Detected!
            </h3>
            <p style={{ color: '#6b8070', fontSize: '14px' }}>Your location has been saved for a better experience.</p>
          </>
        )}

        {status === 'denied' && (
          <>
            <h3 style={{ fontFamily: 'Playfair Display,serif', fontSize: '20px', color: '#1a2e1e', marginBottom: '10px' }}>
              Location Not Shared
            </h3>
            <p style={{ color: '#6b8070', fontSize: '14px', marginBottom: '18px' }}>
              That's okay! You can still browse and book appointments normally.
            </p>
            <button onClick={onClose} style={{ padding: '10px 28px', borderRadius: '10px', border: 'none', background: '#4a7c59', color: '#fff', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
              Continue
            </button>
          </>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────
   Translate Dropdown — hidden until triggered
───────────────────────────────────────────────────────*/
const TranslateWidget = ({ onClose }) => (
  <div style={{
    position: 'absolute', top: '100%', right: 0,
    background: '#fff', borderRadius: '12px',
    boxShadow: '0 12px 40px rgba(13,35,24,0.18)',
    border: '1px solid #d4e8d8',
    padding: '16px', minWidth: '260px', zIndex: 10001,
    animation: 'geoFadeIn .2s ease both',
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
      <span style={{ fontSize: '13px', fontWeight: '700', color: '#1a2e1e' }}>
        <i className="fas fa-language" style={{ marginRight: '7px', color: '#4a7c59' }}></i>
        Select Language
      </span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b8070', fontSize: '16px', lineHeight: 1 }}>
        <i className="fas fa-times"></i>
      </button>
    </div>
    {/* The actual Google Translate element renders here */}
    <div id="google_translate_element" style={{ fontSize: '14px' }}></div>
    <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '10px', textAlign: 'center' }}>
      Powered by Google Translate
    </p>
  </div>
);

/* ─────────────────────────────────────────────────────
   MAIN TOPBAR
───────────────────────────────────────────────────────*/
const TopBar = () => {
  const [showGeo, setShowGeo] = useState(false);
  const [showTranslate, setShowTranslate] = useState(false);

  useEffect(() => {
    // Load Google Translate script once
    loadGoogleTranslate();

    // Show geolocation popup once per session (not on admin/doctor pages)
    const isAdminPage = window.location.pathname.includes('/admin') || window.location.pathname.includes('/doctor');
    const alreadyAsked = sessionStorage.getItem('geoAsked');
    if (!isAdminPage && !alreadyAsked) {
      const timer = setTimeout(() => {
        sessionStorage.setItem('geoAsked', '1');
        setShowGeo(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  // Close translate dropdown when clicking outside
  useEffect(() => {
    if (!showTranslate) return;
    const handler = (e) => {
      if (!e.target.closest('#translate-wrapper')) {
        setShowTranslate(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showTranslate]);

  return (
    <>
      <style>{`
        @keyframes geoFadeIn { from{opacity:0;transform:scale(0.94)} to{opacity:1;transform:scale(1)} }
        @keyframes spin { to{transform:rotate(360deg)} }

        /* Hide Google's ugly top banner when translate is active */
        .goog-te-banner-frame { display:none !important; }
        body { top:0 !important; }
        .skiptranslate { display:none !important; }

        /* Style the Google Translate select */
        #google_translate_element select {
          width:100%; padding:9px 12px; border-radius:8px;
          border:1.5px solid #d4e8d8; font-size:14px;
          color:#1a2e1e; background:#faf8f4;
          outline:none; cursor:pointer;
          font-family:'DM Sans',sans-serif;
        }
        #google_translate_element select:focus {
          border-color:#4a7c59;
          box-shadow:0 0 0 3px rgba(74,124,89,0.12);
        }
        #google_translate_element .goog-te-gadget {
          font-family:'DM Sans',sans-serif !important;
          font-size:0 !important;
        }
        #google_translate_element .goog-te-gadget span { display:none; }
        #google_translate_element .goog-te-gadget a { display:none; }

        .topbar-desktop {
          background:linear-gradient(90deg,#2d5a3d,#4a7c59);
          color:#e8f5e9; padding:8px 48px;
          display:flex; gap:32px; font-size:13px;
          flex-wrap:wrap; align-items:center;
          position:relative; z-index:300;
        }
        .translate-btn {
          margin-left:auto; display:flex; align-items:center; gap:7px;
          background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.3);
          color:#e8f5e9; padding:5px 14px; border-radius:99px; cursor:pointer;
          font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif;
          transition:background 0.2s, transform 0.15s;
          white-space:nowrap;
        }
        .translate-btn:hover { background:rgba(255,255,255,0.25); transform:translateY(-1px); }

        @media (max-width: 900px) {
          .topbar-desktop { display:none !important; }
        }

        /* ── Mobile Translate Bar — shows below navbar on small screens ── */
        .topbar-mobile-translate {
          display:none;
          background:#2d5a3d; color:#e8f5e9;
          padding:8px 16px; font-size:12.5px;
          align-items:center; gap:10px;
          position:relative; z-index:299;
        }
        @media(max-width:900px) {
          .topbar-mobile-translate { display:flex; }
        }
        .mobile-translate-dropdown {
          position:fixed; bottom:0; left:0; right:0;
          background:#fff; border-radius:20px 20px 0 0;
          box-shadow:0 -8px 40px rgba(13,35,24,0.25);
          border-top:2px solid #d4e8d8;
          padding:24px 20px 32px; z-index:99998;
          animation:slideUp .3s cubic-bezier(0.22,1,0.36,1) both;
        }
        @keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
        .mobile-translate-overlay {
          position:fixed; inset:0; background:rgba(13,35,24,0.5);
          z-index:99997;
        }
      `}</style>

      {/* Geolocation popup */}
      {showGeo && <GeoPopup onClose={() => setShowGeo(false)} />}

      {/* ── Desktop TopBar ── */}
      <div className="topbar-desktop">
        <span style={{ display:'flex', alignItems:'center', gap:'6px' }}>
          <i className="fas fa-phone" style={{ fontSize:'11px' }}></i> Emergency : 1234567890
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:'6px' }}>
          <i className="fas fa-clock" style={{ fontSize:'11px' }}></i> 10:00am – 10:00pm
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:'6px' }}>
          <i className="fas fa-envelope" style={{ fontSize:'11px' }}></i> help@genxnursing.com
        </span>

        {/* Translate button */}
        <div id="translate-wrapper" style={{ marginLeft:'auto', position:'relative' }}>
          <button
            className="translate-btn"
            onClick={() => setShowTranslate(o => !o)}
          >
            <i className="fas fa-language" style={{ fontSize:'14px' }}></i>
            Translate
            <i className={`fas fa-chevron-${showTranslate ? 'up' : 'down'}`} style={{ fontSize:'10px' }}></i>
          </button>

          {showTranslate && (
            <TranslateWidget onClose={() => setShowTranslate(false)} />
          )}
        </div>
      </div>

      {/* ── Mobile Translate Strip (shown on mobile, below navbar) ── */}
      <MobileTranslateStrip />
    </>
  );
};

/* ── Mobile translate strip ── */
const MobileTranslateStrip = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="topbar-mobile-translate">
        <i className="fas fa-globe" style={{ fontSize:'13px' }}></i>
        <span style={{ flex:1 }}>Tap to translate this website</span>
        <button
          onClick={() => setOpen(true)}
          style={{
            background:'rgba(255,255,255,0.2)', border:'1px solid rgba(255,255,255,0.35)',
            color:'#e8f5e9', padding:'4px 14px', borderRadius:'99px',
            fontSize:'12px', fontWeight:'600', cursor:'pointer',
            fontFamily:'DM Sans,sans-serif',
          }}>
          <i className="fas fa-language" style={{ marginRight:'5px' }}></i>Translate
        </button>
      </div>

      {open && (
        <>
          <div className="mobile-translate-overlay" onClick={() => setOpen(false)} />
          <div className="mobile-translate-dropdown">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
              <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'18px', color:'#1a2e1e', margin:0 }}>
                <i className="fas fa-language" style={{ marginRight:'8px', color:'#4a7c59' }}></i>
                Select Language
              </h3>
              <button onClick={() => setOpen(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'#6b8070', fontSize:'20px' }}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div id="google_translate_element" style={{ marginBottom:'12px' }}></div>
            <p style={{ fontSize:'11px', color:'#94a3b8', textAlign:'center', margin:0 }}>
              Powered by Google Translate
            </p>
          </div>
        </>
      )}
    </>
  );
};

export default TopBar;
