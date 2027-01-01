import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import logo from '../assets/logo.png';

export default function Onboarding() {
  const { session, loading, onboard } = useAuth();
  const navigate = useNavigate();
  const [details, setDetails] = useState({ doctor_name: '', qualification: '', clinic_name: '', clinic_address: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // This page assumes a session already exists (arrived here via the
  // magic-link callback). If someone lands here directly without one,
  // send them to Login instead.
  if (!loading && !session) return <Navigate to="/login" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onboard(details);
      navigate('/dashboard');
    } catch (err) {
      console.error('onboard failed:', err);
      const code = err?.response?.data?.error;
      if (code === 'doctor_already_exists') {
        setError('இந்த கணக்கு ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது.');
      } else {
        setError('பதிவு செய்ய முடியவில்லை. மீண்டும் முயற்சிக்கவும்.');
      }
    } finally {
      setBusy(false);
    }
  };

  const ready = details.doctor_name.trim() && details.clinic_name.trim();
  const inputCls =
    'w-full bg-white border-2 border-[#e6dcc8] rounded-xl px-4 py-2.5 text-base text-[#16213e] placeholder-[#a9a9b5] focus:outline-none focus:border-[#b8924a] focus:ring-4 focus:ring-[#b8924a]/20 transition';

  return (
    <div
      className="min-h-[100dvh] flex items-center justify-center px-4 py-4"
      style={{
        background: 'radial-gradient(ellipse at top, #fff3d6 0%, #fffaf0 40%, #ffffff 100%)',
      }}
    >
      <div className="w-full max-w-sm bg-white rounded-3xl px-6 py-6 border-t-4 border-[#b8924a] shadow-[0_20px_50px_-12px_rgba(22,33,62,0.25)]">
        <div className="text-center mb-4">
          <img src={logo} alt="Me & Doctor" className="w-20 h-20 mx-auto mb-2 object-contain drop-shadow-md" />
          <div className="font-display text-2xl font-semibold text-[#16213e]">Me &amp; Doctor</div>
          <div className="inline-block mt-1.5 px-3 py-0.5 rounded-full bg-[#fbf0d9] text-[#8a6d3b] text-sm font-semibold font-tamil">
            புதிய கிளினிக் பதிவு · New Clinic
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="மருத்துவர் பெயர் · Doctor Name" value={details.doctor_name}
            onChange={(e) => setDetails({ ...details, doctor_name: e.target.value })}
            className={inputCls} />
          <input placeholder="பட்டம் · Qualification" value={details.qualification}
            onChange={(e) => setDetails({ ...details, qualification: e.target.value })}
            className={inputCls} />
          <input required placeholder="கிளினிக் பெயர் · Clinic Name" value={details.clinic_name}
            onChange={(e) => setDetails({ ...details, clinic_name: e.target.value })}
            className={inputCls} />
          <textarea placeholder="முகவரி · Address" value={details.clinic_address}
            onChange={(e) => setDetails({ ...details, clinic_address: e.target.value })}
            className={inputCls} rows={2} />

          {error && <p className="text-[#b3261e] text-sm bg-[#fdecea] rounded-lg px-3 py-2">{error}</p>}

          <button
            disabled={busy}
            className={`w-full rounded-xl py-3 text-base font-semibold text-white shadow-lg transition active:scale-[0.98] ${
              ready && !busy ? 'opacity-100' : 'opacity-60'
            }`}
            style={{ background: 'linear-gradient(135deg, #c9a05a 0%, #b8924a 50%, #9d7a36 100%)' }}
          >
            {busy ? 'உருவாக்குகிறது...' : 'கிளினிக் உருவாக்கு · Create Clinic'}
          </button>
        </form>
      </div>
    </div>
  );
}
