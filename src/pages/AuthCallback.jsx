import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import api from '../lib/api';
import logo from '../assets/logo.png';

const MAX_API_ATTEMPTS = 3;
const API_RETRY_DELAY_MS = 1500;
// Supabase parses the magic-link token out of the URL asynchronously.
// The previous version checked for a session on the very first render
// and immediately showed "link didn't work" if it wasn't there yet —
// which it never is, because parsing hasn't finished. This waits for
// the session to actually arrive before deciding anything failed.
const SESSION_WAIT_MS = 8000;

export default function AuthCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [retrying, setRetrying] = useState(false);
  const attemptRef = useRef(0);
  const settledRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let timeoutId;

    // Once a session exists, decide where the doctor lands: dashboard
    // if their clinic is already set up, onboarding if it isn't.
    const routeWithSession = () => {
      attemptRef.current += 1;
      api.get('/api/clinic')
        .then(() => { if (!cancelled) navigate('/dashboard'); })
        .catch((err) => {
          if (cancelled) return;

          if (err.response?.status === 403 && err.response.data?.error === 'no_clinic_for_user') {
            navigate('/onboarding');
            return;
          }

          // Backend cold starts can make the first call fail even though
          // the session itself is fine — retry before showing an error.
          if (attemptRef.current < MAX_API_ATTEMPTS) {
            setRetrying(true);
            setTimeout(routeWithSession, API_RETRY_DELAY_MS);
          } else {
            setError('ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.');
          }
        });
    };

    const settle = (session) => {
      if (settledRef.current || cancelled) return;
      settledRef.current = true;
      clearTimeout(timeoutId);
      if (session) routeWithSession();
    };

    // Fires when supabase-js finishes parsing the token out of the URL.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) settle(session);
    });

    // Covers the case where the session was already established before
    // this component mounted (listener wouldn't fire again).
    (async () => {
      // PKCE-style links arrive as ?code=... and need an explicit
      // exchange; implicit-style links arrive as #access_token=... and
      // are handled automatically by detectSessionInUrl.
      const code = new URLSearchParams(window.location.search).get('code');
      if (code) {
        try {
          const { data } = await supabase.auth.exchangeCodeForSession(code);
          if (data?.session) { settle(data.session); return; }
        } catch {
          // Fall through — the listener may still deliver a session.
        }
      }

      const { data } = await supabase.auth.getSession();
      if (data.session) settle(data.session);
    })();

    // Only after genuinely waiting do we conclude the link failed.
    timeoutId = setTimeout(() => {
      if (settledRef.current || cancelled) return;
      settledRef.current = true;
      setError('உள்நுழை இணைப்பு வேலை செய்யவில்லை. மீண்டும் முயற்சிக்கவும்.');
    }, SESSION_WAIT_MS);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      listener.subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <div
      className="min-h-[100dvh] flex items-center justify-center px-4"
      style={{
        background: 'radial-gradient(ellipse at top, #fff3d6 0%, #fffaf0 40%, #ffffff 100%)',
      }}
    >
      <div className="w-full max-w-sm bg-white rounded-3xl px-6 py-8 text-center border-t-4 border-[#b8924a] shadow-[0_20px_50px_-12px_rgba(22,33,62,0.25)]">
        <img src={logo} alt="Me & Doctor" className="w-20 h-20 mx-auto mb-3 object-contain drop-shadow-md" />
        {error ? (
          <>
            <p className="text-[#b3261e] text-sm bg-[#fdecea] rounded-lg px-3 py-2 mb-4">{error}</p>
            <a
              href="/login"
              className="inline-block rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg"
              style={{ background: 'linear-gradient(135deg, #c9a05a 0%, #b8924a 50%, #9d7a36 100%)' }}
            >
              உள்நுழைவுக்குத் திரும்புங்கள் · Back to Login
            </a>
          </>
        ) : (
          <>
            <div className="mx-auto mb-3 h-8 w-8 rounded-full border-4 border-[#f0e3c4] border-t-[#b8924a] animate-spin" />
            <p className="text-base font-medium text-[#16213e]">
              {retrying ? 'இன்னும் கொஞ்சம்... · Almost there...' : 'சரிபார்க்கிறது... · Verifying...'}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
