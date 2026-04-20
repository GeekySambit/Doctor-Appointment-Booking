import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

const DoctorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, backendUrl } = useApp();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [booking, setBooking] = useState(false);

  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM',
    '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM',
    '04:30 PM', '05:00 PM', '06:00 PM', '07:00 PM',
  ];

  /* ─── Image Resolver for Render Production ─── */
  const resolveImage = (imgPath) => {
    if (!imgPath) return null;
    if (imgPath.startsWith('http')) return imgPath;
    // Strip /api from backendUrl to access the root /uploads folder
    const baseUrl = backendUrl.replace('/api', '');
    return `${baseUrl}${imgPath}`;
  };

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/doctors/${id}`);
        if (data.success) setDoctor(data.doctor);
        else toast.error('Doctor not found');
      } catch {
        toast.error('Failed to load doctor');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id, backendUrl]);

  const handleBook = async () => {
    if (!token) { navigate('/login'); return; }
    if (!selectedDate || !selectedTime) { toast.warning('Please select date and time'); return; }

    setBooking(true);
    try {
      const slotDate = selectedDate.split('-').reverse().join('_');
      const { data } = await axios.post(
        `${backendUrl}/appointments/book`,
        { docId: id, slotDate, slotTime: selectedTime },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success('Appointment booked successfully! 🎉');
        navigate('/my-appointments');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return (
    <div className="page-enter" style={{ textAlign: 'center', padding: '100px', color: '#64748b' }}>
      <div style={{ fontSize: '40px', marginBottom: '16px' }}>⏳</div>
      <p>Loading doctor profile...</p>
    </div>
  );

  if (!doctor) return (
    <div style={{ textAlign: 'center', padding: '100px', color: '#64748b' }}>
      <div style={{ fontSize: '40px', marginBottom: '16px' }}>❌</div>
      <p>Doctor not found.</p>
    </div>
  );

  const getDateOptions = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const bookedSlots = doctor.slots_booked?.[selectedDate?.split('-').reverse().join('_')] || [];

  return (
    <div>
      <style>{`
        .dd-outer { padding: clamp(20px,4vw,40px) clamp(16px,4vw,48px); max-width: 1100px; margin: 0 auto; }
        .dd-layout { display:flex; gap:clamp(20px,3vw,40px); flex-wrap:wrap; }
        .dd-profile-col { width: clamp(220px,28vw,260px); flex-shrink:0; }
        .dd-booking-col { flex:1; min-width:280px; }
        .dd-date-grid { display:flex; gap:8px; flex-wrap:wrap; }
        .dd-time-grid { display:flex; gap:8px; flex-wrap:wrap; }
        @media(max-width:700px){
          .dd-profile-col { width:100% !important; }
          .dd-profile-photo { width:120px !important; height:120px !important; }
        }
        @media(max-width:420px){
          .dd-date-grid button { min-width:50px !important; padding:8px 6px !important; }
          .dd-time-grid button { font-size:11px !important; padding:7px 8px !important; }
        }
      `}</style>
    <div className="dd-outer">
      <button
        onClick={() => navigate('/doctors')}
        style={{
          background: 'none', border: 'none',
          color: '#4a7c59', cursor: 'pointer',
          fontSize: '14px', marginBottom: '24px',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}
      >
        ← Back to Doctors
      </button>

      <div className="dd-layout">
        {/* Doctor profile */}
        <div className="dd-profile-col">
          <div style={{
            background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
            borderRadius: '16px', padding: '32px',
            textAlign: 'center', marginBottom: '20px',
            border: '1px solid #99f6e4',
          }}>
            {doctor.image ? (
              <img
                src={doctor.image.startsWith('http') ? doctor.image : `${import.meta.env.VITE_BACKEND_URL || ''}${doctor.image}`}
                alt={doctor.name}
                style={{ width: '160px', height: '160px', objectFit: 'cover', borderRadius: '50%', border: '4px solid #4a7c59' }}
                onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='block'; }}
              />
            ) : null}
            {(!doctor.image) && <div style={{ fontSize: '80px' }}>👨‍⚕️</div>}
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '22px', color: '#0f172a', marginTop: '16px' }}>
              {doctor.name}
            </h2>
            <p style={{ color: '#4a7c59', fontWeight: '500', fontSize: '14px', marginTop: '4px' }}>
              {doctor.degree}
            </p>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              marginTop: '12px', padding: '4px 12px',
              background: doctor.available ? '#dcfce7' : '#fee2e2',
              borderRadius: '99px',
            }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: doctor.available ? '#22c55e' : '#ef4444' }} />
              <span style={{ fontSize: '12px', color: doctor.available ? '#15803d' : '#dc2626', fontWeight: '600' }}>
                {doctor.available ? 'Available' : 'Not Available'}
              </span>
            </div>
          </div>

          {/* Details */}
          <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0' }}>
            {[
              { label: 'Speciality', value: doctor.speciality },
              { label: 'Experience', value: doctor.experience },
              { label: 'Consultation Fee', value: `₹${doctor.fees}` },
            ].map(({ label, value }) => (
              <div key={label} style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '.5px' }}>
                  {label}
                </div>
                <div style={{ fontSize: '15px', color: '#0f172a', fontWeight: '600', marginTop: '2px' }}>{value}</div>
              </div>
            ))}
            <div>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: '6px' }}>
                About Doctor
              </div>
              <p style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.7 }}>{doctor.about}</p>
            </div>
          </div>
        </div>

        {/* Booking panel */}
        <div className="dd-booking-col">
          <div style={{ background: '#fff', borderRadius: '16px', padding: '32px', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(0,0,0,.06)' }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '22px', color: '#0f172a', marginBottom: '24px' }}>
              📅 Book Your Appointment
            </h3>

            {/* Date selection */}
            <div style={{ marginBottom: '28px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '10px' }}>
                Select Date
              </label>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {getDateOptions().map((date) => {
                  const d = new Date(date);
                  return (
                    <button
                      key={date}
                      onClick={() => { setSelectedDate(date); setSelectedTime(''); }}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1.5px solid',
                        borderColor: selectedDate === date ? '#4a7c59' : '#e2e8f0',
                        background: selectedDate === date ? '#e8f5e9' : '#fff',
                        color: selectedDate === date ? '#4a7c59' : '#334155',
                        cursor: 'pointer',
                        textAlign: 'center',
                        minWidth: '60px',
                        fontSize: '12px',
                        fontWeight: selectedDate === date ? '600' : '400',
                      }}
                    >
                      <div style={{ fontWeight: '700', fontSize: '16px' }}>{d.getDate()}</div>
                      <div>{d.toLocaleDateString('en', { month: 'short' })}</div>
                      <div style={{ color: '#94a3b8', fontSize: '11px' }}>{d.toLocaleDateString('en', { weekday: 'short' })}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time slots */}
            {selectedDate && (
              <div style={{ marginBottom: '28px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '10px' }}>
                  Select Time Slot
                </label>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {timeSlots.map((time) => {
                    const isBooked = bookedSlots.includes(time);
                    const isSelected = selectedTime === time;
                    return (
                      <button
                        key={time}
                        onClick={() => !isBooked && setSelectedTime(time)}
                        disabled={isBooked}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '8px',
                          border: '1.5px solid',
                          borderColor: isBooked ? '#fca5a5' : isSelected ? '#4a7c59' : '#e2e8f0',
                          background: isBooked ? '#fef2f2' : isSelected ? '#e8f5e9' : '#fff',
                          color: isBooked ? '#ef4444' : isSelected ? '#4a7c59' : '#334155',
                          cursor: isBooked ? 'not-allowed' : 'pointer',
                          fontSize: '13px',
                          fontWeight: isSelected ? '600' : '400',
                          opacity: isBooked ? 0.6 : 1,
                          textDecoration: isBooked ? 'line-through' : 'none',
                        }}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Summary */}
            {selectedDate && selectedTime && (
              <div style={{
                background: '#e8f5e9', borderRadius: '12px',
                padding: '16px 20px', marginBottom: '24px',
                border: '1px solid #99f6e4',
              }}>
                <p style={{ fontSize: '14px', color: '#0f172a', fontWeight: '500' }}>
                  📋 Your Booking: <strong>{new Date(selectedDate).toDateString()}</strong> at <strong>{selectedTime}</strong>
                </p>
                <p style={{ fontSize: '13px', color: '#4a7c59', marginTop: '4px' }}>
                  Consultation Fee: ₹{doctor.fees}
                </p>
              </div>
            )}

            {/* Clinic Location Map */}
            <div style={{ marginBottom: '28px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '10px' }}>
                📍 Clinic Location — Navi Mumbai
              </label>
              <div style={{
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1.5px solid #d4e8d8',
                boxShadow: '0 4px 16px rgba(74,124,89,0.10)',
              }}>
                <iframe
                  title="Clinic Location - Navi Mumbai"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d60361.12345678901!2d73.0063!3d19.0330!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c2e2c05b3e35%3A0x8d4c5e8a5a6bcdb7!2sNavi%20Mumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1710000000000!5m2!1sen!2sin"
                  width="100%"
                  height="220"
                  style={{ border: 'none', display: 'block' }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <p style={{ fontSize: '12px', color: '#6b8070', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                🏥 MedCare Clinic, Sector 17, Navi Mumbai, Maharashtra — 400706
              </p>
            </div>

            {/* Book button */}
            <button
              onClick={handleBook}
              disabled={booking || !doctor.available}
              style={{
                width: '100%', padding: '16px',
                borderRadius: '12px', border: 'none',
                background: doctor.available ? 'linear-gradient(135deg, #4a7c59, #2d5a3d)' : '#94a3b8',
                color: '#fff', fontSize: '16px', fontWeight: '600',
                cursor: doctor.available ? 'pointer' : 'not-allowed',
                transition: 'transform .2s',
              }}
              onMouseEnter={e => doctor.available && (e.target.style.transform = 'scale(1.02)')}
              onMouseLeave={e => (e.target.style.transform = 'scale(1)')}
            >
              {booking ? '⏳ Booking...' : doctor.available ? '✅ Book Appointment' : '❌ Doctor Not Available'}
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default DoctorDetail;
