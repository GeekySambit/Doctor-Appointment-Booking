import { useState } from 'react';
import { useApp } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Contact = () => {
  const { backendUrl } = useApp();
  const [form, setForm] = useState({ name:'', email:'', subject:'', message:'' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!form.name || !form.email || !form.message) {
      toast.warn("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      // Correctly targets your Render backend: ...onrender.com/api/contact
      const { data } = await axios.post(`${backendUrl}/contact`, {
        name: form.name,
        email: form.email,
        message: `[Subject: ${form.subject}] ${form.message}`,
      });

      if (data.success) {
        toast.success('Message sent successfully! We will get back to you soon.');
        setForm({ name:'', email:'', subject:'', message:'' });
      } else {
        toast.error(data.message || 'Failed to send message');
      }
    } catch (err) {
      // Captures the specific error from your server if it fails
      toast.error(err.response?.data?.message || 'Failed to send message. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-enter">
      <style>{`
        .contact-input { width:100%; padding:12px 16px; border:1.5px solid #d4e8d8; border-radius:8px; font-size:14px; outline:none; transition:border-color 0.2s, box-shadow 0.2s; font-family:'DM Sans',sans-serif; background:#faf8f4; box-sizing:border-box; }
        .contact-input:focus { border-color:#4a7c59; box-shadow:0 0 0 3px rgba(74,124,89,0.1); background:#fff; }
        .contact-submit { width:100%; padding:14px; background:#4a7c59; color:#fff; border:none; border-radius:10px; font-size:15px; font-weight:600; cursor:pointer; transition:background 0.22s, transform 0.18s, box-shadow 0.2s; font-family:'DM Sans',sans-serif; letter-spacing:0.3px; }
        .contact-submit:hover:not(:disabled) { background:#2d5a3d; transform:translateY(-2px); box-shadow:0 6px 20px rgba(74,124,89,0.25); }
        .contact-submit:disabled { opacity:0.6; cursor:not-allowed; }
        .info-card { display:flex; gap:16px; margin-bottom:24px; align-items:flex-start; }
        .info-icon { width:48px; height:48px; background:#e8f5e9; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:22px; flex-shrink:0; }
        .contact-grid { padding:clamp(32px,5vw,60px) clamp(16px,4vw,48px); max-width:1100px; margin:0 auto; display:grid; grid-template-columns:repeat(auto-fit,minmax(280px,1fr)); gap:clamp(24px,4vw,48px); }
        @media(max-width:640px){
          .contact-grid { padding:24px 16px !important; }
          .contact-form-card { padding:24px 18px !important; }
        }
      `}</style>

      {/* Hero */}
      <section style={{ background:'linear-gradient(135deg, #2d5a3d, #4a7c59)', color:'#fff', padding:'clamp(40px,6vw,64px) clamp(16px,4vw,48px)', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, backgroundImage:'url("https://images.unsplash.com/photo-1504439468489-c8920d796a29?w=1200&auto=format&fit=crop&q=50")', backgroundSize:'cover', backgroundPosition:'center', opacity:0.13 }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'clamp(28px,5vw,44px)', marginBottom:'12px' }}>Contact Us</h1>
          <p style={{ fontSize:'16px', opacity:.85, maxWidth:'500px', margin:'0 auto' }}>We're here to help. Reach out for appointments, queries, or any assistance.</p>
        </div>
      </section>

      {/* Info + Form */}
      <section className='contact-grid'>
        {/* Info */}
        <div>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'26px', color:'#1a2e1e', marginBottom:'28px' }}>Get In Touch</h2>
          {[
            { icon:'📍', title:'Address', info:'Newtown, Kolkata, West Bengal, India' },
            { icon:'📞', title:'Emergency', info:'1234567890' },
            { icon:'✉️', title:'Email', info:'help@genxnursing.com' },
            { icon:'🕐', title:'Hours', info:'Mon–Sat: 10am – 10pm' },
          ].map(item => (
            <div key={item.title} className="info-card">
              <div className="info-icon">{item.icon}</div>
              <div>
                <div style={{ fontWeight:'700', color:'#1a2e1e', marginBottom:'3px', fontSize:'15px' }}>{item.title}</div>
                <div style={{ color:'#6b8070', fontSize:'14px' }}>{item.info}</div>
              </div>
            </div>
          ))}

          {/* Map */}
          <div style={{ marginTop:'8px', borderRadius:'16px', overflow:'hidden', border:'1px solid #d4e8d8', boxShadow:'0 4px 16px rgba(45,90,61,0.10)' }}>
            <iframe
              title="Genx Nursing Home Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3683.7328!2d88.4747!3d22.5958!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f89fa5a2b3c4d5%3A0x6e7f8a9b0c1d2e3f!2sNewtown%2C+Kolkata%2C+West+Bengal!5e0!3m2!1sen!2sin!4v1700000000000"
              width="100%"
              height="220"
              style={{ border:0, display:'block' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Form */}
        <div className='contact-form-card' style={{ background:'#fff', padding:'clamp(20px,3vw,36px)', borderRadius:'20px', boxShadow:'0 4px 24px rgba(45,90,61,0.10)', border:'1px solid #d4e8d8' }}>
          <h3 style={{ fontFamily:'Playfair Display, serif', fontSize:'22px', color:'#1a2e1e', marginBottom:'6px' }}>Send a Message</h3>
          <p style={{ fontSize:'13px', color:'#6b8070', marginBottom:'24px' }}>Fill in the form and we'll get back to you within 24 hours.</p>
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            <div>
              <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#3d5a45', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.5px' }}>Your Name *</label>
              <input className="contact-input" placeholder="e.g. Rahul Sharma" value={form.name} onChange={e => setForm({...form, name:e.target.value})} required />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#3d5a45', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.5px' }}>Email Address *</label>
              <input className="contact-input" type="email" placeholder="e.g. rahul@email.com" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#3d5a45', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.5px' }}>Subject *</label>
              <input className="contact-input" placeholder="e.g. Appointment Inquiry" value={form.subject} onChange={e => setForm({...form, subject:e.target.value})} required />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#3d5a45', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.5px' }}>Message *</label>
              <textarea className="contact-input" placeholder="Write your message here..." rows={5} value={form.message} onChange={e => setForm({...form, message:e.target.value})} required style={{ resize:'vertical', minHeight:'110px' }} />
            </div>
            <button type="submit" className="contact-submit" disabled={loading}>
              {loading ? '⏳ Sending...' : 'Send Message →'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
export default Contact;