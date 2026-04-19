import { useNavigate } from 'react-router-dom';

const Footer = () => {
  const navigate = useNavigate();

  const go = (path) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer>
      <style>{`
        .footer-link { color:#94a3b8; cursor:pointer; font-size:14px; transition:color 0.2s; display:block; margin-bottom:8px; background:none; border:none; text-align:left; font-family:'DM Sans',sans-serif; padding:0; }
        .footer-link:hover { color:#6b9e7a; }
        .footer-service { color:#94a3b8; font-size:14px; margin-bottom:8px; cursor:pointer; background:none; border:none; text-align:left; font-family:'DM Sans',sans-serif; padding:0; display:block; transition:color 0.2s; }
        .footer-service:hover { color:#6b9e7a; }
      `}</style>
      <div style={{ background:'#1a2e1e', color:'#cbd5e1', padding:'clamp(32px,5vw,60px) clamp(16px,4vw,48px) 40px', display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap:'40px' }}>
        {/* Brand */}
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'16px', cursor:'pointer' }} onClick={() => go('/')}>
            <div style={{ width:'44px', height:'44px', background:'linear-gradient(135deg, #4a7c59, #2d5a3d)', borderRadius:'10px', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <svg width="24" height="24" viewBox="0 0 30 30" fill="none"><rect x="11" y="3" width="8" height="24" rx="3" fill="white"/><rect x="3" y="11" width="24" height="8" rx="3" fill="white"/></svg>
            </div>
            <div>
              <div style={{ fontFamily:'Playfair Display, serif', fontSize:'18px', color:'#fff', fontWeight:'700' }}>Genx Nursing Home</div>
              <div style={{ fontSize:'10px', color:'#6b8070', textTransform:'uppercase', letterSpacing:'.5px' }}>Super Speciality Hospital</div>
            </div>
          </div>
          <p style={{ fontSize:'13.5px', lineHeight:1.8, color:'#94a3b8' }}>
            Providing world-class healthcare with compassion and cutting-edge technology. Your health, our priority.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ color:'#fff', fontFamily:'Playfair Display, serif', fontSize:'17px', marginBottom:'16px' }}>Quick Links</h4>
          {[
            { label:'Home', path:'/' },
            { label:'About Us', path:'/about' },
            { label:'Departments', path:'/departments' },
            { label:'Our Doctors', path:'/doctors' },
            { label:'Contact', path:'/contact' },
          ].map(({label, path}) => (
            <button key={label} className="footer-link" onClick={() => go(path)}>→ {label}</button>
          ))}
        </div>

        {/* Services */}
        <div>
          <h4 style={{ color:'#fff', fontFamily:'Playfair Display, serif', fontSize:'17px', marginBottom:'16px' }}>Our Services</h4>
          {['General Medicine','Dental Care','Cardiology','Orthopedics','Pediatrics','Neurology','Gynecology','Dermatology'].map((s) => (
            <button key={s} className="footer-service" onClick={() => go('/departments')}>→ {s}</button>
          ))}
        </div>

        {/* Contact */}
        <div>
          <h4 style={{ color:'#fff', fontFamily:'Playfair Display, serif', fontSize:'17px', marginBottom:'16px' }}>Contact Info</h4>
          <div style={{ fontSize:'14px', color:'#94a3b8', lineHeight:2.2 }}>
            <div>📞 Emergency: 1234567890</div>
            <div>✉️ <a href="mailto:help@genxnursing.com" style={{ color:'#94a3b8', transition:'color 0.2s' }} onMouseEnter={e=>e.target.style.color='#6b9e7a'} onMouseLeave={e=>e.target.style.color='#94a3b8'}>help@genxnursing.com</a></div>
            <div>🕐 Mon–Sat: 10am – 10pm</div>
            <div>📍 Newtown, Kolkata, West Bengal, India</div>
          </div>
          <button
            onClick={() => go('/contact')}
            style={{ marginTop:'16px', padding:'10px 20px', background:'#4a7c59', color:'#fff', border:'none', borderRadius:'8px', fontSize:'14px', fontWeight:'600', cursor:'pointer', transition:'background 0.2s, transform 0.18s', fontFamily:'DM Sans,sans-serif' }}
            onMouseEnter={e=>{ e.target.style.background='#2d5a3d'; e.target.style.transform='translateY(-2px)'; }}
            onMouseLeave={e=>{ e.target.style.background='#4a7c59'; e.target.style.transform='translateY(0)'; }}
          >Get In Touch</button>
        </div>
      </div>

      <div style={{ background:'#0d1f11', color:'#6b8070', textAlign:'center', padding:'16px', fontSize:'13px' }}>
        <div>All rights Reserved © Genx Nursing Home – 2025</div>
        <div style={{ marginTop:'4px' }}>Made With ❤️ From India</div>
      </div>
    </footer>
  );
};

export default Footer;
