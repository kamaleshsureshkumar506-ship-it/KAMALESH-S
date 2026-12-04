import {
  ReadOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import Seal from '../components/Seal.jsx';

export default function LandingPage({ onUserLogin }) {
  return (
    <div className="landing-page">
      {/* Floating particles */}
      <div className="landing-particles">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 6}s`,
            animationDuration: `${4 + Math.random() * 6}s`,
            width: `${3 + Math.random() * 6}px`,
            height: `${3 + Math.random() * 6}px`,
          }} />
        ))}
      </div>

      <div className="landing-content">
        <div className="landing-seal-anim">
          <Seal size={120} />
        </div>
        <h1 className="landing-title">கவிஞன் கமலேஷ்</h1>
        <p className="landing-subtitle">Tamil Kavithai • முத்திரை</p>
        <p className="landing-desc">
          காதல், தமிழ், நட்பு — தமிழ் வரிகளில் உங்கள் இதயம் தேடும் ஒவ்வொரு கவிதையும் இங்கே.
        </p>

        <div className="landing-buttons">
          <button className="landing-btn user-btn" onClick={onUserLogin}>
            <div className="landing-btn-icon">
              <ReadOutlined />
            </div>
            <div className="landing-btn-text">
              <span className="landing-btn-label">கவிதைகள் வாசிக்க</span>
              <span className="landing-btn-sub">READ POEMS</span>
            </div>
            <ArrowLeftOutlined className="landing-btn-lock" style={{ transform: 'rotate(180deg)' }} />
          </button>
        </div>

        <div className="landing-footer-text">
          © 2026 கவிஞன் கமலேஷ். அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.
        </div>
      </div>
    </div>
  );
}
