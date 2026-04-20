const TopBar = () => (
  <>
    <style>{`
      @media (max-width: 900px) {
        .topbar-desktop { display: none !important; }
      }
    `}</style>
    <div className="topbar-desktop" style={{ background:'linear-gradient(90deg, #2d5a3d, #4a7c59)', color:'#e8f5e9', padding:'8px 48px', display:'flex', gap:'32px', fontSize:'13px', flexWrap:'wrap', alignItems:'center' }}>
      <span style={{ display:'flex', alignItems:'center', gap:'6px' }}>📞 Emergency Call : 1234567890</span>
      <span style={{ display:'flex', alignItems:'center', gap:'6px' }}>🕐 10:00am TO 10:00pm</span>
      <span style={{ display:'flex', alignItems:'center', gap:'6px' }}>✉️ help@genxnursing.com</span>
      <span style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:'6px' }}>🌐 English</span>
    </div>
  </>
);
export default TopBar;
