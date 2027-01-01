import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import logo from '../assets/logo.png';

export default function Login() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(searchParams.get('mode') === 'signup' ? 'signup' : 'login'); // login | signup
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const handlePhoneChange = (e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));

  const routeAfterAuth = async () => {
    try {
      await api.get('/api/clinic');
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.status === 403 && err.response.data?.error === 'no_clinic_for_user') {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      if (phone.length !== 10) {
        setError('10 இலக்க மொபைல் எண் கொடுங்கள்.');
        return;
      }
      if (mode === 'signup') {
        if (password.length < 6) {
          setError('கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.');
          return;
        }
        const { session: newSession, alreadyRegistered } = await signUp(phone, password);
        if (alreadyRegistered) {
          setError('இந்த மொபைல் எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது. உள்நுழையுங்கள்.');
          setMode('login');
          setPassword('');
          return;
        }
        if (!newSession) {
          setInfo('கணக்கு உருவாக்கப்பட்டது. Support-ஐ தொடர்பு கொள்ளவும்.');
          setMode('login');
          setPassword('');
          return;
        }
      } else {
        await signIn(phone, password);
      }
      await routeAfterAuth();
    } catch (err) {
      console.error(`${mode} failed`, { code: err?.code, status: err?.status, message: err?.message });
      const msg = err?.message || '';
      if (/already registered|already exists/i.test(msg)) {
        setError('இந்த மொபைல் எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது. உள்நுழையுங்கள்.');
      } else if (/invalid login credentials/i.test(msg)) {
        setError('மொபைல் எண் அல்லது கடவுச்சொல் தவறு.');
      } else {
        setError(msg || 'முடியவில்லை. மீண்டும் முயற்சிக்கவும்.');
      }
    } finally {
      setBusy(false);
    }
  };

  const ready = phone.length === 10 && !!password;
  const inputCls =
    'mt-1 w-full bg-white border-2 border-[#e6dcc8] rounded-xl px-4 py-2.5 text-base text-[#16213e] placeholder-[#a9a9b5] focus:outline-none focus:border-[#b8924a] focus:ring-4 focus:ring-[#b8924a]/20 transition';

  return (
    <div
      className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-3"
      style={{
        background:
          'radial-gradient(ellipse at top, #fff3d6 0%, #fffaf0 40%, #ffffff 100%)',
      }}
    >
      <div className="w-full max-w-sm bg-white rounded-3xl px-6 py-6 border-t-4 border-[#b8924a] shadow-[0_20px_50px_-12px_rgba(22,33,62,0.25)]">
        <div className="text-center mb-4">
          <img src={logo} alt="Me & Doctor" className="w-20 h-20 mx-auto mb-2 object-contain drop-shadow-md" />
          <div className="font-display text-2xl font-semibold text-[#16213e]">Me &amp; Doctor</div>
          <div className="inline-block mt-1.5 px-3 py-0.5 rounded-full bg-[#fbf0d9] text-[#8a6d3b] text-sm font-semibold tracking-wide">
            Clinic OS
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-sm font-medium text-[#16213e] font-tamil">மொபைல் எண் · Phone Number</label>
            <input
              type="tel" inputMode="numeric" required maxLength={10}
              value={phone} onChange={handlePhoneChange}
              placeholder="98xxxxxxxx"
              className={inputCls}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#16213e] font-tamil">கடவுச்சொல் · Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'} required
                value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className={`${inputCls} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 mt-[2px] text-xs font-semibold text-[#8a6d3b]"
              >
                {showPw ? 'மறை' : 'காட்டு'}
              </button>
            </div>
            {mode === 'signup' && (
              <div className="text-xs text-[#6b7280] mt-1">குறைந்தது 6 எழுத்துகள்</div>
            )}
          </div>

          {info && <p className="text-[#2f7d4f] text-sm bg-[#eaf7ef] rounded-lg px-3 py-2">{info}</p>}
          {error && <p className="text-[#b3261e] text-sm bg-[#fdecea] rounded-lg px-3 py-2">{error}</p>}

          <button
            disabled={busy || !ready}
            className={`w-full rounded-xl py-3 text-base font-semibold text-white shadow-lg transition active:scale-[0.98] ${
              ready && !busy ? 'opacity-100' : 'opacity-60'
            }`}
            style={{ background: 'linear-gradient(135deg, #c9a05a 0%, #b8924a 50%, #9d7a36 100%)' }}
          >
            {busy
              ? (mode === 'signup' ? 'பதிவு செய்கிறது...' : 'உள்நுழைகிறது...')
              : (mode === 'signup' ? 'கணக்கு உருவாக்கு · Create Account' : 'உள்நுழை · Log In')}
          </button>
        </form>

        {/* Password reset is handled by support (call the registered
            phone number), not a self-service email link — there's no
            real inbox behind the pseudo-email, and this matches how
            the team already plans to handle it during the manual/
            onboarding phase. */}
        <p className="text-center text-sm text-[#4b5563] mt-3">
          கடவுச்சொல் மறந்துவிட்டதா? Support-ஐ அழையுங்கள்.
        </p>

        {/* Sign Up kept as a small secondary link rather than an
            equal-weight tab — during the manual-onboarding phase,
            "Log In" is the action almost every visitor needs; making
            Sign Up visually loud invited accidental self-registration. */}
        <p className="text-center text-sm text-[#4b5563] mt-3 pt-3 border-t border-[#f0e8d6]">
          {mode === 'login' ? (
            <>புதிய கிளினிக்-ஆ? <button type="button" onClick={() => { setMode('signup'); setError(''); setInfo(''); }} className="text-[#8a6d3b] font-semibold underline underline-offset-2">பதிவு செய்யுங்கள்</button></>
          ) : (
            <>ஏற்கனவே கணக்கு இருக்கா? <button type="button" onClick={() => { setMode('login'); setError(''); setInfo(''); }} className="text-[#8a6d3b] font-semibold underline underline-offset-2">உள்நுழையுங்கள்</button></>
          )}
        </p>
      </div>

      {!Capacitor.isNativePlatform() && (
        <Link to="/" className="mt-3 text-sm font-medium text-[#8a6d3b]">
          ← முகப்புப் பக்கத்திற்குத் திரும்புங்கள்
        </Link>
      )}
    </div>
  );
}
