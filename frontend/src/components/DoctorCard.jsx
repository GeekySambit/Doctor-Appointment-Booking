import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext'; // 1. Added context import
import snehaImg    from '../assets/sneha-kapoor.jpg';
import arjunImg    from '../assets/arjun-mehta-profile.webp';
import rohitImg    from '../assets/rohit-das-profile.jpg';
import ananyaImg   from '../assets/ananya-roy-profile.jpg';
import vikramImg   from '../assets/vikram-bose-profile.jpg';
import meenaImg    from '../assets/meena-joshi-profile.webp';
import sureshImg   from '../assets/suresh-pillai-profile.jpg';

const LOCAL_IMAGES = {
  'sneha.kapoor@clinic.com':  snehaImg,
  'arjun.mehta@clinic.com':   arjunImg,
  'rohit.das@clinic.com':     rohitImg,
  'ananya.roy@clinic.com':    ananyaImg,
  'vikram.bose@clinic.com':   vikramImg,
  'meena.joshi@clinic.com':   meenaImg,
  'suresh.pillai@clinic.com': sureshImg,
};

const DoctorCard = ({ doctor }) => {
  const navigate = useNavigate();
  const { backendUrl } = useApp(); // 2. Pull backendUrl from context

  // 3. Updated Image Resolver logic
  const resolveImg = (imgPath, email) => {
    if (imgPath) {
      if (imgPath.startsWith('http')) return imgPath;
      
      // Strip /api from the URL to find the root /uploads folder
      const baseUrl = backendUrl ? backendUrl.replace('/api', '') : '';
      return `${baseUrl}${imgPath}`;
    }
    return LOCAL_IMAGES[email] || null;
  };

  const resolvedImage = resolveImg(doctor.image, doctor.email);

  const handleImgError = (e) => {
    const local = LOCAL_IMAGES[doctor.email];
    if (local && e.currentTarget.getAttribute('src') !== local) {
      e.currentTarget.src = local;
    } else {
      e.currentTarget.style.display = 'none';
      const parent = e.currentTarget.parentNode;
      if (parent) {
        parent.innerHTML = '<div style="font-size:48px;display:flex;align-items:center;justify-content:center;width:100%;height:100%">' + String.fromCodePoint(0x1F468,0x200D,0x2695,0xFE0F) + '</div>';
      }
    }
  };

  return (
    <>
    <style>{`
      /* Your existing styles remain exactly the same */
      .dc-card {
        background:#fff;
        border-radius:16px;
        overflow:hidden;
        box-shadow:0 4px 24px rgba(45,90,61,0.08);
        cursor:pointer;
        transition:transform .25s, box-shadow .25s;
        border:1px solid #d4e8d8;
        display:flex;
        flex-direction:row;
        align-items:stretch;
        width:100%;
      }
      .dc-card:hover {
        transform:translateY(-4px);
        box-shadow:0 14px 40px rgba(74,124,89,0.18);
      }
      .dc-img-wrap {
        width:110px;
        min-width:110px;
        background:linear-gradient(135deg,#e8f5e9,#c8e6c9);
        display:flex;
        align-items:center;
        justify-content:center;
        overflow:hidden;
        flex-shrink:0;
      }
      .dc-img-wrap img {
        width:100%;
        height:100%;
        object-fit:cover;
        object-position:top center;
      }
      .dc-body {
        padding:14px 16px;
        display:flex;
        flex-direction:column;
        justify-content:center;
        flex:1;
        min-width:0;
      }
      .dc-avail-dot { width:7px; height:7px; border-radius:50%; flex-shrink:0; }
      .dc-name {
        font-family:'Playfair Display',serif;
        font-size:16px; color:#1a2e1e;
        margin:4px 0 2px;
        white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
      }
      .dc-degree {
        font-size:12px; color:#4a7c59; font-weight:500;
        white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
      }
      .dc-divider { border:none; border-top:1px solid #d4e8d8; margin:10px 0; }
      .dc-footer { display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; }
      .dc-spec-badge {
        font-size:11px; color:#3d5a45; background:#e8f5e9;
        padding:3px 9px; border-radius:99px; font-weight:500;
        white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:120px;
      }
      .dc-fee { font-size:13px; color:#1a2e1e; font-weight:700; flex-shrink:0; }
      @media(max-width:380px){
        .dc-card { flex-direction:column; }
        .dc-img-wrap { width:100%; height:130px; min-width:unset; }
      }
    `}</style>
    <div
      className="dc-card"
      onClick={() => navigate(`/doctors/${doctor._id}`)}
    >
      <div className="dc-img-wrap">
        {resolvedImage
          ? <img src={resolvedImage} alt={doctor.name} onError={handleImgError} />
          : <div style={{ fontSize:'48px' }}>👨‍⚕️</div>
        }
      </div>
      <div className="dc-body">
        <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
          <div className="dc-avail-dot" style={{ background: doctor.available ? '#22c55e' : '#ef4444' }} />
          <span style={{ fontSize:'11px', color: doctor.available ? '#22c55e' : '#ef4444', fontWeight:'500' }}>
            {doctor.available ? 'Available' : 'Unavailable'}
          </span>
        </div>
        <h3 className="dc-name">{doctor.name}</h3>
        <p className="dc-degree">{doctor.degree}</p>
        <hr className="dc-divider" />
        <div className="dc-footer">
          <span className="dc-spec-badge" title={doctor.speciality}>{doctor.speciality}</span>
          <span className="dc-fee">₹{doctor.fees}</span>
        </div>
      </div>
    </div>
    </>
  );
};

export default DoctorCard;