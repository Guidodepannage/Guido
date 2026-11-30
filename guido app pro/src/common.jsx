import React from 'react';
import { MessageSquare } from 'lucide-react';

/* Palette */
export const c = {
  ink: '#0C1A2E', asphalt: '#10233C', paper: '#F4F4F2', surface: '#FFFFFF',
  amber: '#E39A00', amberDark: '#B87D00', amberSoft: '#FBEFCC', hazard: '#F5B301',
  red: '#D23A2C', redSoft: '#FBE4E1', green: '#1E8E5A', greenSoft: '#E0F0E8',
  blue: '#2C5FB3', blueSoft: '#E4ECFA', line: '#E6E4DF', muted: '#6C7178',
};

/* Styles partagés */
export const fieldStyle = { width: '100%', padding: '12px 13px', borderRadius: 11, border: `1px solid ${c.line}`, background: c.surface, fontSize: 15, color: c.ink, outline: 'none' };
export const labelStyle = { display: 'block', fontSize: 12.5, fontWeight: 700, color: c.muted, marginBottom: 6 };
export const subLabel = { fontSize: 12, fontWeight: 600, color: c.muted, marginBottom: 7 };
export const chipRow = { display: 'flex', flexWrap: 'wrap', gap: 8 };

/* Constantes métier */
export const POS_TYPES = ['315/80 R22.5', '385/65 R22.5', '295/80 R22.5', '385/55 R22.5', '13 R22.5', '295/60 R22.5'];

export const MSTATUS = {
  envoyee:         { label: 'Demande envoyée', bg: c.amberSoft, fg: c.amberDark, dot: c.amber },
  assignee:        { label: 'Assignée',        bg: c.blueSoft,  fg: c.blue,      dot: c.blue },
  prise_en_charge: { label: 'Prise en charge', bg: c.greenSoft, fg: c.green,     dot: c.green },
  terminee:        { label: 'Terminée',        bg: c.line,      fg: c.muted,     dot: c.muted },
  declinee:        { label: 'Déclinée',        bg: c.redSoft,   fg: c.red,       dot: c.red },
};
export const CLIENT_STEP = {
  envoyee:         { label: 'Demande de mission envoyée',         color: c.amber },
  assignee:        { label: 'Demande de mission envoyée',         color: c.amber },
  prise_en_charge: { label: 'Demande de mission prise en charge', color: c.green },
  terminee:        { label: 'Mission terminée',                   color: c.muted },
  declinee:        { label: 'Demande déclinée — contactez Guido', color: c.red },
};
export const PREST_NEXT = {
  assignee:        { to: 'prise_en_charge', label: 'Valider la prise en charge' },
  prise_en_charge: { to: 'terminee',        label: 'Marquer terminée' },
};
export const TYPE_META = {
  client:      { label: 'Client',      bg: c.blueSoft,  fg: c.blue },
  prestataire: { label: 'Prestataire', bg: c.amberSoft, fg: c.amberDark },
  admin:       { label: 'Admin',       bg: c.line,      fg: c.ink },
};
export const STATUS_META = {
  invite:   { label: 'Invité',   bg: c.amberSoft, fg: c.amberDark, dot: c.amber },
  actif:    { label: 'Actif',    bg: c.greenSoft, fg: c.green,     dot: c.green },
  suspendu: { label: 'Suspendu', bg: c.redSoft,   fg: c.red,       dot: c.red },
};

/* Helpers */
export const initials = (n = '') => n.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
export function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "à l'instant";
  const m = Math.floor(s / 60); if (m < 60) return `il y a ${m} min`;
  const h = Math.floor(m / 60); if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24); if (d === 1) return 'hier'; if (d < 30) return `il y a ${d} j`;
  return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}
export function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const play = (f, s, d) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square'; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime + s);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + s + d);
      o.start(ctx.currentTime + s); o.stop(ctx.currentTime + s + d);
    };
    play(880, 0, 0.18); play(1174, 0.22, 0.28);
  } catch (_) {}
}

/* Atoms */
export function Badge({ meta, dot }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: meta.bg, color: meta.fg, borderRadius: 999, padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: 999, background: meta.dot }} />}{meta.label}
    </span>
  );
}
export function Plate({ value }) {
  return (
    <span className="num" style={{ display: 'inline-flex', border: `2px solid ${c.ink}`, borderRadius: 6, overflow: 'hidden', fontWeight: 700, fontSize: 16, letterSpacing: '0.06em' }}>
      <span style={{ background: c.blue, color: '#fff', padding: '3px 5px', fontSize: 10, display: 'flex', alignItems: 'center', fontWeight: 800 }}>F</span>
      <span style={{ padding: '3px 9px', color: c.ink }}>{value || '—'}</span>
    </span>
  );
}
export function Pill({ status, client }) {
  if (client) {
    const m = CLIENT_STEP[status] || CLIENT_STEP.envoyee;
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: c.paper, border: `1px solid ${c.line}`, color: c.ink, borderRadius: 999, padding: '5px 11px', fontSize: 12.5, fontWeight: 700 }}>
        <span style={{ width: 7, height: 7, borderRadius: 999, background: m.color }} />{m.label}
      </span>
    );
  }
  const m = MSTATUS[status] || MSTATUS.envoyee;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: m.bg, color: m.fg, borderRadius: 999, padding: '5px 11px', fontSize: 12.5, fontWeight: 700 }}>
      <span style={{ width: 7, height: 7, borderRadius: 999, background: m.dot }} />{m.label}
    </span>
  );
}
export function NoteBox({ text }) {
  return (
    <div style={{ display: 'flex', gap: 8, background: c.amberSoft, border: `1px solid ${c.hazard}`, borderRadius: 10, padding: '10px 12px', marginBottom: 8 }}>
      <MessageSquare size={16} color={c.amberDark} style={{ flexShrink: 0, marginTop: 1 }} />
      <div style={{ fontSize: 13, color: c.ink, lineHeight: 1.45 }}>{text}</div>
    </div>
  );
}

export function GlobalStyle() {
  return (
    <style>{`
      * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
      body { margin: 0; font-family: -apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; background: ${c.asphalt}; }
      .num { font-family: ui-monospace,'SF Mono',Menlo,monospace; font-variant-numeric: tabular-nums; }
      button { cursor: pointer; font-family: inherit; }
      input, select, textarea { font-family: inherit; }
      button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid ${c.amber}; outline-offset: 2px; }
      main::-webkit-scrollbar { width: 0; }
      .pop { animation: pop .22s cubic-bezier(.2,.9,.3,1.15); }
      @keyframes pop { from { transform: scale(.97); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      .flash { animation: flash 1s ease-in-out infinite; }
      @keyframes flash { 0%,100% { box-shadow: 0 0 0 0 rgba(210,58,44,0.5); } 50% { box-shadow: 0 0 0 8px rgba(210,58,44,0); } }
      @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }

      /* --- Console admin : navigation latérale (responsive) --- */
      .admin-body { display: flex; max-width: 1180px; margin: 0 auto; align-items: flex-start; }
      .admin-nav { flex-shrink: 0; width: 232px; border-right: 1px solid ${c.line}; padding: 16px 12px; display: flex; flex-direction: column; gap: 3px; position: sticky; top: 0; }
      .admin-nav::-webkit-scrollbar { height: 0; width: 0; }
      .admin-main { flex: 1; min-width: 0; padding: 24px 26px 48px; }
      .gnav-btn { display: flex; align-items: center; gap: 11px; width: 100%; padding: 11px 13px; border: none; border-bottom: 2.5px solid transparent; background: transparent; border-radius: 10px; color: ${c.muted}; font-size: 14px; font-weight: 500; text-align: left; white-space: nowrap; transition: background .12s; }
      .gnav-btn:hover { background: ${c.paper}; }
      .gnav-btn.on { background: ${c.amberSoft}; color: ${c.ink}; font-weight: 700; }
      .gnav-badge { margin-left: auto; background: ${c.red}; color: #fff; border-radius: 999px; font-size: 11px; font-weight: 700; padding: 1px 6px; }
      @media (max-width: 899px) {
        .admin-body { flex-direction: column; max-width: 960px; }
        .admin-nav { width: auto; flex-direction: row; overflow-x: auto; border-right: none; border-bottom: 1px solid ${c.line}; padding: 0 8px; position: static; gap: 2px; }
        .gnav-btn { width: auto; flex-shrink: 0; border-radius: 0; padding: 13px 12px; }
        .gnav-btn:hover { background: transparent; }
        .gnav-btn.on { background: transparent; color: ${c.ink}; border-bottom: 2.5px solid ${c.amber}; border-radius: 0; }
        .gnav-badge { margin-left: 0; }
        .admin-main { padding: 20px 16px 40px; }
      }

      /* --- Espace client / prestataire : nav en bas (mobile) ou à gauche (grand écran) --- */
      .field-root { min-height: 100dvh; background: ${c.asphalt}; display: flex; justify-content: center; }
      .field-frame { width: 100%; max-width: 452px; min-height: 100dvh; background: ${c.paper}; display: flex; flex-direction: column; box-shadow: 0 0 44px rgba(0,0,0,0.25); }
      .field-body { display: flex; flex-direction: column; flex: 1; min-height: 0; }
      .field-main { order: 1; flex: 1; min-width: 0; overflow-y: auto; padding: 20px 16px 28px; }
      .field-nav { order: 2; display: flex; flex-direction: row; border-top: 1px solid ${c.line}; background: ${c.surface}; }
      .field-nav::-webkit-scrollbar { height: 0; width: 0; }
      .fnav-btn { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; border: none; background: transparent; color: ${c.muted}; font-weight: 700; font-size: 11.5px; padding: 10px 4px 12px; white-space: nowrap; }
      .fnav-btn svg { width: 20px; height: 20px; }
      .fnav-btn.on { color: ${c.amberDark}; }
      @media (min-width: 900px) {
        .field-frame { max-width: 1180px; }
        .field-body { flex-direction: row; align-items: flex-start; }
        .field-main { padding: 24px 26px 44px; }
        .field-nav { order: 0; flex-direction: column; gap: 3px; width: 230px; flex-shrink: 0; border-top: none; border-right: 1px solid ${c.line}; padding: 16px 12px; position: sticky; top: 0; }
        .fnav-btn { flex: none; width: 100%; flex-direction: row; align-items: center; justify-content: flex-start; gap: 11px; text-align: left; padding: 11px 13px; border-radius: 10px; font-size: 14px; font-weight: 500; }
        .fnav-btn svg { width: 18px; height: 18px; }
        .fnav-btn:hover { background: ${c.paper}; }
        .fnav-btn.on { background: ${c.amberSoft}; color: ${c.ink}; font-weight: 700; }
      }
    `}</style>
  );
}
