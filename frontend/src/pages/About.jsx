import doctorConsultation from '../assets/doctor-consultation.jpg';
import doctorBanner from '../assets/doctor-banner.jpg';

const About = () => {

  const milestones = [
    { year: '2009', icon: '🏥', title: 'Foundation', desc: 'Genx Nursing Home was established in Newtown, Kolkata with a vision to provide accessible, quality healthcare to the community.' },
    { year: '2011', icon: '👨‍⚕️', title: 'First Specialists', desc: 'Expanded from general medicine to include Cardiology and Orthopedics departments, bringing specialist care to the locality.' },
    { year: '2013', icon: '🔬', title: 'Diagnostics Wing', desc: 'Launched a state-of-the-art diagnostics and pathology lab, enabling in-house testing for faster, more accurate diagnoses.' },
    { year: '2015', icon: '🏆', title: 'Excellence Award', desc: 'Received the Bengal Healthcare Excellence Award for outstanding contribution to community health services.' },
    { year: '2017', icon: '🧬', title: 'Super Speciality', desc: 'Achieved Super Speciality status with 15+ departments including Neurology, Oncology, and Pediatric surgery.' },
    { year: '2020', icon: '💻', title: 'Digital Transformation', desc: 'Launched online appointment booking and telemedicine services, serving patients safely through the pandemic.' },
    { year: '2022', icon: '🌟', title: 'New Wing', desc: 'Inaugurated a 60-bed expansion wing with ICU, NICU, and advanced surgical theatres, doubling patient capacity.' },
    { year: '2024', icon: '🚀', title: 'Today & Beyond', desc: 'Now serving 10,000+ patients annually with 200+ specialist doctors. Continuing to set new benchmarks in healthcare.' },
  ];

  return (
    <div className="page-enter" style={{ overflow:'hidden' }}>
      <style>{`
        .about-value-card {
          background:#fff; border-radius:16px; padding:clamp(20px,3vw,32px);
          border:1px solid #d4e8d8; text-align:center;
          transition:box-shadow 0.25s, border-color 0.25s, transform 0.25s;
        }
        .about-value-card:hover { box-shadow:0 12px 36px rgba(74,124,89,0.16); border-color:#4a7c59; transform:translateY(-4px); }
        .about-mission { padding:clamp(32px,5vw,60px) clamp(16px,4vw,48px); display:flex; gap:clamp(24px,4vw,48px); flex-wrap:wrap; align-items:center; max-width:1100px; margin:0 auto; }
        .about-stat-grid { display:grid; grid-template-columns:1fr 1fr; gap:clamp(12px,2vw,20px); }
        .about-values-section { padding:clamp(32px,5vw,60px) clamp(16px,4vw,48px); background:#faf8f4; position:relative; }
        .about-values-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:clamp(16px,2.5vw,28px); }
        
        /* Timeline */
        .timeline-section { padding:clamp(32px,5vw,64px) clamp(16px,4vw,48px); background:#fff; }
        .timeline-container { max-width:900px; margin:0 auto; position:relative; }
        .timeline-line {
          position:absolute; left:50%; top:0; bottom:0; width:3px;
          background:linear-gradient(to bottom, #4a7c59, #2d5a3d, #7ec899);
          transform:translateX(-50%); border-radius:2px;
        }
        .timeline-item {
          display:flex; gap:0; align-items:flex-start; margin-bottom:48px; position:relative;
        }
        .timeline-item:nth-child(odd) { flex-direction:row; }
        .timeline-item:nth-child(even) { flex-direction:row-reverse; }
        .timeline-card {
          flex:1; max-width:calc(50% - 36px);
          background:#fff; border-radius:16px; padding:20px 24px;
          border:1px solid #d4e8d8; box-shadow:0 4px 20px rgba(74,124,89,0.08);
          transition:transform 0.25s, box-shadow 0.25s;
          position:relative;
        }
        .timeline-card:hover { transform:translateY(-3px); box-shadow:0 12px 36px rgba(74,124,89,0.16); }
        .timeline-item:nth-child(odd) .timeline-card::after {
          content:''; position:absolute; right:-12px; top:20px;
          border:6px solid transparent; border-left-color:#d4e8d8;
        }
        .timeline-item:nth-child(even) .timeline-card::after {
          content:''; position:absolute; left:-12px; top:20px;
          border:6px solid transparent; border-right-color:#d4e8d8;
        }
        .timeline-center {
          width:72px; flex-shrink:0; display:flex; flex-direction:column; align-items:center; padding-top:16px;
        }
        .timeline-dot {
          width:44px; height:44px; border-radius:50%;
          background:linear-gradient(135deg,#4a7c59,#2d5a3d);
          display:flex; align-items:center; justify-content:center;
          font-size:20px; box-shadow:0 0 0 4px #e8f5e9, 0 0 0 8px rgba(74,124,89,0.15);
          z-index:2; position:relative;
        }

        /* Banner */
        .about-banner {
          width:100%; height:clamp(220px,35vw,420px);
          object-fit:cover; object-position:center 20%;
          display:block;
          filter:brightness(0.88);
        }
        .about-banner-wrap {
          position:relative; overflow:hidden;
        }
        .about-banner-overlay {
          position:absolute; inset:0;
          background:linear-gradient(100deg, rgba(13,35,24,0.75) 0%, rgba(45,90,61,0.5) 50%, rgba(0,0,0,0.2) 100%);
          display:flex; align-items:center;
          padding:clamp(20px,5vw,60px) clamp(16px,5vw,80px);
        }

        /* Responsive timeline */
        @media(max-width:640px){
          .about-mission{flex-direction:column;}
          .timeline-line { left:20px !important; }
          .timeline-item { flex-direction:column !important; padding-left:52px; }
          .timeline-card { max-width:100% !important; }
          .timeline-card::after { display:none !important; }
          .timeline-center { position:absolute; left:0; top:0; width:44px; padding-top:0; }
          .consult-photo-wrap { right:8px; bottom:70px; }
        }
        @media(max-width:900px){
          .timeline-line { left:20px; }
          .timeline-item { flex-direction:column !important; padding-left:52px; }
          .timeline-card { max-width:100% !important; }
          .timeline-card::after { display:none !important; }
          .timeline-center { position:absolute; left:0; top:0; width:44px; padding-top:0; }
        }
      `}</style>

      {/* ── Banner image with text overlay ── */}
      <div className="about-banner-wrap">
        <img src={doctorBanner} alt="Genx Nursing Home" className="about-banner" />
        <div className="about-banner-overlay">
          <div>
            <div style={{
              display:'inline-flex', alignItems:'center', gap:'8px',
              background:'rgba(200,168,75,0.2)', border:'1px solid rgba(200,168,75,0.5)',
              padding:'5px 16px', borderRadius:'99px', fontSize:'12px',
              marginBottom:'16px', color:'#f0d87a', backdropFilter:'blur(4px)',
            }}>
              🏆 Trusted by 10,000+ Patients · Since 2009
            </div>
            <h1 style={{
              fontFamily:'Playfair Display,serif',
              fontSize:'clamp(26px,5vw,52px)',
              color:'#fff', marginBottom:'14px', lineHeight:1.15,
              textShadow:'0 2px 16px rgba(0,0,0,0.4)',
            }}>
              About <em style={{ color:'#7ec899' }}>Genx Nursing Home</em>
            </h1>
            <p style={{
              fontSize:'clamp(13px,1.8vw,16px)', color:'rgba(255,255,255,0.88)',
              maxWidth:'560px', lineHeight:1.75,
            }}>
              A super speciality hospital committed to delivering exceptional healthcare with compassion,
              expertise, and cutting-edge technology — rooted in Newtown, Kolkata.
            </p>
          </div>
        </div>
      </div>

      {/* ── Mission & Stats ── */}
      <div className="about-mission">
        <div style={{ flex:1, minWidth:'260px' }}>
          <div style={{
            display:'inline-block', background:'rgba(74,124,89,0.1)',
            border:'1px solid rgba(74,124,89,0.25)', padding:'4px 14px',
            borderRadius:'99px', fontSize:'12px', color:'#4a7c59',
            fontWeight:'700', letterSpacing:'1px', textTransform:'uppercase', marginBottom:'16px',
          }}>Our Mission</div>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(22px,3vw,32px)', color:'#1a2e1e', marginBottom:'20px', lineHeight:1.25 }}>
            Healing with Heart,<br/><em style={{ color:'#4a7c59' }}>Excellence in Care</em>
          </h2>
          <p style={{ color:'#3d5a45', lineHeight:1.85, fontSize:'clamp(13px,1.5vw,15px)', marginBottom:'16px' }}>
            We are dedicated to providing the highest quality healthcare services to our patients in Newtown, Kolkata and beyond. Our team of experienced specialists works tirelessly to ensure that every patient receives personalized, compassionate care.
          </p>
          <p style={{ color:'#3d5a45', lineHeight:1.85, fontSize:'clamp(13px,1.5vw,15px)' }}>
            With state-of-the-art facilities and a patient-first approach, we strive to make healthcare accessible, affordable, and effective for everyone in our community.
          </p>
          <div style={{ marginTop:'24px', display:'flex', gap:'12px', flexWrap:'wrap' }}>
            {['✅ NABH Accredited', '🏥 24/7 Emergency', '🔒 Patient Privacy'].map(t => (
              <span key={t} style={{
                fontSize:'12.5px', background:'#e8f5e9', border:'1px solid #c8e6c9',
                padding:'6px 14px', borderRadius:'99px', color:'#2d5a3d', fontWeight:'600',
              }}>{t}</span>
            ))}
          </div>
        </div>
        <div style={{ flex:1, minWidth:'260px', borderRadius:'20px', overflow:'hidden', boxShadow:'0 16px 48px rgba(45,90,61,0.18)', border:'4px solid #c8e6c9' }}>
          <img
            src={doctorConsultation}
            alt="Our caring doctors in consultation"
            style={{ width:'100%', height:'100%', minHeight:'300px', objectFit:'cover', objectPosition:'center', display:'block' }}
          />
        </div>
      </div>

      {/* ── History Timeline ── */}
      <div className="timeline-section">
        <div style={{ textAlign:'center', marginBottom:'clamp(28px,4vw,52px)' }}>
          <div style={{
            display:'inline-block', background:'rgba(74,124,89,0.1)',
            border:'1px solid rgba(74,124,89,0.25)', padding:'4px 14px',
            borderRadius:'99px', fontSize:'12px', color:'#4a7c59',
            fontWeight:'700', letterSpacing:'1px', textTransform:'uppercase', marginBottom:'14px',
          }}>Our Journey</div>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(22px,3vw,36px)', color:'#1a2e1e', marginBottom:'12px' }}>
            15 Years of <em style={{ color:'#4a7c59' }}>Excellence</em>
          </h2>
          <p style={{ color:'#6b8070', maxWidth:'500px', margin:'0 auto', lineHeight:1.7 }}>
            From a single clinic to a full-fledged super-speciality hospital — our story of growth, dedication, and healing.
          </p>
        </div>

        <div className="timeline-container">
          <div className="timeline-line" />
          {milestones.map((m, i) => (
            <div key={m.year} className="timeline-item" style={{ position:'relative' }}>
              {/* Card */}
              <div className="timeline-card">
                <div style={{
                  display:'flex', alignItems:'center', gap:'10px', marginBottom:'10px',
                }}>
                  <span style={{
                    background:'linear-gradient(135deg,#4a7c59,#2d5a3d)',
                    color:'#fff', fontSize:'11px', fontWeight:'700',
                    padding:'3px 10px', borderRadius:'99px', letterSpacing:'0.5px',
                  }}>{m.year}</span>
                  <h3 style={{ margin:0, fontFamily:'Playfair Display,serif', fontSize:'16px', color:'#1a2e1e' }}>{m.title}</h3>
                </div>
                <p style={{ margin:0, fontSize:'13.5px', color:'#6b8070', lineHeight:1.7 }}>{m.desc}</p>
              </div>

              {/* Center dot */}
              <div className="timeline-center">
                <div className="timeline-dot">{m.icon}</div>
              </div>

              {/* Spacer for even items (opposite side) */}
              <div style={{ flex:1, maxWidth:'calc(50% - 36px)' }} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Core Values ── */}
      <div className="about-values-section">
        <div style={{ position:'absolute', inset:0, background:'rgba(250,248,244,0.93)' }} />
        <div style={{ position:'relative', zIndex:1, maxWidth:'1100px', margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:'clamp(24px,4vw,48px)' }}>
            <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(22px,3vw,32px)', color:'#1a2e1e', marginBottom:'12px' }}>Our Core Values</h2>
            <p style={{ color:'#6b8070' }}>The principles that guide everything we do</p>
          </div>
          <div className="about-values-grid">
            {[
              {icon:'❤️',title:'Compassion',desc:'We treat every patient with empathy, kindness and genuine concern for their wellbeing.'},
              {icon:'🎯',title:'Excellence',desc:'We pursue the highest standards in medical care, research, and patient safety.'},
              {icon:'🤝',title:'Integrity',desc:'We operate with complete transparency and uphold the highest ethical standards.'},
              {icon:'🔬',title:'Innovation',desc:'We embrace the latest medical advancements to provide cutting-edge treatments.'},
            ].map(item=>(
              <div key={item.title} className="about-value-card">
                <div style={{ fontSize:'clamp(28px,4vw,40px)', marginBottom:'14px' }}>{item.icon}</div>
                <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(15px,2vw,19px)', color:'#1a2e1e', marginBottom:'10px' }}>{item.title}</h3>
                <p style={{ color:'#6b8070', fontSize:'clamp(12px,1.3vw,14px)', lineHeight:1.7 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default About;
