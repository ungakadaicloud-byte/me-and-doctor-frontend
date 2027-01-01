import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import EmptyCard from '../components/EmptyCard';
import api from '../lib/api';

const HELP_URL = `https://wa.me/919597911062?text=${encodeURIComponent(
  'வணக்கம், Me & Doctor Clinic OS பயன்பாட்டில் உதவி தேவை.'
)}`;

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [failed, setFailed] = useState(false);
  const [guideHidden, setGuideHidden] = useState(
    () => localStorage.getItem('guide_dismissed') === '1'
  );

  useEffect(() => {
    api.get('/api/dashboard')
      .then((res) => setStats(res.data))
      .catch(() => setFailed(true));
  }, []);

  const cards = [
    { label: 'இன்று நோயாளிகள்', sub: "Today's Patients", value: stats?.today_patient_count, bg: 'bg-ink' },
    { label: 'நேரடி வருகை', sub: 'Walk-ins', value: stats?.walk_ins_today, bg: 'bg-sage' },
    { label: 'முடிந்த ஆலோசனைகள்', sub: 'Completed Visits', value: stats?.completed_visits_today, bg: 'bg-clay' },
    { label: 'நிலுவை கட்டணம்', sub: 'Pending Payments', value: stats ? `${stats.pending_payments_count} · ₹${stats.pending_payments_amount.toLocaleString('en-IN')}` : undefined, bg: 'bg-brass-deep' },
  ];

  const steps = [
    {
      title: 'முதல் நோயாளியைச் சேர்க்கவும்',
      sub: 'Add your first patient',
      to: '/patients',
      done: (stats?.recent_patients?.length || 0) > 0,
    },
    {
      title: 'இன்றைய வருகையைப் பதிவு செய்யவும்',
      sub: 'Register a visit',
      to: '/queue',
      done: (stats?.today_patient_count || 0) > 0,
    },
    {
      title: 'கட்டணத்தைப் பதிவு செய்யவும்',
      sub: 'Record a payment',
      to: '/billing',
      done: (stats?.today_revenue || 0) > 0,
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const showGuide = stats && !guideHidden && doneCount < steps.length;

  const hideGuide = () => {
    localStorage.setItem('guide_dismissed', '1');
    setGuideHidden(true);
  };

  const quick = [
    { label: 'நோயாளிகள்', sub: 'Patients', to: '/patients' },
    { label: 'வரிசை', sub: 'Queue', to: '/queue' },
    { label: 'கட்டணம்', sub: 'Billing', to: '/billing' },
  ];

  return (
    <div>
      <Header title="முகப்பு" subtitle="Dashboard" />

      <div className="px-4 sm:px-8 py-3 sm:py-6">
        {failed && (
          <p className="text-clay text-xs mb-3">
            புள்ளிவிவரங்களை ஏற்ற முடியவில்லை. · Couldn't load stats.
          </p>
        )}

        {showGuide && (
          <div className="max-w-3xl mb-4 rounded-xl border-2 border-brass/40 bg-white px-4 py-4 sm:px-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display text-base sm:text-lg text-ink font-semibold">
                  தொடங்குவோம் · Get Started
                </div>
                <div className="text-xs sm:text-sm text-ink-soft mt-0.5">
                  {doneCount}/{steps.length} படிகள் முடிந்தன
                </div>
              </div>
              <button
                type="button"
                onClick={hideGuide}
                className="text-xs text-ink-soft underline underline-offset-2 shrink-0"
              >
                மூடு
              </button>
            </div>

            <div className="h-2 rounded-full bg-brass/20 mt-3 overflow-hidden">
              <div
                className="h-full bg-brass-deep transition-all"
                style={{ width: `${(doneCount / steps.length) * 100}%` }}
              />
            </div>

            <div className="mt-3 space-y-2">
              {steps.map((s, i) => (
                <Link
                  key={s.to}
                  to={s.to}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 border ${
                    s.done ? 'border-sage/40 bg-sage/10' : 'border-ink/10 bg-cream'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold shrink-0 ${
                      s.done ? 'bg-sage text-white' : 'bg-brass-deep text-white'
                    }`}
                  >
                    {s.done ? '✓' : i + 1}
                  </span>
                  <span className="flex-1">
                    <span className={`block text-sm sm:text-base text-ink ${s.done ? 'line-through opacity-60' : ''}`}>
                      {s.title}
                    </span>
                    <span className="block text-xs text-ink-soft">{s.sub}</span>
                  </span>
                  {!s.done && <span className="text-brass-deep text-sm font-semibold">→</span>}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 max-w-3xl mb-4">
          {quick.map((q) => (
            <Link
              key={q.to}
              to={q.to}
              className="rounded-xl bg-white border-2 border-brass/30 px-2 py-3 text-center active:scale-[0.98] transition"
            >
              <div className="text-sm sm:text-base font-semibold text-ink">{q.label}</div>
              <div className="text-xs text-brass-deep">{q.sub}</div>
            </Link>
          ))}
        </div>

        {/* Readable-again sizes — the previous pass over-compacted this
            to fit one screen and made the numbers too small to read. */}
        <div className="bg-ink rounded-xl px-5 py-4 sm:px-6 sm:py-6 mb-3 max-w-3xl">
          <div className="text-brass text-xs uppercase tracking-wider font-semibold">இன்றைய சுருக்கம் · Today's Summary</div>
          <div className="font-display font-semibold text-3xl sm:text-5xl text-white mt-1.5 leading-none">
            {stats ? `₹${stats.today_revenue.toLocaleString('en-IN')}` : (failed ? '—' : '…')}
          </div>
          {stats && (
            <div className="text-brass/80 text-xs sm:text-sm mt-2">
              {stats.today_patient_count} நோயாளிகள் · {stats.pending_payments_count} பில் நிலுவையில்
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6 max-w-3xl">
          {cards.map((c) => (
            <div key={c.sub} className={`${c.bg} rounded-xl px-4 py-4 sm:px-5 sm:py-5 flex flex-col justify-between min-h-[100px] sm:min-h-[130px]`}>
              <div className="text-white/60 text-xs sm:text-sm uppercase tracking-wide font-medium leading-tight">{c.label}</div>
              <div className="font-display font-semibold text-white text-2xl sm:text-4xl leading-tight my-1.5">
                {c.value ?? (failed ? '—' : '…')}
              </div>
              <div className="text-brass text-xs sm:text-sm font-medium leading-tight">{c.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
          <div>
            <h2 className="font-display text-sm sm:text-lg text-ink mb-2 sm:mb-3">சமீபத்திய நோயாளிகள் · Recent Patients</h2>
            <div className="space-y-1.5 sm:space-y-2">
              {(stats?.recent_patients || []).slice(0, 5).map((p) => (
                <Link key={p.id} to={`/patients/${p.id}`} className="chit flex justify-between px-4 py-2 sm:px-5 sm:py-3">
                  <span className="text-ink text-sm sm:text-base">{p.name}</span>
                  <span className="text-xs text-ink-soft">{p.phone || '—'}</span>
                </Link>
              ))}
              {stats && stats.recent_patients.length === 0 && (
                <EmptyCard label="இன்னும் நோயாளிகள் இல்லை · No patients yet" />
              )}
            </div>
          </div>

          <div>
            <h2 className="font-display text-sm sm:text-lg text-ink mb-2 sm:mb-3">வரும் பின்தொடர்தல் · Upcoming Follow-ups</h2>
            <div className="space-y-1.5 sm:space-y-2">
              {(stats?.upcoming_follow_ups || []).slice(0, 5).map((f) => (
                <div key={f.id} className="chit flex justify-between px-4 py-2 sm:px-5 sm:py-3">
                  <span className="text-ink text-sm sm:text-base">{f.patients?.name}</span>
                  <span className="text-xs text-brass-deep">{new Date(f.follow_up_date).toLocaleDateString()}</span>
                </div>
              ))}
              {stats && stats.upcoming_follow_ups.length === 0 && (
                <EmptyCard label="அடுத்த 7 நாட்களில் பின்தொடர்தல் இல்லை" />
              )}
            </div>
          </div>
        </div>

        <div className="max-w-3xl mt-6 text-center">
          <a
            href={HELP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm font-medium text-brass-deep underline underline-offset-2"
          >
            உதவி தேவையா? WhatsApp-இல் தொடர்பு கொள்ளுங்கள்
          </a>
        </div>
      </div>
    </div>
  );
}
