import { useState } from 'react';

/* ─── Quick-preset chips ──────────────────────────────────────── */
const OVER_PRESETS = [2, 5, 10, 15, 20];

/* ─── Reusable Toggle Switch ──────────────────────────────────── */
function Toggle({ id, checked, onChange, disabled }) {
  return (
    <label
      htmlFor={id}
      style={{
        position: 'relative',
        display: 'inline-block',
        width: 48,
        height: 26,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        flexShrink: 0,
      }}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        style={{ opacity: 0, width: 0, height: 0, position: 'absolute' }}
      />
      <span
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 26,
          background: checked
            ? 'linear-gradient(135deg, #f5c518, #ff8f00)'
            : 'rgba(255,255,255,0.1)',
          border: checked
            ? '1px solid rgba(245,197,24,0.5)'
            : '1px solid rgba(255,255,255,0.12)',
          transition: 'all 0.3s ease',
          boxShadow: checked ? '0 0 12px rgba(245,197,24,0.4)' : 'none',
        }}
      />
      <span
        style={{
          position: 'absolute',
          top: 3,
          left: checked ? 24 : 3,
          width: 18,
          height: 18,
          borderRadius: '50%',
          background: checked ? '#000' : 'rgba(255,255,255,0.4)',
          transition: 'left 0.3s ease',
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        }}
      />
    </label>
  );
}

/* ─── Setting Row ─────────────────────────────────────────────── */
function SettingRow({ icon, title, subtitle, children, highlight }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        padding: '18px 20px',
        borderRadius: 14,
        background: highlight
          ? 'rgba(245,197,24,0.06)'
          : 'rgba(255,255,255,0.03)',
        border: highlight
          ? '1px solid rgba(245,197,24,0.2)'
          : '1px solid rgba(255,255,255,0.06)',
        marginBottom: 10,
        transition: 'all 0.2s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 22, flexShrink: 0, lineHeight: 1.2 }}>{icon}</span>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 15,
            fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: 0.3,
          }}>
            {title}
          </div>
          <div style={{
            fontSize: 12,
            color: 'var(--text-secondary)',
            marginTop: 2,
            lineHeight: 1.4,
          }}>
            {subtitle}
          </div>
        </div>
      </div>
      <div style={{ flexShrink: 0 }}>{children}</div>
    </div>
  );
}

/* ─── Section Divider ─────────────────────────────────────────── */
function SectionDivider({ label }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      margin: '22px 0 12px',
    }}>
      <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
      <span style={{
        fontSize: 11,
        fontFamily: 'var(--font-heading)',
        color: 'var(--text-muted)',
        letterSpacing: 2,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
      }}>
        {label}
      </span>
      <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────────── */
export default function MatchSettings({ settings, onChange }) {
  const [customDismissInput, setCustomDismissInput] = useState(
    settings.captainDismissAfter?.toString() || '3'
  );

  const update = (key, value) => onChange({ ...settings, [key]: value });

  // Since over type is chosen per-over (3 or 6 balls), captain dismiss
  // max is capped at 2 (works for baby overs; regular captains can use up to 5)
  const maxCustomDismiss = 5;

  const handleCustomDismissBlur = () => {
    const val = parseInt(customDismissInput, 10);
    const clamped = Math.max(1, Math.min(maxCustomDismiss, isNaN(val) ? 3 : val));
    setCustomDismissInput(clamped.toString());
    update('captainDismissAfter', clamped);
  };

  return (
    <div id="match-settings-panel">

      {/* ── OVERS ───────────────────────────────────────── */}
      <SectionDivider label="Match Length" />

      {/* Over preset chips */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 12, fontFamily: 'var(--font-heading)', color: 'var(--text-secondary)', marginBottom: 10, letterSpacing: 1 }}>
          QUICK SELECT
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {OVER_PRESETS.map(n => (
            <button
              key={n}
              id={`over-preset-${n}`}
              onClick={() => update('overs', n)}
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                border: settings.overs === n
                  ? '1.5px solid var(--accent-gold)'
                  : '1.5px solid rgba(255,255,255,0.1)',
                background: settings.overs === n
                  ? 'rgba(245,197,24,0.15)'
                  : 'rgba(255,255,255,0.04)',
                color: settings.overs === n ? 'var(--accent-gold)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: settings.overs === n ? '0 0 10px rgba(245,197,24,0.25)' : 'none',
              }}
            >
              {n} OV
            </button>
          ))}
        </div>
      </div>

      {/* Custom overs stepper */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 0,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 16,
        padding: '4px',
        marginBottom: 4,
      }}>
        <button
          id="overs-decrement"
          onClick={() => update('overs', Math.max(1, settings.overs - 1))}
          style={{
            width: 44, height: 44, borderRadius: 12, border: 'none',
            background: 'rgba(255,255,255,0.06)', color: 'var(--text-primary)',
            fontSize: 20, cursor: 'pointer', fontWeight: 700,
            transition: 'background 0.2s', flexShrink: 0,
          }}
        >−</button>

        <div style={{ flex: 1, textAlign: 'center' }}>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: 32,
            fontWeight: 900,
            background: 'linear-gradient(135deg, #f5c518, #ff8f00)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            {settings.overs}
          </span>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', marginTop: -2, letterSpacing: 1 }}>
            OVERS · 3–6 BALLS / OVER
          </div>
        </div>

        <button
          id="overs-increment"
          onClick={() => update('overs', Math.min(50, settings.overs + 1))}
          style={{
            width: 44, height: 44, borderRadius: 12, border: 'none',
            background: 'rgba(255,255,255,0.06)', color: 'var(--text-primary)',
            fontSize: 20, cursor: 'pointer', fontWeight: 700,
            transition: 'background 0.2s', flexShrink: 0,
          }}
        >+</button>
      </div>

      {/* ── OVER TYPE ── per-over info banner ────────────── */}
      <SectionDivider label="Over Type" />

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '16px 20px',
        borderRadius: 14,
        background: 'rgba(0,188,212,0.06)',
        border: '1px solid rgba(0,188,212,0.2)',
        marginBottom: 4,
      }}>
        {/* Two mini type pills */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 14px', borderRadius: 10,
            background: 'rgba(0,188,212,0.12)', border: '1px solid rgba(0,188,212,0.3)',
          }}>
            <span style={{ fontSize: 16 }}>🏏</span>
            <div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 12, fontWeight: 700, color: 'var(--accent-teal)', letterSpacing: 0.5 }}>REGULAR</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>6 balls</div>
            </div>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 14px', borderRadius: 10,
            background: 'rgba(245,197,24,0.12)', border: '1px solid rgba(245,197,24,0.3)',
          }}>
            <span style={{ fontSize: 16 }}>👶</span>
            <div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 12, fontWeight: 700, color: 'var(--accent-gold)', letterSpacing: 0.5 }}>BABY OVER</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>3 balls · Gully</div>
            </div>
          </div>
        </div>

        {/* Explanation */}
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 14,
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: 4,
          }}>Chosen Before Each Over</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Before every over starts, the bowling team picks <span style={{ color: 'var(--accent-teal)', fontWeight: 600 }}>Regular (6)</span> or <span style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>Baby (3)</span>.
          </div>
        </div>
      </div>

      {/* ── OVER DISMISS RULES ──────────────────────────── */}
      <SectionDivider label="Over Dismiss Rules" />

      {/* Auto 3 No-Balls */}
      <SettingRow
        icon="🚫"
        title="Auto-Dismiss on 3 No-Balls"
        subtitle={`Over ends automatically if ${settings.overType === 'baby' ? '3' : '3'} no-balls are bowled in a single over`}
        highlight={settings.autoDismissNoBalls}
      >
        <Toggle
          id="toggle-auto-dismiss"
          checked={settings.autoDismissNoBalls}
          onChange={e => update('autoDismissNoBalls', e.target.checked)}
        />
      </SettingRow>

      {/* Captain's Choice Dismiss */}
      <SettingRow
        icon="👑"
        title="Captain's Dismiss"
        subtitle="Captain can manually end an over at any time — tactical power!"
        highlight={settings.captainDismiss}
      >
        <Toggle
          id="toggle-captain-dismiss"
          checked={settings.captainDismiss}
          onChange={e => update('captainDismiss', e.target.checked)}
        />
      </SettingRow>

      {/* Captain Dismiss – ball threshold */}
      {settings.captainDismiss && (
        <div
          style={{
            marginTop: -4,
            marginBottom: 10,
            padding: '14px 20px',
            background: 'rgba(245,197,24,0.06)',
            border: '1px dashed rgba(245,197,24,0.25)',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            animation: 'slideIn 0.25s ease',
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 700, color: 'var(--accent-gold)', marginBottom: 2 }}>
              Min. Balls Before Captain Can Dismiss
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Captain can dismiss only after this many balls (1–{maxCustomDismiss})
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              id="captain-dismiss-dec"
              onClick={() => {
                const v = Math.max(1, settings.captainDismissAfter - 1);
                update('captainDismissAfter', v);
                setCustomDismissInput(v.toString());
              }}
              style={stepperBtnStyle}
            >−</button>
            <input
              id="captain-dismiss-input"
              type="number"
              min={1}
              max={maxCustomDismiss}
              value={customDismissInput}
              onChange={e => setCustomDismissInput(e.target.value)}
              onBlur={handleCustomDismissBlur}
              style={{
                width: 48,
                textAlign: 'center',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(245,197,24,0.3)',
                borderRadius: 8,
                color: 'var(--accent-gold)',
                fontFamily: 'var(--font-display)',
                fontSize: 18,
                fontWeight: 700,
                padding: '4px 0',
                outline: 'none',
              }}
            />
            <button
              id="captain-dismiss-inc"
              onClick={() => {
                const v = Math.min(maxCustomDismiss, settings.captainDismissAfter + 1);
                update('captainDismissAfter', v);
                setCustomDismissInput(v.toString());
              }}
              style={stepperBtnStyle}
            >+</button>
          </div>
        </div>
      )}

      {/* ── SETTINGS SUMMARY CHIP ROW ───────────────────── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
        <SummaryChip icon="🎯" label={`${settings.overs} Overs`} color="var(--accent-gold)" />
        <SummaryChip icon="🔀" label="Type per Over" color="var(--accent-teal)" />
        {settings.autoDismissNoBalls && (
          <SummaryChip icon="🚫" label="3 No-Balls = Over" color="var(--accent-orange)" />
        )}
        {settings.captainDismiss && (
          <SummaryChip icon="👑" label={`Captain Dismiss (after ${settings.captainDismissAfter}b)`} color="#c084fc" />
        )}
      </div>
    </div>
  );
}

const stepperBtnStyle = {
  width: 30, height: 30, borderRadius: 8, border: '1px solid rgba(245,197,24,0.3)',
  background: 'rgba(245,197,24,0.1)', color: 'var(--accent-gold)',
  fontSize: 16, cursor: 'pointer', fontWeight: 700,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  transition: 'background 0.2s',
};

function SummaryChip({ icon, label, color }) {
  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '5px 12px',
      borderRadius: 20,
      background: `${color}18`,
      border: `1px solid ${color}35`,
      color: color,
      fontSize: 12,
      fontFamily: 'var(--font-heading)',
      fontWeight: 600,
      letterSpacing: 0.3,
    }}>
      <span>{icon}</span>
      {label}
    </div>
  );
}
