import { Link, Navigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { useAuth } from '../hooks/useAuth';
import logo from '../assets/logo.png';
import './Landing.css';

const FEATURES = [
  ['Patient Management', 'நோயாளி விவரங்களை எளிதாக நிர்வகிக்கலாம்.'],
  ['Appointment Management', 'சந்திப்பு நேரங்களை ஒழுங்குபடுத்தலாம்.'],
  ['Digital Records', 'மருத்துவ பதிவுகளை டிஜிட்டலாகப் பாதுகாக்கலாம்.'],
  ['Prescription Management', 'மருந்துச் சீட்டுகளை விரைவாக உருவாக்கலாம்.'],
  ['Clinic Administration', 'கிளினிக் செயல்பாடுகளை ஒருங்கிணைக்கலாம்.'],
  ['Dashboard', 'அன்றாட நிலவரங்களை ஒரே இடத்தில் பார்க்கலாம்.'],
];

const BENEFITS = [
  'ஒழுங்கான கிளினிக் நிர்வாகம்',
  'எளிமையான நோயாளி பதிவு',
  'பாதுகாப்பான மின்னணு பதிவுகள்',
  'சிக்கலற்ற அன்றாடச் செயல்பாடுகள்',
];

const STEPS = [
  'Register Your Account',
  'Set Up Your Clinic',
  'Manage Patient Information',
  'Organize Daily Clinic Activities',
];

const WHATSAPP_NUMBER = '919597911062'; // 91 = இந்தியா குறியீடு
const DEMO_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'வணக்கம், Me & Doctor Clinic OS Demo பார்க்க விரும்புகிறேன்.'
)}`;

export default function Landing() {
  const { session, loading } = useAuth();

  // Android app: skip the marketing page entirely.
  if (Capacitor.isNativePlatform()) {
    if (loading) return null;
    return <Navigate to={session ? '/dashboard' : '/login'} replace />;
  }

  // Web: logged-in doctors go straight to their dashboard.
  if (!loading && session) return <Navigate to="/dashboard" replace />;

  return (
    <div className="lp">
      <div className="lp-topbar">A Product by UNGA KADAI DIGITAL</div>

      <header className="lp-nav">
        <div className="lp-brand">
          <img src={logo} alt="Me & Doctor" />
          <div>
            <strong>Me & Doctor</strong>
            <small>Clinic OS</small>
          </div>
        </div>
        <nav>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#benefits">Benefits</a>
          <a href="#how">How It Works</a>
          <a href="#about">About Us</a>
        </nav>
        <div className="lp-actions">
          <Link to="/login" className="btn btn-outline">Login</Link>
          <Link to="/login?mode=signup" className="btn btn-gold">Get Started →</Link>
        </div>
      </header>

      <section id="home" className="lp-hero">
        <div>
          <span className="pill">Me & Doctor Clinic OS</span>
          <h1>
            உங்கள் கிளினிக்.<br />உங்கள் கட்டுப்பாடு.<br />ஒரே மென்பொருளில்.
          </h1>
          <p className="en">Your Clinic. Simplified.</p>
          <p>
            உங்கள் கிளினிக்கின் அன்றாட நிர்வாகத்தை ஒழுங்கமைக்க
            உதவும் Me & Doctor Clinic OS.
          </p>
          <div className="lp-cta">
            <Link to="/login?mode=signup" className="btn btn-gold">இப்போதே தொடங்குங்கள்</Link>
            <a
              href={DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              ▷ Demo பார்க்கவும்
            </a>
          </div>
        </div>
        <img className="lp-hero-img" src="/hero-dashboard.png" alt="Clinic OS dashboard" />
      </section>

      <section id="about" className="lp-section center">
        <span className="pill">Meet Me & Doctor – Your Clinic OS</span>
        <h2>உங்கள் கிளினிக்கிற்கான டிஜிட்டல் நிர்வாகத் துணை.</h2>
      </section>

      <section id="features" className="lp-section">
        <p className="eyebrow center">Core Features</p>
        <h2 className="center">கிளினிக்கிற்கான முக்கிய அம்சங்கள்</h2>
        <div className="grid3">
          {FEATURES.map(([t, d]) => (
            <div className="card" key={t}>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="benefits" className="lp-section split">
        <img src="/doctor.jpg" alt="Doctor using tablet" />
        <div>
          <p className="eyebrow">Benefits for independent clinics</p>
          <h2>மருத்துவ சேவையில் கவனம் செலுத்துங்கள். நிர்வாகத்தை எளிமைப்படுத்துங்கள்.</h2>
          <div className="grid2">
            {BENEFITS.map((b) => (
              <div className="card small" key={b}>✓ {b}</div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="lp-section">
        <p className="eyebrow center">How It Works</p>
        <h2 className="center">எளிதான 4 படிநிலைகள்</h2>
        <div className="grid4">
          {STEPS.map((s, i) => (
            <div className="card step" key={s}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {s}
            </div>
          ))}
        </div>
        <div className="pricing">
          <p>எளிமையான கிளினிக் நிர்வாகம். தெளிவான கட்டணம்.</p>
          <h3>கட்டண விவரங்கள் விரைவில் அறிவிக்கப்படும்.</h3>
          <small>Pricing details coming soon.</small>
        </div>
      </section>

      <section className="lp-final">
        <h2>உங்கள் கிளினிக்கின் டிஜிட்டல் பயணத்தைத் தொடங்குங்கள்.</h2>
        <p>Take Your Clinic to the Next Level.</p>
        <Link to="/login?mode=signup" className="btn btn-gold">Get Started</Link>
        <a
          href={DEMO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost"
        >
          Book a Demo
        </a>
      </section>

      <footer className="lp-footer">
        <div className="lp-brand light">
          <img src={logo} alt="" />
          <strong>Me & Doctor – Clinic OS</strong>
        </div>
        <p>© 2026 Me & Doctor – Clinic OS. Built by UNGA KADAI DIGITAL for Tamil Nadu clinics.</p>
      </footer>
    </div>
  );
}
