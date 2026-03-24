import { useState } from 'react'
import axios from 'axios'
import ParticleBackground from './components/ParticleBackground'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface Med { name: string; predicted_demand: number }
interface Result { symptoms: string; severity: 'low' | 'medium' | 'high'; medicines: Med[] }

const SEV = {
  low: {
    label: 'LOW RISK', short: 'Low',
    color: '#00ff96', rgb: '0,255,150',
    icon: '✦', bigIcon: '🟢',
    desc: 'Mild symptoms. Rest, fluids, and OTC medication should help.',
    card: 'sev-low', text: '#00ff96', pct: 28,
  },
  medium: {
    label: 'MODERATE RISK', short: 'Medium',
    color: '#fbbf24', rgb: '251,191,36',
    icon: '◈', bigIcon: '🟡',
    desc: 'Moderate symptoms. Visit a clinic within 24 hours.',
    card: 'sev-medium', text: '#fbbf24', pct: 62,
  },
  high: {
    label: 'HIGH RISK', short: 'High',
    color: '#f87171', rgb: '248,113,113',
    icon: '⬡', bigIcon: '🔴',
    desc: 'Severe symptoms. Seek emergency medical care immediately.',
    card: 'sev-high', text: '#f87171', pct: 96,
  },
}

const CHIPS = ['fever headache', 'chest pain breathlessness', 'cold cough', 'bukhar sar dard', 'nausea vomiting', 'body pain weakness']

export default function App() {
  const [sym, setSym] = useState('')
  const [res, setRes] = useState<Result | null>(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  const run = async () => {
    if (!sym.trim()) return
    setLoading(true); setErr(''); setRes(null)
    try {
      const r = await axios.post(`${API}/predict`, { symptoms: sym })
      setRes(r.data)
    } catch { setErr('Backend offline. Run: uvicorn main:app --reload') }
    finally { setLoading(false) }
  }

  const cfg = res ? SEV[res.severity] : null

  return (
    <div style={{ minHeight: '100vh', position: 'relative', color: '#fff' }}>
      <ParticleBackground />

      {/* Full-screen dark overlay so content is always readable */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 120% 100% at 50% 0%, rgba(0,0,0,0.2) 0%, rgba(2,4,8,0.82) 70%, rgba(2,4,8,0.95) 100%)'
      }} />

      {/* ═══════════════════════════════════════════════
          MAIN LAYOUT
      ═══════════════════════════════════════════════ */}
      <div style={{ position: 'relative', zIndex: 10, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 20px 80px' }}>

        {/* ── TOP STATUS BAR ── */}
        <div className="anim-fade-up" style={{ animationDelay: '0s', marginBottom: 56, display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 20px', borderRadius: 999,
          background: 'rgba(0,255,150,0.07)', border: '1px solid rgba(0,255,150,0.18)' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#00ff96', display: 'inline-block', animation: 'pulseDot 2s ease-in-out infinite' }} />
          <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 10, fontWeight: 700, letterSpacing: '0.18em', color: '#00ff96' }}>
            DATABRICKS AI · PYSPARK ML · LIVE
          </span>
        </div>

        {/* ── HERO TITLE ── */}
        <div className="anim-fade-up" style={{ animationDelay: '0.1s', textAlign: 'center', marginBottom: 64 }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, lineHeight: 1, marginBottom: 20 }}>
            <div className="grad-text" style={{ fontSize: 'clamp(52px, 10vw, 96px)', letterSpacing: '-0.02em' }}>GRAMEEN</div>
            <div style={{ fontSize: 'clamp(36px, 7vw, 68px)', color: 'rgba(255,255,255,0.92)', letterSpacing: '-0.01em', margin: '4px 0' }}>AI HEALTH</div>
            <div className="grad-text" style={{ fontSize: 'clamp(52px, 10vw, 96px)', letterSpacing: '-0.02em' }}>TRIAGE</div>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 16, maxWidth: 380, margin: '0 auto', lineHeight: 1.7 }}>
            AI-powered symptom severity detection for rural healthcare.
            <br />
            <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 13 }}>Supports English + Hindi (Indic) input</span>
          </p>
        </div>

        {/* ── INPUT SECTION ── */}
        <div className="anim-fade-up glass-dark" style={{
          animationDelay: '0.2s', width: '100%', maxWidth: 640,
          borderRadius: 28, padding: '36px 36px 32px', marginBottom: 24
        }}>

          {/* Section label */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
              background: 'rgba(0,255,150,0.1)', border: '1px solid rgba(0,255,150,0.2)'
            }}>🩺</div>
            <div>
              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 11, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', marginBottom: 2 }}>SYMPTOM INPUT</div>
              <div style={{ fontSize: 17, fontWeight: 600, color: '#fff' }}>Describe your symptoms</div>
            </div>
          </div>

          {/* Textarea */}
          <textarea
            className="sym-input"
            value={sym}
            onChange={e => setSym(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); run() } }}
            placeholder="e.g. fever headache body pain · bukhar sar dard · chest pain..."
            rows={3}
            style={{ width: '100%', borderRadius: 16, padding: '16px 20px', resize: 'none', lineHeight: 1.6 }}
          />

          {/* Chips */}
          <div style={{ marginTop: 16, marginBottom: 28 }}>
            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 9, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.15em', marginBottom: 10 }}>QUICK FILL</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {CHIPS.map(c => (
                <button key={c} className="chip" onClick={() => setSym(c)}
                  style={{ padding: '6px 14px', borderRadius: 999 }}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* CTA */}
          <button className="cta-btn" onClick={run} disabled={loading || !sym.trim()}
            style={{ width: '100%', padding: '18px 0', borderRadius: 16, fontSize: 14 }}>
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                  <svg style={{ width: 18, height: 18, animation: 'rotateSlow 1s linear infinite' }} viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                  ANALYZING...
                </span>
              : '⚡  ANALYZE SYMPTOMS'}
          </button>

          {err && (
            <div style={{ marginTop: 16, padding: '14px 18px', borderRadius: 12, fontSize: 13, color: '#f87171',
              background: 'rgba(248,113,113,0.07)', border: '1px solid rgba(248,113,113,0.2)' }}>
              ⚠ {err}
            </div>
          )}
        </div>

        {/* ── RESULT ── */}
        {res && cfg && (
          <div className={`anim-pop-in ${cfg.card}`} style={{
            width: '100%', maxWidth: 640, borderRadius: 28, padding: '36px 36px 32px'
          }}>

            {/* Result header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32 }}>
              <div>
                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', marginBottom: 12 }}>
                  DIAGNOSIS RESULT
                </div>
                {/* Big severity badge */}
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 10,
                  padding: '10px 22px', borderRadius: 999, marginBottom: 14,
                  background: `rgba(${cfg.rgb},0.12)`, border: `1px solid rgba(${cfg.rgb},0.35)`
                }}>
                  <span style={{ fontSize: 18 }}>{cfg.bigIcon}</span>
                  <span style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: 15, color: cfg.color, letterSpacing: '0.08em' }}>
                    {cfg.label}
                  </span>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14, lineHeight: 1.6, maxWidth: 320 }}>{cfg.desc}</p>
              </div>
              <div className="anim-float" style={{ fontSize: 52, marginLeft: 16, flexShrink: 0 }}>{cfg.bigIcon}</div>
            </div>

            {/* Severity meter */}
            <div style={{ marginBottom: 28, padding: '20px 24px', borderRadius: 18,
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 9, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em' }}>SEVERITY METER</span>
                <span style={{ fontFamily: 'Orbitron, monospace', fontSize: 11, fontWeight: 700, color: cfg.color }}>{cfg.short.toUpperCase()}</span>
              </div>
              <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                <div className="anim-bar" style={{
                  height: '100%', borderRadius: 999,
                  width: `${cfg.pct}%`,
                  background: `linear-gradient(90deg, ${cfg.color}, rgba(${cfg.rgb},0.6))`,
                  boxShadow: `0 0 16px rgba(${cfg.rgb},0.5)`
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                {['Low', 'Medium', 'High'].map(l => (
                  <span key={l} style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)', fontWeight: 500 }}>{l}</span>
                ))}
              </div>
            </div>

            {/* Symptoms echo */}
            <div style={{ marginBottom: 28, padding: '18px 24px', borderRadius: 18,
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 9, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', marginBottom: 8 }}>REPORTED SYMPTOMS</div>
              <p style={{ color: '#fff', fontSize: 15, fontWeight: 500 }}>{res.symptoms}</p>
            </div>

            {/* Medicine demand */}
            <div>
              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 9, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', marginBottom: 16 }}>
                📊 PREDICTED MEDICINE DEMAND
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {res.medicines.map((m, i) => (
                  <div key={m.name} style={{
                    padding: '20px 22px', borderRadius: 18,
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                    animation: `popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) ${0.1 + i * 0.1}s both`
                  }}>
                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 9, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', marginBottom: 10, textTransform: 'uppercase' }}>{m.name}</div>
                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 38, fontWeight: 900, color: cfg.color, lineHeight: 1 }}>{m.predicted_demand}</div>
                    <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: 11, marginTop: 4, marginBottom: 12 }}>units / week</div>
                    <div style={{ height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                      <div className="anim-bar" style={{
                        height: '100%', borderRadius: 999,
                        width: `${Math.min((m.predicted_demand / 160) * 100, 100)}%`,
                        background: cfg.color,
                        boxShadow: `0 0 8px rgba(${cfg.rgb},0.5)`
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ── FOOTER ── */}
        <div className="anim-fade-up" style={{ animationDelay: '0.4s', marginTop: 64, textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            {['Databricks', 'PySpark ML', 'FastAPI', 'React', 'Three.js', 'Tailwind'].map((t, i, a) => (
              <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 12 }}>{t}</span>
                {i < a.length - 1 && <span style={{ color: 'rgba(255,255,255,0.1)', fontSize: 12 }}>·</span>}
              </span>
            ))}
          </div>
          <p style={{ color: 'rgba(255,255,255,0.15)', fontSize: 11, fontFamily: 'Orbitron, monospace', letterSpacing: '0.1em' }}>
            GRAMEEN AI HEALTH TRIAGE — HACKATHON 2025
          </p>
        </div>

      </div>
    </div>
  )
}
