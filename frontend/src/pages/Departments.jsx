import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const departments = [
  { icon:'fa-tooth',         fa:'fas', name:'Dental & Oral Health', desc:'Comprehensive dental care including orthodontics, oral surgery, implants, and cosmetic dentistry.', specialties:['General Dentistry','Orthodontics','Oral Surgery','Periodontics'] },
  { icon:'fa-heart-pulse',   fa:'fas', name:'Cardiology', desc:'Expert heart care with advanced diagnostics, interventional cardiology, and cardiac surgery.', specialties:['Interventional Cardiology','Cardiac Surgery','Echocardiography','Heart Failure'] },
  { icon:'fa-bone',          fa:'fas', name:'Orthopedics', desc:'Complete bone, joint, and musculoskeletal care including sports medicine and joint replacement.', specialties:['Joint Replacement','Sports Medicine','Spine Surgery','Fracture Care'] },
  { icon:'fa-baby',          fa:'fas', name:'Pediatrics', desc:'Specialized healthcare for infants, children, and adolescents with compassionate child-friendly care.', specialties:['Neonatology','Pediatric Surgery','Child Development','Vaccinations'] },
  { icon:'fa-venus',         fa:'fas', name:'Gynecology & Obstetrics', desc:'Complete women\'s health care from routine checkups to complex gynecological procedures and maternity.', specialties:['Prenatal Care','Gynecological Surgery','Fertility','Menopause'] },
  { icon:'fa-spa',           fa:'fas', name:'Dermatology', desc:'Treatment of all skin, hair, and nail conditions with advanced laser and cosmetic dermatology.', specialties:['Skin Disorders','Cosmetic Dermatology','Hair Treatment','Laser Therapy'] },
  { icon:'fa-ear-listen',    fa:'fas', name:'ENT (Ear, Nose & Throat)', desc:'Diagnosis and treatment of disorders related to ears, nose, throat, and related head-neck structures.', specialties:['Hearing Disorders','Sinusitis','Throat Surgery','Head & Neck'] },
  { icon:'fa-brain',         fa:'fas', name:'Neurology', desc:'Expert care for brain, spinal cord, and nervous system disorders including stroke and epilepsy management.', specialties:['Stroke Care','Epilepsy','Parkinson\'s','Headache Clinic'] },
  { icon:'fa-lungs',         fa:'fas', name:'Pulmonology', desc:'Diagnosis and treatment of respiratory diseases including asthma, COPD, and lung infections.', specialties:['Asthma & Allergy','Sleep Disorders','Lung Cancer','Respiratory ICU'] },
  { icon:'fa-ribbon',        fa:'fas', name:'Oncology', desc:'Comprehensive cancer care with chemotherapy, radiation, surgical oncology and palliative care.', specialties:['Medical Oncology','Radiation Therapy','Surgical Oncology','Palliative Care'] },
  { icon:'fa-shield-virus',  fa:'fas', name:'Urology', desc:'Treatment of urinary system and male reproductive health conditions with minimally invasive approaches.', specialties:['Kidney Stones','Prostate Care','Incontinence','Robotic Surgery'] },
  { icon:'fa-stethoscope',   fa:'fas', name:'General Medicine', desc:'Primary care and internal medicine for comprehensive adult health, preventive care and chronic disease management.', specialties:['Preventive Care','Diabetes','Hypertension','General Checkup'] },
  { icon:'fa-bacterium',     fa:'fas', name:'Gastroenterology', desc:'Treatment of digestive system disorders including the stomach, intestines, liver, and pancreas.', specialties:['Endoscopy','Liver Disorders','IBD','Colonoscopy'] },
  { icon:'fa-filter',        fa:'fas', name:'Nephrology', desc:'Specialized care for kidney diseases, hypertension, and dialysis services with transplant coordination.', specialties:['Kidney Disease','Dialysis','Transplant','Hypertension'] },
  { icon:'fa-x-ray',         fa:'fas', name:'Radiology & Imaging', desc:'State-of-the-art MRI, CT, X-ray, ultrasound, and interventional radiology services.', specialties:['MRI & CT Scan','Ultrasound','X-Ray','Interventional'] },
  { icon:'fa-head-side-virus',fa:'fas', name:'Psychiatry & Mental Health', desc:'Compassionate mental health care for anxiety, depression, addiction, and psychiatric disorders.', specialties:['Anxiety & Depression','Addiction','Child Psychiatry','Counseling'] },
  { icon:'fa-joint',         fa:'fas', name:'Rheumatology', desc:'Expert management of arthritis, autoimmune diseases, and other musculoskeletal conditions.', specialties:['Arthritis','Lupus','Fibromyalgia','Osteoporosis'] },
  { icon:'fa-eye',           fa:'fas', name:'Ophthalmology', desc:'Complete eye care from routine exams to advanced cataract, retina, and LASIK surgery.', specialties:['Cataract Surgery','LASIK','Retina Care','Glaucoma'] },
  { icon:'fa-droplet',       fa:'fas', name:'Hematology', desc:'Diagnosis and treatment of blood disorders, blood cancers, and coagulation problems.', specialties:['Blood Disorders','Leukemia','Anemia','Coagulation'] },
  { icon:'fa-syringe',       fa:'fas', name:'Endocrinology', desc:'Treatment of hormonal and metabolic disorders including diabetes, thyroid, and adrenal conditions.', specialties:['Diabetes','Thyroid Disorders','Hormonal Imbalance','Obesity'] },
];

const Departments = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = departments.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.desc.toLowerCase().includes(search.toLowerCase()) ||
    d.specialties.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="page-enter">
      <style>{`
        .dept-card {
          background:#fff;
          border-radius:16px;
          border:1px solid #d4e8d8;
          padding:28px;
          transition:transform 0.25s, box-shadow 0.25s, border-color 0.25s;
          cursor:pointer;
        }
        .dept-card:hover {
          transform:translateY(-6px);
          box-shadow:0 16px 40px rgba(74,124,89,0.18);
          border-color:#4a7c59;
        }
        .dept-card:hover .dept-card-icon { background:#4a7c59; color:#fff; }
        .dept-card-icon {
          width:56px; height:56px; border-radius:14px;
          background:#e8f5e9; display:flex; align-items:center; justify-content:center;
          font-size:24px; color:#4a7c59; margin-bottom:14px;
          transition:background 0.25s, color 0.25s;
        }
        .dept-book-btn {
          width:100%; padding:10px; margin-top:16px;
          background:#4a7c59; color:#fff; border:none;
          border-radius:8px; font-size:13px; font-weight:600;
          cursor:pointer; transition:background 0.2s, transform 0.18s;
          font-family:'DM Sans',sans-serif;
          display:flex; align-items:center; justify-content:center; gap:8px;
        }
        .dept-book-btn:hover { background:#2d5a3d; transform:translateY(-1px); }
        .dept-search { padding:14px 24px; border-radius:99px; border:2px solid #d4e8d8; font-size:15px; width:min(480px,90%); outline:none; transition:border-color 0.2s, box-shadow 0.2s; font-family:'DM Sans',sans-serif; }
        .dept-search:focus { border-color:#4a7c59; box-shadow:0 0 0 3px rgba(74,124,89,0.12); }
        @media(max-width:640px){
          .dept-search { width:95% !important; padding:12px 16px !important; font-size:14px !important; }
          .dept-card { padding:20px !important; }
        }
      `}</style>

      {/* Hero */}
      <section style={{
        background:'linear-gradient(135deg, #2d5a3d 0%, #4a7c59 60%, #6b9e7a 100%)',
        color:'#fff', padding:'clamp(40px,6vw,64px) clamp(16px,4vw,48px)', textAlign:'center', position:'relative', overflow:'hidden',
      }}>
        <div style={{ position:'absolute', inset:0, backgroundImage:'url("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=1400&auto=format&fit=crop&q=60")', backgroundSize:'cover', backgroundPosition:'center', opacity:0.12 }} />
        <div style={{ position:'relative', zIndex:1 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(255,255,255,0.15)', padding:'6px 18px', borderRadius:'99px', fontSize:'13px', marginBottom:'16px', backdropFilter:'blur(4px)' }}>
            <i className="fas fa-hospital"></i> {departments.length} Specialized Departments
          </div>
          <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'clamp(28px, 5vw, 44px)', marginBottom:'12px', lineHeight:1.2 }}>
            Our Medical Departments
          </h1>
          <p style={{ fontSize:'16px', opacity:.85, marginBottom:'32px', maxWidth:'560px', margin:'0 auto 32px' }}>
            World-class specialized care across every medical discipline — all under one roof.
          </p>
          <input
            className="dept-search"
            placeholder="Search departments or specialties..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ background:'#fff', color:'#1a2e1e' }}
          />
        </div>
      </section>

      {/* Grid */}
      <section style={{ padding:'clamp(28px,5vw,56px) clamp(16px,4vw,48px)', background:'#faf8f4', minHeight:'60vh' }}>
        <div style={{ maxWidth:'1300px', margin:'0 auto' }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign:'center', color:'#6b8070', padding:'80px 0' }}>
              <i className="fas fa-magnifying-glass" style={{ fontSize:'56px', marginBottom:'16px', display:'block', color:'#d4e8d8' }}></i>
              <p style={{ fontSize:'16px' }}>No departments match your search.</p>
            </div>
          ) : (
            <>
              <p style={{ color:'#6b8070', fontSize:'14px', marginBottom:'28px' }}>
                Showing {filtered.length} department{filtered.length !== 1 ? 's' : ''}
              </p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'24px' }}>
                {filtered.map((dept) => (
                  <div key={dept.name} className="dept-card">
                    <div className="dept-card-icon">
                      <i className={`${dept.fa} ${dept.icon}`}></i>
                    </div>
                    <h3 style={{ fontFamily:'Playfair Display, serif', fontSize:'19px', color:'#1a2e1e', marginBottom:'10px' }}>{dept.name}</h3>
                    <p style={{ color:'#6b8070', fontSize:'13.5px', lineHeight:1.75, marginBottom:'16px' }}>{dept.desc}</p>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:'6px', marginBottom:'4px' }}>
                      {dept.specialties.map(s => (
                        <span key={s} style={{ fontSize:'11.5px', background:'#e8f5e9', color:'#2d5a3d', padding:'4px 10px', borderRadius:'99px', fontWeight:'500' }}>{s}</span>
                      ))}
                    </div>
                    <button className="dept-book-btn" onClick={() => navigate('/doctors')}>
                      <i className="fas fa-calendar-check"></i> Book Appointment
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default Departments;
