import React, { useState, useEffect, useRef } from 'react';
import {
  Truck, Send, MapPin, Phone, CheckCircle2, Navigation, Flag, Bell, Radio,
  LayoutDashboard, Users, Plus, Search, Copy, Check, Power, Trash2,
  LogOut, ShieldCheck, X, Mail, Clock, UserPlus, ClipboardList, KeyRound, BellRing,
  Package, Minus, Pencil, AlertTriangle, Eye, EyeOff, Settings, Download, FileText,
  ArrowLeft, ChevronRight, ChevronLeft, ChevronDown, CircleDot, Gauge, Calendar, CalendarX, RefreshCw, MoreVertical, Shuffle, ArrowRight, Filter, Globe, ScrollText, Building2, Upload, Store
} from 'lucide-react';
import { supabase } from './supabaseClient';
import { activerNotifications } from './push';
import { LANGS, getLang, installAutoTranslate, applyTranslations } from './i18n';
import {
  c, fieldStyle, labelStyle, subLabel, chipRow, POS_TYPES, PREST_NEXT,
  TYPE_META, STATUS_META, initials, timeAgo, beep,
  Badge, Plate, Pill, NoteBox, GlobalStyle,
} from './common.jsx';

/* Identité de l'organisation affichée à droite de « Guido » dans les en-têtes */
function OrgIdentite({ organisation }) {
  if (!organisation) return null;
  const show = organisation.logoUrl || (organisation.nom && organisation.nom !== 'Guido');
  if (!show) return null;
  return (
    <>
      <span style={{ width: 1, height: 22, background: 'rgba(255,255,255,0.25)', margin: '0 3px', flexShrink: 0 }} />
      {organisation.logoUrl && <img src={organisation.logoUrl} alt="" style={{ height: 26, maxWidth: 80, objectFit: 'contain', flexShrink: 0 }} />}
      {organisation.nom && organisation.nom !== 'Guido' && <span translate="no" style={{ color: 'rgba(255,255,255,0.92)', fontWeight: 700, fontSize: 13 }}>{organisation.nom}</span>}
    </>
  );
}

/* Sélecteur de langue (autonome : agit directement sur le moteur de traduction) */
function LangSelect({ dark = false }) {
  const [lg, setLg] = useState(getLang());
  const [open, setOpen] = useState(false);
  const cur = LANGS.find((x) => x.code === lg) || LANGS[0];
  const pick = (code) => { setLg(code); applyTranslations(code); setOpen(false); };
  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => setOpen((v) => !v)} aria-label="Langue" style={{ display: 'flex', alignItems: 'center', gap: 6, background: dark ? 'rgba(255,255,255,0.1)' : c.surface, color: dark ? '#fff' : c.ink, border: dark ? 'none' : `1px solid ${c.line}`, borderRadius: 10, padding: '8px 11px', fontSize: 13, fontWeight: 600 }}>
        <Globe size={15} /> <span translate="no" style={{ fontSize: 15 }}>{cur.flag}</span>
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 60 }} />
          <div className="pop" style={{ position: 'absolute', top: '100%', right: 0, marginTop: 6, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.16)', zIndex: 70, minWidth: 184, overflow: 'hidden' }}>
            {LANGS.map((l, i) => (
              <button key={l.code} onClick={() => pick(l.code)} translate="no" style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', border: 'none', background: l.code === lg ? c.paper : 'transparent', padding: '11px 14px', fontSize: 14, fontWeight: l.code === lg ? 800 : 600, color: c.ink, textAlign: 'left', borderBottom: i < LANGS.length - 1 ? `1px solid ${c.line}` : 'none' }}>
                <span style={{ fontSize: 16 }}>{l.flag}</span>
                <span style={{ flex: 1 }}>{l.label}</span>
                {l.code === lg && <Check size={15} color={c.amber} />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* Mappage base de données -> objets d'interface */
const mapMission = (r) => ({
  id: r.id, createdAt: new Date(r.created_at).getTime(),
  lieu: r.lieu, immat: r.immat, type: r.tyre_type, pos: r.tyre_position,
  tel: r.tel_chauffeur, message: r.message, status: r.status,
  assignedTo: r.assigned_to, assignedName: r.assigned_name,
  clientId: r.client_id, clientCompany: r.client_company,
  fourniture: r.fourniture,
  stockId: r.stock_id,
  champs: r.champs_perso || null,
});
const mapAccount = (p) => ({
  id: p.id, type: p.role, name: p.name, company: p.company,
  phone: p.phone, email: p.email, zone: p.zone, status: p.status,
  prenom: p.prenom, siret: p.siret, adresse: p.adresse,
  isSuper: !!p.is_super, organisationId: p.organisation_id,
  createdAt: new Date(p.created_at).getTime(),
});
const mapOrg = (r) => ({
  id: r.id, nom: r.nom, logoUrl: r.logo_url,
  statut: r.statut || 'actif', essaiFin: r.essai_fin,
  createdAt: new Date(r.created_at).getTime(),
});
const ORG_STATUT = {
  essai: { label: 'Essai', bg: '#FBEFCC', fg: '#B87D00' },
  actif: { label: 'Actif', bg: '#E0F0E8', fg: '#1E8E5A' },
  suspendu: { label: 'Suspendu', bg: '#FBE4E1', fg: '#D23A2C' },
};

const mapStock = (r) => ({
  id: r.id, dimension: r.dimension, marque: r.marque, etat: r.etat,
  quantite: r.quantite ?? 0, prix: r.prix, seuil: r.seuil,
  rechape: r.rechape, usure: r.usure,
  createdAt: new Date(r.created_at).getTime(),
});
const stockBas = (s) => s.etat === 'neuf' && s.seuil != null && s.quantite <= s.seuil;

const mapFacture = (r) => ({
  id: r.id, clientId: r.client_id, numero: r.numero,
  dateFacture: r.date_facture, path: r.fichier_path,
  createdAt: new Date(r.created_at).getTime(),
});
const mapDevis = (r) => ({
  id: r.id, numero: r.numero, clientId: r.client_id,
  date: r.date_devis, validite: r.validite,
  lignes: Array.isArray(r.lignes) ? r.lignes : [],
  tva: Number(r.tva) || 0, totalHT: Number(r.total_ht) || 0,
  totalTVA: Number(r.total_tva) || 0, totalTTC: Number(r.total_ttc) || 0,
  note: r.note, statut: r.statut || 'envoye',
  createdAt: new Date(r.created_at).getTime(),
});
const DEVIS_STATUT = {
  envoye: { label: 'Envoyé', bg: '#FBEFCC', fg: '#B87D00' },
  accepte: { label: 'Accepté', bg: '#E0F0E8', fg: '#1E8E5A' },
  refuse: { label: 'Refusé', bg: '#FBE4E1', fg: '#D23A2C' },
};
const euro = (n) => (Number(n) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

/* Audio partagé — débloqué par un geste utilisateur (contrainte iOS) */
let guidoAudioCtx = null;
function getGuidoAudio() {
  try {
    if (!guidoAudioCtx) guidoAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (guidoAudioCtx.state === 'suspended') guidoAudioCtx.resume();
  } catch (_) {}
  return guidoAudioCtx;
}
function unlockAudio() {
  const ctx = getGuidoAudio();
  if (!ctx) return;
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf; src.connect(ctx.destination); src.start(0);
  } catch (_) {}
}

/* ================================================================== */
/*  LOGIN (e-mail + mot de passe, pour tous les rôles)                */
/* ================================================================== */
function Login() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'sent'
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  // Champs d'inscription
  const [name, setName] = useState('');
  const [prenom, setPrenom] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [siret, setSiret] = useState('');
  const [adresse, setAdresse] = useState('');

  const submit = async () => {
    setErr(''); setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
    setBusy(false);
    if (error) setErr('E-mail ou mot de passe incorrect.');
  };

  const forgot = async () => {
    if (!email.trim()) { setErr('Saisissez votre adresse e-mail.'); return; }
    setErr(''); setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
    setBusy(false);
    if (error) { setErr(error.message); return; }
    setMode('forgotSent');
  };

  const validSignup = name.trim() && prenom.trim() && company.trim() && email.trim() && pass.length >= 6;
  const signup = async () => {
    setErr(''); setBusy(true);
    const { data, error } = await supabase.functions.invoke('inscription-client', {
      body: { name: name.trim(), prenom: prenom.trim(), company: company.trim(), email: email.trim(), phone: phone.trim(), siret: siret.trim(), adresse: adresse.trim(), password: pass },
    });
    setBusy(false);
    if (error) { setErr(error.message); return; }
    if (data?.error) { setErr(data.error); return; }
    setMode('sent');
  };

  const shell = (inner) => (
    <div style={{ minHeight: '100dvh', background: c.asphalt, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}><LangSelect dark /></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 24, justifyContent: 'center' }}>
          <img src="/logo-emblem.png" alt="Guido" style={{ width: 42, height: 42, objectFit: 'contain' }} />
          <div><div style={{ fontSize: 22, fontWeight: 800, color: '#fff', lineHeight: 1 }}>Guido</div><div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 3 }}>Dépannage poids lourd</div></div>
        </div>
        <div style={{ background: c.surface, borderRadius: 18, padding: 22 }}>{inner}</div>
      </div>
    </div>
  );

  if (mode === 'sent') {
    return shell(
      <div style={{ textAlign: 'center', padding: '10px 4px' }}>
        <div style={{ width: 54, height: 54, borderRadius: 16, background: c.greenSoft, color: c.green, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}><CheckCircle2 size={30} /></div>
        <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800, color: c.ink }}>Demande envoyée</h2>
        <p style={{ margin: '0 0 20px', fontSize: 14, color: c.muted, lineHeight: 1.5 }}>Votre compte a bien été créé. Il sera actif dès que Guido aura validé votre inscription. Vous pourrez alors vous connecter.</p>
        <button onClick={() => { setMode('login'); setErr(''); }} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: c.ink, color: '#fff', fontSize: 15, fontWeight: 800 }}>Retour à la connexion</button>
      </div>
    );
  }

  if (mode === 'forgotSent') {
    return shell(
      <div style={{ textAlign: 'center', padding: '10px 4px' }}>
        <div style={{ width: 54, height: 54, borderRadius: 16, background: c.greenSoft, color: c.green, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}><Mail size={28} /></div>
        <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800, color: c.ink }}>E-mail envoyé</h2>
        <p style={{ margin: '0 0 20px', fontSize: 14, color: c.muted, lineHeight: 1.5 }}>Si un compte existe pour <b>{email.trim()}</b>, vous recevrez un lien pour choisir un nouveau mot de passe. Pensez à vérifier vos courriers indésirables.</p>
        <button onClick={() => { setMode('login'); setErr(''); }} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: c.ink, color: '#fff', fontSize: 15, fontWeight: 800 }}>Retour à la connexion</button>
      </div>
    );
  }

  if (mode === 'forgot') {
    return shell(
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}><KeyRound size={18} color={c.amber} /><span style={{ fontSize: 15, fontWeight: 700, color: c.ink }}>Mot de passe oublié</span></div>
        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: c.muted, lineHeight: 1.5 }}>Indiquez l'adresse e-mail de votre compte. Nous vous enverrons un lien pour réinitialiser votre mot de passe.</p>
        <label style={labelStyle}>Adresse e-mail</label>
        <input style={fieldStyle} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@societe.fr" onKeyDown={(e) => e.key === 'Enter' && forgot()} />
        {err && <div style={{ color: c.red, fontSize: 13, marginTop: 8 }}>{err}</div>}
        <button onClick={forgot} disabled={busy} style={{ marginTop: 16, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: c.amber, color: '#fff', fontSize: 15, fontWeight: 800, opacity: busy ? 0.6 : 1 }}>
          {busy ? 'Envoi…' : 'Envoyer le lien'}
        </button>
        <button onClick={() => { setMode('login'); setErr(''); }} style={{ marginTop: 14, width: '100%', border: 'none', background: 'transparent', color: c.muted, fontSize: 13.5, fontWeight: 600 }}>← Retour à la connexion</button>
      </div>
    );
  }

  if (mode === 'signup') {
    return shell(
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}><UserPlus size={18} color={c.amber} /><span style={{ fontSize: 15, fontWeight: 700, color: c.ink }}>Créer un compte client</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1 }}><label style={labelStyle}>Prénom</label><input style={fieldStyle} value={prenom} onChange={(e) => setPrenom(e.target.value)} /></div>
            <div style={{ flex: 1 }}><label style={labelStyle}>Nom</label><input style={fieldStyle} value={name} onChange={(e) => setName(e.target.value)} /></div>
          </div>
          <div><label style={labelStyle}>Société</label><input style={fieldStyle} value={company} onChange={(e) => setCompany(e.target.value)} /></div>
          <div><label style={labelStyle}>E-mail</label><input style={fieldStyle} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@societe.fr" /></div>
          <div><label style={labelStyle}>Téléphone</label><input type="tel" style={fieldStyle} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="06 12 34 56 78" /></div>
          <div><label style={labelStyle}>SIRET</label><input style={fieldStyle} value={siret} onChange={(e) => setSiret(e.target.value)} placeholder="14 chiffres" /></div>
          <div><label style={labelStyle}>Adresse postale</label><input style={fieldStyle} value={adresse} onChange={(e) => setAdresse(e.target.value)} /></div>
          <div><label style={labelStyle}>Mot de passe</label><input type="password" style={fieldStyle} value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Au moins 6 caractères" /></div>
          {err && <div style={{ color: c.red, fontSize: 13 }}>{err}</div>}
          <button onClick={signup} disabled={!validSignup || busy} style={{ marginTop: 2, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: validSignup && !busy ? c.amber : c.line, color: validSignup && !busy ? '#fff' : c.muted, fontSize: 15, fontWeight: 800 }}>{busy ? 'Création…' : 'Créer mon compte'}</button>
          <button onClick={() => { setMode('login'); setErr(''); }} style={{ border: 'none', background: 'transparent', color: c.muted, fontSize: 13.5, fontWeight: 600 }}>← J'ai déjà un compte</button>
        </div>
      </div>
    );
  }

  return shell(
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}><KeyRound size={18} color={c.amber} /><span style={{ fontSize: 15, fontWeight: 700, color: c.ink }}>Connexion</span></div>
      <div style={{ marginBottom: 13 }}><label style={labelStyle}>Adresse e-mail</label>
        <input style={fieldStyle} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@societe.fr" onKeyDown={(e) => e.key === 'Enter' && submit()} /></div>
      <label style={labelStyle}>Mot de passe</label>
      <input type="password" style={fieldStyle} value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••" onKeyDown={(e) => e.key === 'Enter' && submit()} />
      <div style={{ textAlign: 'right', marginTop: 8 }}>
        <button onClick={() => { setMode('forgot'); setErr(''); }} style={{ border: 'none', background: 'transparent', color: c.amberDark, fontSize: 13, fontWeight: 700, padding: 0 }}>Mot de passe oublié ?</button>
      </div>
      {err && <div style={{ color: c.red, fontSize: 13, marginTop: 8 }}>{err}</div>}
      <button onClick={submit} disabled={busy} style={{ marginTop: 16, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: c.amber, color: '#fff', fontSize: 15, fontWeight: 800, opacity: busy ? 0.6 : 1 }}>
        {busy ? 'Connexion…' : 'Se connecter'}
      </button>
      <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${c.line}`, textAlign: 'center' }}>
        <span style={{ fontSize: 13.5, color: c.muted }}>Pas encore client ? </span>
        <button onClick={() => { setMode('signup'); setErr(''); }} style={{ border: 'none', background: 'transparent', color: c.amberDark, fontSize: 13.5, fontWeight: 800 }}>Créer un compte</button>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  BIENVENUE (l'invité définit son mot de passe)                     */
/* ================================================================== */
function Bienvenue({ hasSession, onDone }) {
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setErr('');
    if (pass.length < 8) { setErr('8 caractères minimum.'); return; }
    if (pass !== pass2) { setErr('Les deux mots de passe diffèrent.'); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pass });
    if (error) { setBusy(false); setErr(error.message); return; }
    await supabase.rpc('activer_mon_compte');
    setBusy(false);
    onDone();
  };

  return (
    <div style={{ minHeight: '100dvh', background: c.asphalt, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 24, justifyContent: 'center' }}>
          <img src="/logo-emblem.png" alt="Guido" style={{ width: 42, height: 42, objectFit: 'contain' }} />
          <div><div style={{ fontSize: 22, fontWeight: 800, color: '#fff', lineHeight: 1 }}>Bienvenue</div><div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 3 }}>Activez votre compte Guido</div></div>
        </div>
        <div style={{ background: c.surface, borderRadius: 18, padding: 22 }}>
          {!hasSession ? (
            <div style={{ fontSize: 14, color: c.muted }}>
              Ce lien d'invitation n'est plus valide ou a expiré. Demandez un nouveau lien à Guido.
            </div>
          ) : (
            <>
              <div style={{ fontSize: 14, color: c.muted, marginBottom: 16 }}>Choisissez votre mot de passe pour accéder à Guido.</div>
              <div style={{ marginBottom: 13 }}><label style={labelStyle}>Mot de passe</label>
                <input type="password" style={fieldStyle} value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Au moins 8 caractères" /></div>
              <label style={labelStyle}>Confirmer</label>
              <input type="password" style={fieldStyle} value={pass2} onChange={(e) => setPass2(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
              {err && <div style={{ color: c.red, fontSize: 13, marginTop: 8 }}>{err}</div>}
              <button onClick={submit} disabled={busy} style={{ marginTop: 16, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: c.amber, color: '#fff', fontSize: 15, fontWeight: 800, opacity: busy ? 0.6 : 1 }}>
                {busy ? 'Activation…' : 'Activer mon compte'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  RÉINITIALISATION (depuis le lien « mot de passe oublié »)         */
/* ================================================================== */
function Reinitialiser({ onDone }) {
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(false);

  const submit = async () => {
    setErr('');
    if (pass.length < 8) { setErr('8 caractères minimum.'); return; }
    if (pass !== pass2) { setErr('Les deux mots de passe diffèrent.'); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pass });
    setBusy(false);
    if (error) { setErr(/different from the old/i.test(error.message) ? "Le nouveau mot de passe doit être différent de l'ancien." : error.message); return; }
    setOk(true);
  };

  return (
    <div style={{ minHeight: '100dvh', background: c.asphalt, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 24, justifyContent: 'center' }}>
          <img src="/logo-emblem.png" alt="Guido" style={{ width: 42, height: 42, objectFit: 'contain' }} />
          <div><div style={{ fontSize: 22, fontWeight: 800, color: '#fff', lineHeight: 1 }}>Nouveau mot de passe</div><div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 3 }}>Choisissez votre nouveau mot de passe</div></div>
        </div>
        <div style={{ background: c.surface, borderRadius: 18, padding: 22 }}>
          {ok ? (
            <div style={{ textAlign: 'center', padding: '6px 2px' }}>
              <div style={{ width: 54, height: 54, borderRadius: 16, background: c.greenSoft, color: c.green, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}><CheckCircle2 size={30} /></div>
              <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800, color: c.ink }}>Mot de passe modifié</h2>
              <p style={{ margin: '0 0 20px', fontSize: 14, color: c.muted, lineHeight: 1.5 }}>Votre mot de passe a bien été mis à jour. Vous êtes connecté.</p>
              <button onClick={onDone} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: c.amber, color: '#fff', fontSize: 15, fontWeight: 800 }}>Accéder à Guido</button>
            </div>
          ) : (
            <>
              <div style={{ fontSize: 14, color: c.muted, marginBottom: 16 }}>Saisissez votre nouveau mot de passe pour votre compte Guido.</div>
              <div style={{ marginBottom: 13 }}><label style={labelStyle}>Nouveau mot de passe</label>
                <input type="password" style={fieldStyle} value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Au moins 8 caractères" /></div>
              <label style={labelStyle}>Confirmer</label>
              <input type="password" style={fieldStyle} value={pass2} onChange={(e) => setPass2(e.target.value)} placeholder="Retapez le mot de passe" onKeyDown={(e) => e.key === 'Enter' && submit()} />
              {err && <div style={{ color: c.red, fontSize: 13, marginTop: 8 }}>{err}</div>}
              <button onClick={submit} disabled={busy} style={{ marginTop: 16, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: c.amber, color: '#fff', fontSize: 15, fontWeight: 800, opacity: busy ? 0.6 : 1 }}>
                {busy ? 'Enregistrement…' : 'Enregistrer le mot de passe'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  CLIENT                                                            */
/* ================================================================== */
function Info({ label, value, mono }) {
  return (
    <div style={{ background: c.paper, borderRadius: 9, padding: '8px 10px' }}>
      <div style={{ fontSize: 11, color: c.muted, marginBottom: 2 }}>{label}</div>
      <div className={mono ? 'num' : undefined} style={{ fontSize: 13.5, fontWeight: 700, color: c.ink, wordBreak: 'break-word' }}>{value || '—'}</div>
    </div>
  );
}

function FournitureTag({ v }) {
  if (!v) return null;
  const guido = v === 'guido';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 999, padding: '5px 11px', fontSize: 12.5, fontWeight: 700, background: guido ? c.amberSoft : c.paper, color: guido ? c.amberDark : c.muted, border: guido ? `1px solid ${c.hazard}` : `1px solid ${c.line}` }}>
      {guido ? '🛞 Pneu à fournir par Guido' : '✓ Client déjà équipé'}
    </span>
  );
}

/* Carte détaillée d'une mission — affiche toutes les informations saisies */
function MissionDetail({ m, client }) {
  const dateStr = new Date(m.createdAt).toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return (
    <div style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 14, padding: '14px 15px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 11 }}>
        <Plate value={m.immat} /><Pill status={m.status} client={client} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, color: c.ink, marginBottom: 10 }}><MapPin size={15} color={c.amber} /> {m.lieu}</div>
      {m.fourniture && <div style={{ marginBottom: 10 }}><FournitureTag v={m.fourniture} /></div>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: m.message ? 10 : 0 }}>
        <Info label="Type de pneu" value={m.type} mono />
        <Info label="Position" value={m.pos} />
        <Info label="Téléphone chauffeur" value={m.tel} mono />
        <Info label="Date et heure" value={dateStr} />
        {!client && <Info label="Client" value={m.clientCompany} />}
        {m.assignedName && <Info label="Prestataire" value={m.assignedName} />}
      </div>
      {m.message && <NoteBox text={m.message} />}
    </div>
  );
}

function ClientView({ missions, onSend, stock = [], onEnableAlerts, alertsState, champs = [] }) {
  const [lieu, setLieu] = useState('');
  const [immat, setImmat] = useState('');
  const [type, setType] = useState('');
  const [element, setElement] = useState('');
  const [cote, setCote] = useState('');
  const [essieu, setEssieu] = useState(null);
  const [inout, setInout] = useState('');
  const [tel, setTel] = useState('');
  const [message, setMessage] = useState('');
  const [fourniture, setFourniture] = useState('');
  const [dim, setDim] = useState('');
  const [offreId, setOffreId] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('new');
  const [reponses, setReponses] = useState({});

  const setRep = (id, val) => setReponses((r) => ({ ...r, [id]: val }));
  const champsOk = (champs || []).every((ch) => !ch.obligatoire || (reponses[ch.id] != null && String(reponses[ch.id]).trim() !== ''));

  const offres = (stock || []).filter((s) => (s.quantite || 0) > 0);
  const dimensions = [...new Set(offres.map((o) => o.dimension))].sort();
  const offresDim = offres.filter((o) => o.dimension === dim);
  const chosenOffre = offres.find((o) => o.id === offreId);

  const needInout = element === 'Tracteur' && (essieu === 2 || essieu === 3);
  const pos = element && cote && essieu ? `${element} ${cote}${essieu}${needInout && inout ? ' ' + inout : ''}` : '';
  const typeFinal = fourniture === 'guido'
    ? (chosenOffre ? `${chosenOffre.dimension}${chosenOffre.marque ? ' ' + chosenOffre.marque : ''}` : '')
    : type.trim();
  const pneuOk = fourniture === 'guido' ? !!offreId : !!type.trim();
  const valid = lieu.trim() && immat.trim() && tel.trim() && element && cote && essieu && (!needInout || inout) && fourniture && pneuOk && champsOk;

  const send = async () => {
    setBusy(true);
    // Construire les réponses lisibles (libellé -> valeur) pour l'admin
    const champsPerso = (champs || [])
      .map((ch) => ({ label: ch.label, valeur: reponses[ch.id] ?? '' }))
      .filter((x) => String(x.valeur).trim() !== '');
    const ok = await onSend({ lieu: lieu.trim(), immat: immat.trim().toUpperCase(), type: typeFinal, pos, tel: tel.trim(), message: message.trim(), fourniture, stockId: fourniture === 'guido' ? offreId : null, champsPerso: champsPerso.length ? champsPerso : null });
    setBusy(false);
    if (ok) {
      setLieu(''); setImmat(''); setType(''); setTel(''); setElement(''); setCote(''); setEssieu(null); setInout(''); setMessage(''); setFourniture(''); setDim(''); setOffreId(''); setReponses({});
      setSent(true); setTimeout(() => setSent(false), 2600);
    }
  };
  const chip = (label, active, onClick, key) => (
    <button key={key ?? label} onClick={onClick} style={{ padding: '9px 15px', borderRadius: 10, fontSize: 13.5, fontWeight: 600, border: `1.5px solid ${active ? c.ink : c.line}`, background: active ? c.ink : c.surface, color: active ? '#fff' : c.ink }}>{label}</button>
  );
  const mine = [...missions].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div>
      {alertsState !== 'on' && (
        <button onClick={onEnableAlerts} style={{ width: '100%', marginBottom: 14, padding: '12px', borderRadius: 12, border: `1.5px solid ${c.amber}`, background: c.amberSoft, color: c.amberDark, fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <BellRing size={17} /> Activer les alertes sur cet appareil
        </button>
      )}
      <div style={{ display: 'flex', gap: 6, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, padding: 4, marginBottom: 18 }}>
        {[{ k: 'new', label: 'Nouvelle mission' }, { k: 'history', label: `Historique${mine.length ? ` (${mine.length})` : ''}` }].map((t) => {
          const on = tab === t.k;
          return <button key={t.k} onClick={() => setTab(t.k)} style={{ flex: 1, padding: '10px', borderRadius: 9, border: 'none', fontSize: 14, fontWeight: 700, background: on ? c.ink : 'transparent', color: on ? '#fff' : c.muted }}>{t.label}</button>;
        })}
      </div>

      {tab === 'new' ? (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 16, padding: 16 }}>
            <div><label style={labelStyle}>Lieu du dépannage</label>
              <input style={fieldStyle} value={lieu} onChange={(e) => setLieu(e.target.value)} placeholder="Ex. A6 sortie 14, aire de Nemours" /></div>
            <div><label style={labelStyle}>Immatriculation</label>
              <input style={{ ...fieldStyle, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'ui-monospace, Menlo, monospace' }} value={immat} onChange={(e) => setImmat(e.target.value.toUpperCase())} placeholder="AB-123-CD" /></div>

            <div>
              <label style={labelStyle}>Fourniture du pneumatique</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[{ k: 'guido', label: 'Commander via Guido' }, { k: 'client', label: 'Client déjà équipé' }].map((o) => {
                  const on = fourniture === o.k;
                  return <button key={o.k} onClick={() => { setFourniture(o.k); setType(''); setDim(''); setOffreId(''); }} style={{ flex: 1, padding: '11px 10px', borderRadius: 10, fontSize: 13.5, fontWeight: 700, border: `1.5px solid ${on ? c.amber : c.line}`, background: on ? c.amberSoft : c.surface, color: on ? c.amberDark : c.ink }}>{o.label}</button>;
                })}
              </div>
            </div>

            {fourniture === 'client' && (
              <div><label style={labelStyle}>Type de pneu</label>
                <input style={fieldStyle} list="tp" value={type} onChange={(e) => setType(e.target.value)} placeholder="Ex. 315/80 R22.5" />
                <datalist id="tp">{POS_TYPES.map((t) => <option key={t} value={t} />)}</datalist></div>
            )}

            {fourniture === 'guido' && (offres.length === 0 ? (
              <div style={{ background: c.amberSoft, border: `1px solid ${c.hazard}`, borderRadius: 10, padding: '11px 13px', fontSize: 13.5, color: c.ink }}>
                Pneumatique indisponible, choisissez « Client déjà équipé » ou contactez Guido.
              </div>
            ) : (
              <>
                <div><label style={labelStyle}>Dimension du pneu</label>
                  <select style={fieldStyle} value={dim} onChange={(e) => { setDim(e.target.value); setOffreId(''); }}>
                    <option value="">Choisir une dimension…</option>
                    {dimensions.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select></div>
                {dim && (
                  <div>
                    <label style={labelStyle}>Offre disponible</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {offresDim.map((o) => {
                        const on = offreId === o.id;
                        return (
                          <button key={o.id} onClick={() => setOffreId(o.id)} style={{ textAlign: 'left', padding: '12px 13px', borderRadius: 11, border: `1.5px solid ${on ? c.amber : c.line}`, background: on ? c.amberSoft : c.surface }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                              <div>
                                <div className="num" style={{ fontSize: 14.5, fontWeight: 800, color: c.ink }}>{o.dimension}</div>
                                <div style={{ fontSize: 12.5, color: c.muted, marginTop: 2 }}>{o.marque || 'Sans marque'} · {o.etat === 'neuf' ? 'Neuf' : 'Occasion'}{o.etat === 'occasion' && o.usure != null ? ` · usure ${o.usure}%` : ''}</div>
                              </div>
                              <div className="num" style={{ fontSize: 16, fontWeight: 800, color: c.amberDark }}>{o.prix != null ? `${o.prix} €` : '—'}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ))}

            <div>
              <label style={labelStyle}>Position du pneu</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                <div><div style={subLabel}>Élément</div><div style={chipRow}>
                  {chip('Tracteur', element === 'Tracteur', () => setElement('Tracteur'))}
                  {chip('Remorque', element === 'Remorque', () => { setElement('Remorque'); setInout(''); })}
                </div></div>
                <div><div style={subLabel}>Côté</div><div style={chipRow}>
                  {chip('Gauche', cote === 'G', () => setCote('G'))}
                  {chip('Droite', cote === 'D', () => setCote('D'))}
                </div></div>
                <div><div style={subLabel}>N° d'essieu</div><div style={chipRow}>
                  {[1, 2, 3].map((n) => chip(String(n), essieu === n, () => setEssieu(n), n))}
                </div></div>
                {needInout && (
                  <div className="pop"><div style={subLabel}>Roue (essieu jumelé)</div><div style={chipRow}>
                    {chip('Intérieur', inout === 'Int', () => setInout('Int'))}
                    {chip('Extérieur', inout === 'Ext', () => setInout('Ext'))}
                  </div></div>
                )}
                {pos && <div style={{ fontSize: 13, color: c.muted, background: c.paper, borderRadius: 9, padding: '9px 11px' }}>Position retenue : <b className="num" style={{ color: c.ink }}>{pos}</b></div>}
              </div>
            </div>

            <div><label style={labelStyle}>Téléphone du chauffeur</label>
              <input type="tel" inputMode="tel" style={fieldStyle} value={tel} onChange={(e) => setTel(e.target.value)} placeholder="06 12 34 56 78" /></div>

            {(champs || []).map((ch) => (
              <div key={ch.id}>
                <label style={labelStyle}>{ch.label}{ch.obligatoire ? '' : ' (optionnel)'}</label>
                {ch.type === 'liste' ? (
                  <select style={fieldStyle} value={reponses[ch.id] || ''} onChange={(e) => setRep(ch.id, e.target.value)}>
                    <option value="">Choisir…</option>
                    {(ch.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : ch.type === 'oui_non' ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['Oui', 'Non'].map((o) => { const on = reponses[ch.id] === o; return <button key={o} type="button" onClick={() => setRep(ch.id, o)} style={{ flex: 1, padding: '11px', borderRadius: 10, fontSize: 14, fontWeight: 700, border: `1.5px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.ink }}>{o}</button>; })}
                  </div>
                ) : (
                  <input style={fieldStyle} value={reponses[ch.id] || ''} onChange={(e) => setRep(ch.id, e.target.value)} placeholder={ch.label} />
                )}
              </div>
            ))}

            <div><label style={labelStyle}>Message / spécificité (optionnel)</label>
              <textarea rows={3} style={{ ...fieldStyle, resize: 'vertical', minHeight: 74, lineHeight: 1.5 }} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ex. Camion en sous-sol, accès poids lourd difficile, pneu déjà démonté…" /></div>

            <button onClick={send} disabled={!valid || busy} style={{ marginTop: 2, width: '100%', padding: '15px', borderRadius: 13, border: 'none', background: valid && !busy ? c.amber : c.line, color: valid && !busy ? '#fff' : c.muted, fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9 }}>
              <Send size={19} strokeWidth={2.4} /> {busy ? 'Envoi…' : 'Envoyer la demande'}
            </button>
          </div>

          {sent && <div className="pop" style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 9, background: c.greenSoft, color: c.green, borderRadius: 12, padding: '12px 14px', fontSize: 14, fontWeight: 600 }}><CheckCircle2 size={18} /> Demande envoyée à Guido</div>}
        </>
      ) : (
        <div>
          <p style={{ margin: '0 0 14px', fontSize: 13, color: c.muted }}>Vos demandes des 3 derniers mois.</p>
          {mine.length === 0 ? (
            <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '36px 0', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucune mission pour le moment.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {mine.map((m) => <MissionDetail key={m.id} m={m} client />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  ALARME PLEIN ÉCRAN (app ouverte)                                  */
/* ================================================================== */
function AlarmOverlay({ mission, onAccept, title = 'NOUVELLE MISSION', actionLabel = 'Accepter la mission' }) {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let stopped = false;
    const ctx = getGuidoAudio();

    const tone = () => {
      if (!ctx || stopped) return;
      try {
        const now = ctx.currentTime;
        [[880, 0, 0.2], [1245, 0.25, 0.25]].forEach(([f, s, d]) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'square';
          o.frequency.value = f;
          o.connect(g); g.connect(ctx.destination);
          g.gain.setValueAtTime(0.0001, now + s);
          g.gain.exponentialRampToValueAtTime(0.5, now + s + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, now + s + d);
          o.start(now + s); o.stop(now + s + d);
        });
      } catch (_) {}
    };
    const vibrate = () => { try { navigator.vibrate && navigator.vibrate([900, 300, 900, 300, 900]); } catch (_) {} };

    tone(); vibrate();
    const a = setInterval(tone, 900);
    const v = setInterval(vibrate, 3200);
    return () => {
      stopped = true;
      clearInterval(a); clearInterval(v);
      try { navigator.vibrate && navigator.vibrate(0); } catch (_) {}
    };
  }, []);

  const accept = async () => { setBusy(true); try { await onAccept(); } finally { /* overlay se ferme via le parent */ } };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: c.red, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center', animation: 'guidoAlarm 1s ease-in-out infinite' }}>
      <style>{`@keyframes guidoAlarm{0%,100%{filter:brightness(1)}50%{filter:brightness(1.3)}}`}</style>
      <Bell size={64} color="#fff" />
      <div style={{ marginTop: 14, fontSize: 12, fontWeight: 800, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.8)' }}>GUIDO</div>
      <h1 style={{ margin: '6px 0 0', fontSize: 32, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>{title}</h1>
      <div style={{ marginTop: 20, background: 'rgba(255,255,255,0.14)', borderRadius: 16, padding: '16px 20px', maxWidth: 360, width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}><Plate value={mission.immat} /></div>
        <div style={{ color: '#fff', fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><MapPin size={18} /> {mission.lieu}</div>
        {mission.pos && <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 6 }}>{mission.type} · {mission.pos}</div>}
        {mission.message && <div style={{ color: '#fff', fontSize: 13, marginTop: 10, fontStyle: 'italic' }}>“{mission.message}”</div>}
      </div>
      <button onClick={accept} disabled={busy} style={{ marginTop: 28, width: '100%', maxWidth: 360, padding: '18px', borderRadius: 16, border: 'none', background: '#fff', color: c.red, fontSize: 18, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <CheckCircle2 size={22} /> {busy ? 'Un instant…' : actionLabel}
      </button>
      <div style={{ marginTop: 14, color: 'rgba(255,255,255,0.75)', fontSize: 12.5 }}>L'alarme s'arrête à l'acceptation</div>
    </div>
  );
}

/* ================================================================== */
/*  PRESTATAIRE                                                       */
/* ================================================================== */
function PrestataireView({ missions, onAdvance, alertMission, onDismissAlert, onEnableAlerts, alertsState }) {
  const active = missions.filter((m) => m.status !== 'terminee').sort((a, b) => b.createdAt - a.createdAt);
  const done = missions.filter((m) => m.status === 'terminee').sort((a, b) => b.createdAt - a.createdAt);
  const [tab, setTab] = useState('active');

  return (
    <div>
      {alertMission && (
        <AlarmOverlay
          mission={alertMission}
          onAccept={async () => { await onAdvance(alertMission.id, alertMission.status); onDismissAlert(); }}
        />
      )}

      {alertsState !== 'on' && (
        <button onClick={onEnableAlerts} style={{ width: '100%', marginBottom: 16, padding: '12px', borderRadius: 12, border: `1.5px solid ${c.amber}`, background: c.amberSoft, color: c.amberDark, fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <BellRing size={17} /> Activer les alertes sur cet appareil
        </button>
      )}

      <div style={{ display: 'flex', gap: 6, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, padding: 4, marginBottom: 16 }}>
        {[{ k: 'active', label: `En cours${active.length ? ` (${active.length})` : ''}` }, { k: 'history', label: `Historique${done.length ? ` (${done.length})` : ''}` }].map((t) => {
          const on = tab === t.k;
          return <button key={t.k} onClick={() => setTab(t.k)} style={{ flex: 1, padding: '10px', borderRadius: 9, border: 'none', fontSize: 14, fontWeight: 700, background: on ? c.ink : 'transparent', color: on ? '#fff' : c.muted }}>{t.label}</button>;
        })}
      </div>

      {tab === 'active' ? (
        <>
          {active.length === 0 && <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '30px 0', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucune mission en cours.</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {active.map((m) => {
              const step = PREST_NEXT[m.status];
              const isNew = m.status === 'assignee';
              return (
                <div key={m.id} style={{ background: c.surface, border: `1px solid ${isNew ? c.amber : c.line}`, borderRadius: 16, padding: 15 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}><Plate value={m.immat} /><Pill status={m.status} /></div>
                  {m.fourniture && <div style={{ marginBottom: 10 }}><FournitureTag v={m.fourniture} /></div>}
                  {m.message && <NoteBox text={m.message} />}
                  <a href={`https://maps.google.com/?q=${encodeURIComponent(m.lieu)}`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none', color: c.ink, background: c.paper, borderRadius: 10, padding: '10px 12px', marginBottom: 8 }}>
                    <MapPin size={17} color={c.amber} /><span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{m.lieu}</span><Navigation size={15} color={c.muted} />
                  </a>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <div style={{ flex: 1, background: c.paper, borderRadius: 10, padding: '9px 11px' }}><div style={{ fontSize: 11, color: c.muted, marginBottom: 2 }}>Type de pneu</div><div className="num" style={{ fontSize: 14, fontWeight: 700, color: c.ink }}>{m.type}</div></div>
                    <div style={{ flex: 1, background: c.paper, borderRadius: 10, padding: '9px 11px' }}><div style={{ fontSize: 11, color: c.muted, marginBottom: 2 }}>Position</div><div style={{ fontSize: 14, fontWeight: 700, color: c.ink }}>{m.pos}</div></div>
                  </div>
                  <a href={`tel:${(m.tel || '').replace(/\s/g, '')}`} style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none', color: c.ink, background: c.paper, borderRadius: 10, padding: '10px 12px' }}>
                    <Phone size={17} color={c.green} /><span style={{ flex: 1, fontSize: 13, color: c.muted }}>Chauffeur</span><span className="num" style={{ fontSize: 14.5, fontWeight: 700 }}>{m.tel}</span>
                  </a>
                  {step && (
                    <button onClick={() => onAdvance(m.id, m.status)} style={{ marginTop: 12, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: m.status === 'assignee' ? c.amber : c.ink, color: '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      {m.status === 'assignee' ? <Flag size={17} /> : <CheckCircle2 size={17} />}{step.label}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div>
          <p style={{ margin: '0 0 14px', fontSize: 13, color: c.muted }}>Vos missions terminées des 3 derniers mois.</p>
          {done.length === 0 ? (
            <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '36px 0', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucune mission terminée.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {done.map((m) => <MissionDetail key={m.id} m={m} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PasswordModal({ onClose }) {
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);
  const valid = p1.length >= 6 && p1 === p2;

  const submit = async () => {
    setBusy(true); setErr('');
    const { error } = await supabase.auth.updateUser({ password: p1 });
    setBusy(false);
    if (error) {
      setErr(/different from the old/i.test(error.message) ? "Le nouveau mot de passe doit être différent de l'ancien." : error.message);
      return;
    }
    setOk(true); setTimeout(onClose, 1600);
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 60 }}>
      <div className="pop" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 400, background: c.surface, borderRadius: 18, padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><KeyRound size={19} color={c.amber} /><h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: c.ink }}>Changer mon mot de passe</h2></div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: 'transparent', color: c.muted }}><X size={20} /></button>
        </div>
        {ok ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, background: c.greenSoft, color: c.green, borderRadius: 12, padding: '13px 15px', fontSize: 14, fontWeight: 600 }}><CheckCircle2 size={18} /> Mot de passe mis à jour</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={labelStyle}>Nouveau mot de passe</label>
              <div style={{ position: 'relative' }}>
                <input type={show ? 'text' : 'password'} style={{ ...fieldStyle, paddingRight: 42 }} value={p1} onChange={(e) => setP1(e.target.value)} placeholder="Au moins 6 caractères" />
                <button onClick={() => setShow((s) => !s)} aria-label="Afficher" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'transparent', color: c.muted, padding: 6 }}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Confirmer le mot de passe</label>
              <input type={show ? 'text' : 'password'} style={fieldStyle} value={p2} onChange={(e) => setP2(e.target.value)} placeholder="Retapez le mot de passe" />
            </div>
            {p2 && p1 !== p2 && <div style={{ color: c.red, fontSize: 12.5 }}>Les deux mots de passe ne correspondent pas.</div>}
            {err && <div style={{ color: c.red, fontSize: 12.5 }}>{err}</div>}
            <button onClick={submit} disabled={!valid || busy} style={{ marginTop: 2, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: valid && !busy ? c.amber : c.line, color: valid && !busy ? '#fff' : c.muted, fontSize: 15, fontWeight: 800 }}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
          </div>
        )}
      </div>
    </div>
  );
}

function ContactView({ contact }) {
  const rows = [
    { icon: Mail, label: 'E-mail', value: contact?.email },
    { icon: Phone, label: 'Téléphone', value: contact?.phone },
    { icon: MapPin, label: 'Adresse du siège', value: contact?.adresse },
  ];
  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: c.ink }}>Contact</h1>
      <p style={{ margin: '0 0 20px', fontSize: 13.5, color: c.muted }}>Une question ou une réclamation ? Contactez Guido.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {rows.map((r) => (
          <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 13, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 14, padding: '15px 16px' }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: c.amberSoft, color: c.amberDark, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><r.icon size={20} /></div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11.5, color: c.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{r.label}</div>
              <div style={{ fontSize: 15.5, fontWeight: 700, color: c.ink, wordBreak: 'break-word' }}>{r.value || '—'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminContact({ contact, onSave }) {
  const [email, setEmail] = useState(contact?.email || '');
  const [phone, setPhone] = useState(contact?.phone || '');
  const [adresse, setAdresse] = useState(contact?.adresse || '');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = async () => {
    setBusy(true); setDone(false);
    await onSave({ email: email.trim(), phone: phone.trim(), adresse: adresse.trim() });
    setBusy(false); setDone(true); setTimeout(() => setDone(false), 2200);
  };
  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Coordonnées de contact</h1>
      <p style={{ margin: '0 0 20px', fontSize: 13.5, color: c.muted }}>Ces informations sont affichées aux clients et prestataires dans leur onglet « Contact ».</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 16, padding: 16, maxWidth: 460 }}>
        <div><label style={labelStyle}>E-mail de contact</label><input style={fieldStyle} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@…" /></div>
        <div><label style={labelStyle}>Téléphone</label><input style={fieldStyle} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="06 12 34 56 78" /></div>
        <div><label style={labelStyle}>Adresse du siège</label><input style={fieldStyle} value={adresse} onChange={(e) => setAdresse(e.target.value)} placeholder="15 rue de Reuilly, Paris 12" /></div>
        <button onClick={submit} disabled={busy} style={{ marginTop: 2, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: busy ? c.line : c.amber, color: busy ? c.muted : '#fff', fontSize: 15, fontWeight: 800 }}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
        {done && <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: c.green, fontSize: 13.5, fontWeight: 600 }}><CheckCircle2 size={16} /> Coordonnées mises à jour</div>}
      </div>
    </div>
  );
}

const VEHIC_TYPES = ['Tracteur', 'Porteur', 'Remorque', 'Semi-remorque'];
const mapVehicule = (r) => ({ id: r.id, clientId: r.client_id, immat: r.immat, vtype: r.vtype, essieux: Array.isArray(r.essieux) ? r.essieux : null, createdAt: new Date(r.created_at).getTime() });

const normImmat = (s) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/* Recharge l'app en récupérant la dernière version (vide le cache PWA) */
async function forceRefresh() {
  try {
    if (window.caches) { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); }
    if ('serviceWorker' in navigator) { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map((r) => r.update())); }
  } catch (_) {}
  window.location.reload();
}

/* ---- Pneus par véhicule (suivi de parc) ---- */
const mapPneu = (r) => ({ id: r.id, vehiculeId: r.vehicule_id, clientId: r.client_id, essieu: r.essieu, pos: r.pos, marque: r.marque, dimension: r.dimension, profondeur: r.profondeur, etat: r.etat, nature: r.nature });
const mapDeleg = (r) => ({ id: r.id, prestataireId: r.prestataire_id, clientId: r.client_id, clientNom: r.client_nom });

/* Disposition d'essieux par défaut selon le type (modifiable ensuite) */
const ESSIEUX_DEFAUT = {
  'Tracteur': ['simple', 'jumele'],
  'Porteur': ['simple', 'jumele'],
  'Remorque': ['simple', 'simple'],
  'Semi-remorque': ['simple', 'simple', 'simple'],
};
const essieuxDe = (v) => (v.essieux && v.essieux.length ? v.essieux : (ESSIEUX_DEFAUT[v.vtype] || ['simple', 'jumele']));
/* Emplacements (codes + libellés courts) pour un type d'essieu */
const POS_SIMPLE = [{ code: 'G', lib: 'Gauche' }, { code: 'D', lib: 'Droite' }];
const POS_JUMELE = [{ code: 'GE', lib: 'G. ext.' }, { code: 'GI', lib: 'G. int.' }, { code: 'DI', lib: 'D. int.' }, { code: 'DE', lib: 'D. ext.' }];
const posDe = (type) => (type === 'jumele' ? POS_JUMELE : POS_SIMPLE);
const POS_LIB = { G: 'Gauche', D: 'Droite', GE: 'G. ext.', GI: 'G. int.', DI: 'D. int.', DE: 'D. ext.' };
/* Un emplacement est codé "essieu-pos", ex. "1-G" ou "2-DE" */
const emplLabel = (code) => { const [e, p] = String(code).split('-'); return `E${e} · ${POS_LIB[p] || p}`; };
const emplList = (vehicule) => essieuxDe(vehicule).flatMap((t, i) => posDe(t).map((pos) => ({ code: `${i + 1}-${pos.code}`, lib: `E${i + 1} · ${pos.lib}` })));
const fmtKm = (n) => (n == null || n === '' ? null : Number(n).toLocaleString('fr-FR') + ' km');

const ETAT_PNEU = {
  neuf:       { label: 'Neuf',          bg: c.greenSoft, fg: c.green,    dot: c.green },
  bon:        { label: 'Bon',           bg: c.blueSoft,  fg: c.blue,     dot: c.blue },
  surveiller: { label: 'À surveiller',  bg: c.amberSoft, fg: c.amberDark, dot: c.amber },
  changer:    { label: 'À changer',     bg: c.redSoft,   fg: c.red,      dot: c.red },
};
const ETAT_LIST = [['neuf', 'Neuf'], ['bon', 'Bon'], ['surveiller', 'À surveiller'], ['changer', 'À changer']];
const NATURE_LIST = [['neuf', 'Neuf'], ['recreuse', 'Recreusé'], ['rechape', 'Réchappé'], ['rechape_recreuse', 'Réchappé + recreusé']];
const NATURE_LABEL = Object.fromEntries(NATURE_LIST);
const MARQUES_PL = ['Michelin', 'Continental', 'Bridgestone', 'Goodyear', 'Hankook', 'Pirelli', 'Dunlop', 'Firestone', 'Barum', 'Kormoran', 'Recamic', 'Bandvulc', 'Insa Turbo', 'Autre'];
/* Dimensions poids lourd courantes (suggestions — toute autre valeur reste saisissable) */
const DIMENSIONS_PL = [
  '315/80 R22.5', '315/70 R22.5', '315/60 R22.5', '295/80 R22.5', '295/60 R22.5', '275/70 R22.5',
  '385/65 R22.5', '385/55 R22.5', '445/65 R22.5', '425/65 R22.5', '13 R22.5', '12 R22.5', '11 R22.5',
  '245/70 R19.5', '265/70 R19.5', '285/70 R19.5', '435/50 R19.5', '385/55 R19.5',
  '205/75 R17.5', '215/75 R17.5', '225/75 R17.5', '235/75 R17.5', '245/70 R17.5',
];

/* ---- Interventions (historique par véhicule) ---- */
const INTERV_TYPES = [['recreusage', 'Recreusage'], ['permutation', 'Permutation'], ['changement', 'Changement'], ['reparation', 'Réparation'], ['autre', 'Autre']];
const INTERV_LABEL = Object.fromEntries(INTERV_TYPES);
const INTERV_META = {
  recreusage:  { bg: c.blueSoft,  fg: c.blue },
  permutation: { bg: c.amberSoft, fg: c.amberDark },
  changement:  { bg: c.greenSoft, fg: c.green },
  reparation:  { bg: c.redSoft,   fg: c.red },
  autre:       { bg: c.line,      fg: c.muted },
};
const mapInterv = (r) => ({ id: r.id, vehiculeId: r.vehicule_id, clientId: r.client_id, date: r.date, types: Array.isArray(r.types) && r.types.length ? r.types : (r.type ? [r.type] : []), note: r.note, emplacements: Array.isArray(r.emplacements) ? r.emplacements : [], kilometrage: r.kilometrage, intervenant: r.intervenant, details: r.details || {}, createdAt: new Date(r.created_at).getTime() });
const intervTypesDe = (it) => (it.types && it.types.length ? it.types : (it.type ? [it.type] : []));
const fmtDateFr = (d) => { if (!d) return '—'; const x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }); };

/* ---- Planning : rendez-vous (prises en charge) et congés ---- */
const MOMENTS = [['journee', 'Journée'], ['matin', 'Matin'], ['apresmidi', 'Après-midi']];
const MOMENT_LABEL = Object.fromEntries(MOMENTS);
const RDV_STATUT = {
  demande:  { label: 'Demandé',  bg: c.amberSoft, fg: c.amberDark, dot: c.amber },
  confirme: { label: 'Confirmé', bg: c.greenSoft, fg: c.green,     dot: c.green },
  refuse:   { label: 'Refusé',   bg: c.redSoft,   fg: c.red,       dot: c.red },
};
const mapRdv = (r) => ({ id: r.id, clientId: r.client_id, date: r.date, moment: r.moment, statut: r.statut, note: r.note, origine: r.origine, createdAt: new Date(r.created_at).getTime() });
const mapConge = (r) => ({ id: r.id, debut: r.debut, fin: r.fin, motif: r.motif, type: r.type || 'conges', createdAt: new Date(r.created_at).getTime() });
const estConge = (str, conges) => (conges || []).some((cg) => str >= cg.debut && str <= cg.fin);
const todayISO = () => new Date().toISOString().slice(0, 10);
const INDISPO_TYPES = [['conges', 'Congés'], ['formation', 'Formation'], ['autre', 'Autre']];
const INDISPO_LABEL = { conges: 'Congés', formation: 'Formation', autre: 'Indisponible' };
const indispoText = (cg) => {
  const base = cg.type === 'conges' ? 'Guido est en congés' : cg.type === 'formation' ? 'Guido est en formation' : 'Guido est indisponible';
  return cg.motif && cg.motif !== INDISPO_LABEL[cg.type] ? `${base} — ${cg.motif}` : base;
};

/* Icônes silhouettes par type de véhicule (dessinées pour le poids lourd) */
function VehiculeIcon({ type, size = 22, color = '#fff' }) {
  const s = { width: size, height: size, display: 'block' };
  const w = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' };
  const roue = (cx) => <circle cx={cx} cy="18.5" r="2.3" fill={color} stroke="none" />;
  if (type === 'Tracteur') {
    // Cabine tractrice seule (camion court, sellette)
    return (
      <svg viewBox="0 0 32 24" style={s} xmlns="http://www.w3.org/2000/svg">
        <path d="M4 16 V8 a2 2 0 0 1 2-2 h9 l4 4 v6" {...w} />
        <path d="M19 10 h5 l3 3 v3 h-8" {...w} />
        <path d="M4 16 h23" {...w} />
        {roue(9)}{roue(23)}
      </svg>
    );
  }
  if (type === 'Porteur') {
    // Camion porteur (cabine + caisse sur le même châssis)
    return (
      <svg viewBox="0 0 32 24" style={s} xmlns="http://www.w3.org/2000/svg">
        <path d="M3 16 V7 a1 1 0 0 1 1-1 h15 v10" {...w} />
        <path d="M19 9 h6 l4 3 v4 h-10" {...w} />
        <path d="M3 16 h26" {...w} />
        {roue(8)}{roue(24)}
      </svg>
    );
  }
  if (type === 'Remorque') {
    // Remorque (caisse sur roues, timon à l'avant)
    return (
      <svg viewBox="0 0 32 24" style={s} xmlns="http://www.w3.org/2000/svg">
        <path d="M2 13 h3" {...w} />
        <rect x="5" y="5" width="23" height="11" rx="1" {...w} />
        {roue(12)}{roue(21)}
        <path d="M5 16 h23" {...w} />
      </svg>
    );
  }
  // Semi-remorque (tracteur + grande remorque attelée)
  return (
    <svg viewBox="0 0 34 24" style={s} xmlns="http://www.w3.org/2000/svg">
      <path d="M2 15 V9 a1 1 0 0 1 1-1 h5 l3 3 v4" {...w} />
      <rect x="13" y="4" width="19" height="12" rx="1" {...w} />
      <path d="M11 13 h2" {...w} />
      {roue(5)}{roue(18)}{roue(27)}
      <path d="M2 15 h8 M13 16 h17" {...w} />
    </svg>
  );
}

/* Formulaire d'une intervention (détaillé) */
function IntervForm({ vehicule, onClose, onSave }) {
  const today = new Date().toISOString().slice(0, 10);
  const emplacementsDispo = emplList(vehicule);
  const [date, setDate] = useState(today);
  const [types, setTypes] = useState([]);
  const [empl, setEmpl] = useState([]);
  const [km, setKm] = useState('');
  const [intervenant, setIntervenant] = useState('');
  const [note, setNote] = useState('');
  // champs selon le type
  const [marque, setMarque] = useState('');
  const [dimension, setDimension] = useState('');
  const [profPose, setProfPose] = useState('');
  const [profAvant, setProfAvant] = useState('');
  const [profApres, setProfApres] = useState('');
  const [busy, setBusy] = useState(false);

  const toggleEmpl = (code) => setEmpl((xs) => xs.includes(code) ? xs.filter((x) => x !== code) : [...xs, code]);
  const toggleType = (v) => setTypes((xs) => xs.includes(v) ? xs.filter((x) => x !== v) : [...xs, v]);

  const buildDetails = () => {
    const d = {};
    if (types.includes('changement')) { if (marque.trim()) d.marque = marque.trim(); if (dimension) d.dimension = dimension; if (profPose !== '') d.profondeur = Number(profPose); }
    if (types.includes('recreusage')) { if (profAvant !== '') d.profAvant = Number(profAvant); if (profApres !== '') d.profApres = Number(profApres); }
    return d;
  };

  const save = async () => {
    if (types.length === 0) return;
    setBusy(true);
    await onSave({ date, types, type: types[0], emplacements: empl, kilometrage: km === '' ? null : Number(km), intervenant: intervenant.trim() || null, note: note.trim(), details: buildDetails() });
    setBusy(false);
    onClose();
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 80 }}>
      <div onClick={(e) => e.stopPropagation()} className="pop" style={{ width: '100%', maxWidth: 452, background: c.surface, borderRadius: '18px 18px 0 0', padding: '18px 18px 24px', maxHeight: '92dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: c.ink }}>Nouvelle intervention</div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: c.paper, borderRadius: 9, padding: 7, display: 'flex' }}><X size={17} color={c.muted} /></button>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
          <div style={{ flex: 1 }}><label style={labelStyle}>Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={fieldStyle} /></div>
          <div style={{ width: 130 }}><label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 5 }}><Gauge size={13} color={c.muted} /> Km</label>
            <input type="number" inputMode="numeric" value={km} onChange={(e) => setKm(e.target.value)} placeholder="123456" style={fieldStyle} /></div>
        </div>

        <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}>Type(s) d'intervention <span style={{ fontWeight: 600, color: c.muted }}>· plusieurs possibles</span></label>
        <div style={{ ...chipRow, marginBottom: 14 }}>
          {INTERV_TYPES.map(([v, lab]) => { const on = types.includes(v); const m = INTERV_META[v]; return <button key={v} onClick={() => toggleType(v)} style={{ border: `1.5px solid ${on ? m.fg : c.line}`, background: on ? m.bg : c.surface, color: on ? m.fg : c.muted, borderRadius: 999, padding: '7px 13px', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>{on && <Check size={14} />}{lab}</button>; })}
        </div>

        <label style={labelStyle}>Emplacement(s) concerné(s)</label>
        {emplacementsDispo.length === 0 ? (
          <div style={{ fontSize: 12.5, color: c.muted, marginBottom: 14 }}>Aucun essieu défini sur ce véhicule.</div>
        ) : (
          <div style={{ ...chipRow, marginBottom: 14 }}>
            {emplacementsDispo.map((e) => { const on = empl.includes(e.code); return <button key={e.code} onClick={() => toggleEmpl(e.code)} style={{ border: `1.5px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.muted, borderRadius: 999, padding: '6px 11px', fontSize: 12.5, fontWeight: 700 }}>{e.lib}</button>; })}
          </div>
        )}

        {types.includes('changement') && (
          <div style={{ background: c.paper, borderRadius: 12, padding: 13, marginBottom: 14 }}>
            <div style={{ ...subLabel, marginBottom: 10 }}>Pneu posé</div>
            <label style={labelStyle}>Marque</label>
            <input list="marques-pl" value={marque} onChange={(e) => setMarque(e.target.value)} placeholder="Ex. Michelin" style={{ ...fieldStyle, marginBottom: 11 }} />
            <datalist id="marques-pl">{MARQUES_PL.map((m) => <option key={m} value={m} />)}</datalist>
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}><label style={labelStyle}>Dimension</label>
                <input list="dim-pl" value={dimension} onChange={(e) => setDimension(e.target.value.toUpperCase())} placeholder="Ex. 315/70 R22.5" style={{ ...fieldStyle, textTransform: 'uppercase' }} />
                <datalist id="dim-pl">{DIMENSIONS_PL.map((d) => <option key={d} value={d} />)}</datalist></div>
              <div style={{ width: 120 }}><label style={labelStyle}>Profondeur</label>
                <div style={{ position: 'relative' }}><input type="number" step="0.5" value={profPose} onChange={(e) => setProfPose(e.target.value)} placeholder="14" style={{ ...fieldStyle, paddingRight: 34 }} /><span style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', fontSize: 13, color: c.muted, fontWeight: 600 }}>mm</span></div></div>
            </div>
          </div>
        )}

        {types.includes('recreusage') && (
          <div style={{ background: c.paper, borderRadius: 12, padding: 13, marginBottom: 14, display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}><label style={labelStyle}>Profondeur avant</label>
              <div style={{ position: 'relative' }}><input type="number" step="0.5" value={profAvant} onChange={(e) => setProfAvant(e.target.value)} placeholder="3" style={{ ...fieldStyle, paddingRight: 34 }} /><span style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', fontSize: 13, color: c.muted, fontWeight: 600 }}>mm</span></div></div>
            <div style={{ flex: 1 }}><label style={labelStyle}>Profondeur après</label>
              <div style={{ position: 'relative' }}><input type="number" step="0.5" value={profApres} onChange={(e) => setProfApres(e.target.value)} placeholder="6" style={{ ...fieldStyle, paddingRight: 34 }} /><span style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', fontSize: 13, color: c.muted, fontWeight: 600 }}>mm</span></div></div>
          </div>
        )}

        <label style={labelStyle}>Intervenant (facultatif)</label>
        <input list="intervenants-pl" value={intervenant} onChange={(e) => setIntervenant(e.target.value)} placeholder="Qui a réalisé l'intervention" style={{ ...fieldStyle, marginBottom: 13 }} />
        <datalist id="intervenants-pl"><option value="Guido" /><option value="Moi" /></datalist>

        <label style={labelStyle}>Note (facultatif)</label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Observations…" style={{ ...fieldStyle, marginBottom: 18, resize: 'vertical', lineHeight: 1.4 }} />

        {types.length === 0 && <div style={{ fontSize: 12.5, color: c.muted, textAlign: 'center', marginBottom: 10 }}>Choisissez au moins un type.</div>}
        <button onClick={save} disabled={busy || types.length === 0} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: (busy || types.length === 0) ? c.line : c.amber, color: (busy || types.length === 0) ? c.muted : '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}><Check size={17} /> {busy ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </div>
  );
}

/* Résumé des champs "détails" d'une intervention (plusieurs lignes possibles) */
function intervDetailsLines(it) {
  const d = it.details || {};
  const lines = [];
  const pose = [d.marque, d.dimension, d.profondeur != null ? d.profondeur + ' mm' : null].filter(Boolean);
  if (pose.length) lines.push('Posé : ' + pose.join(' · '));
  if (d.profAvant != null || d.profApres != null) lines.push(`Profondeur : ${d.profAvant != null ? d.profAvant : '?'} → ${d.profApres != null ? d.profApres : '?'} mm`);
  return lines;
}

/* Sélecteur segmenté (onglets internes) */
function Seg({ value, onChange, options }) {
  return (
    <div style={{ display: 'flex', background: c.paper, border: `1px solid ${c.line}`, borderRadius: 11, padding: 3, marginBottom: 18 }}>
      {options.map(([v, lab]) => { const on = value === v; return <button key={v} onClick={() => onChange(v)} style={{ flex: 1, border: 'none', background: on ? c.surface : 'transparent', color: on ? c.ink : c.muted, borderRadius: 9, padding: '9px 8px', fontSize: 13.5, fontWeight: 700, boxShadow: on ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>{lab}</button>; })}
    </div>
  );
}

/* Carte d'affichage d'une intervention (lecture) */
function IntervCard({ it, canDelete = false, onDelete }) {
  const tys = intervTypesDe(it);
  const lines = intervDetailsLines(it);
  return (
    <div style={{ display: 'flex', gap: 11, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, padding: '11px 13px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {tys.map((t) => { const m = INTERV_META[t] || INTERV_META.autre; return <span key={t} style={{ background: m.bg, color: m.fg, borderRadius: 999, padding: '3px 10px', fontSize: 12, fontWeight: 700 }}>{INTERV_LABEL[t] || 'Autre'}</span>; })}
          <span style={{ fontSize: 12.5, color: c.muted, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}><Clock size={12} /> {fmtDateFr(it.date)}</span>
          {fmtKm(it.kilometrage) && <span style={{ fontSize: 12, color: c.muted, fontWeight: 600 }}>· {fmtKm(it.kilometrage)}</span>}
        </div>
        {it.emplacements && it.emplacements.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 7 }}>
            {it.emplacements.map((code) => <span key={code} style={{ background: c.paper, border: `1px solid ${c.line}`, color: c.ink, borderRadius: 7, padding: '2px 7px', fontSize: 11, fontWeight: 700 }}>{emplLabel(code)}</span>)}
          </div>
        )}
        {lines.map((l, i) => <div key={i} style={{ fontSize: 12.5, color: c.ink, marginTop: 6, fontWeight: 600 }}>{l}</div>)}
        {it.note && <div style={{ fontSize: 13, color: c.ink, marginTop: 5, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{it.note}</div>}
        {it.intervenant && <div style={{ fontSize: 11.5, color: c.muted, marginTop: 6 }}>par {it.intervenant}</div>}
      </div>
      {canDelete && <button onClick={onDelete} aria-label="Supprimer" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '7px 9px', display: 'flex', alignItems: 'center', alignSelf: 'flex-start', flexShrink: 0 }}><Trash2 size={14} /></button>}
    </div>
  );
}

/* Génère et imprime (→ PDF) un rapport d'une journée sous forme de tableau */
function printRapport({ clientNom, jour, items, vById }) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const rows = [...items].sort((a, b) => ((vById[a.vehiculeId]?.immat) || '').localeCompare((vById[b.vehiculeId]?.immat) || '') || b.createdAt - a.createdAt);
  const trs = rows.map((it) => {
    const v = vById[it.vehiculeId] || {};
    const tys = intervTypesDe(it).map((t) => INTERV_LABEL[t] || 'Autre').join(', ');
    const empl = (it.emplacements || []).map(emplLabel).join(', ');
    const det = intervDetailsLines(it).join(' ; ');
    const km = fmtKm(it.kilometrage) || '';
    return `<tr><td class="veh"><b>${esc(v.immat || '—')}</b><br><span class="mut">${esc(v.vtype || '')}</span></td><td>${esc(tys)}</td><td>${esc(empl)}</td><td>${esc(det)}</td><td class="nw">${esc(km)}</td><td>${esc(it.intervenant || '')}</td><td>${esc(it.note || '')}</td></tr>`;
  }).join('');
  const nbVeh = new Set(rows.map((it) => it.vehiculeId)).size;
  const genere = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Rapport ${esc(fmtDateFr(jour))}</title><style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: -apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#0C1A2E; margin:0; }
    .head { display:flex; justify-content:space-between; align-items:flex-end; border-bottom:3px solid #10233C; padding-bottom:10px; margin-bottom:14px; }
    .brand { font-size:22px; font-weight:800; letter-spacing:-0.02em; }
    .brand span { color:#E39A00; }
    .sub { font-size:11px; color:#6C7178; text-transform:uppercase; letter-spacing:.08em; margin-top:2px; }
    .meta { font-size:12px; text-align:right; line-height:1.55; }
    .meta b { font-size:14px; }
    table { width:100%; border-collapse:collapse; font-size:11px; }
    th { background:#10233C; color:#fff; text-align:left; padding:7px 8px; font-size:10px; text-transform:uppercase; letter-spacing:.04em; }
    td { padding:7px 8px; border-bottom:1px solid #E6E4DF; vertical-align:top; }
    tr:nth-child(even) td { background:#F7F7F5; }
    .veh, .nw { white-space:nowrap; }
    .mut { color:#6C7178; font-size:10px; }
    .foot { margin-top:16px; font-size:10px; color:#6C7178; text-align:center; }
  </style></head><body>
    <div class="head"><div><div class="brand">GUIDO<span>.</span></div><div class="sub">Rapport d'intervention</div></div>
    <div class="meta"><b>${esc(fmtDateFr(jour))}</b><br>Client : ${esc(clientNom || '—')}<br>${nbVeh} véhicule${nbVeh > 1 ? 's' : ''} · ${rows.length} intervention${rows.length > 1 ? 's' : ''}</div></div>
    <table><thead><tr><th>Véhicule</th><th>Type(s)</th><th>Emplacements</th><th>Détails</th><th>Km</th><th>Intervenant</th><th>Note</th></tr></thead><tbody>${trs}</tbody></table>
    <div class="foot">Document généré le ${esc(genere)} via Guido — guidodepannage.vercel.app</div>
    <script>window.onload=function(){setTimeout(function(){window.print();},300);};<\/script>
  </body></html>`;
  const w = window.open('', '_blank');
  if (!w) { alert('Autorisez les fenêtres pop-up pour exporter le rapport en PDF.'); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

/* Chargement à la demande de jsPDF + autoTable (depuis un CDN) */
let _jspdfPromise = null;
function loadScriptOnce(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('cdn')); document.head.appendChild(s); });
}
function loadJsPDF() {
  if (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API && window.jspdf.jsPDF.API.autoTable) return Promise.resolve();
  if (!_jspdfPromise) _jspdfPromise = loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js').then(() => loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'));
  return _jspdfPromise;
}

/* Télécharge directement un vrai fichier PDF (tableau) */
async function downloadRapportPDF({ clientNom, jour, items, vById }) {
  await loadJsPDF();
  const { jsPDF } = window.jspdf;
  const pdfTxt = (s) => String(s == null ? '' : s).replace(/[   ]/g, ' ').replace(/→/g, '->').replace(/—/g, '-').replace(/’/g, "'").replace(/œ/g, 'oe');
  const rows = [...items].sort((a, b) => ((vById[a.vehiculeId]?.immat) || '').localeCompare((vById[b.vehiculeId]?.immat) || '') || b.createdAt - a.createdAt);
  const nbVeh = new Set(rows.map((it) => it.vehiculeId)).size;
  const genere = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const body = rows.map((it) => {
    const v = vById[it.vehiculeId] || {};
    return [
      pdfTxt(`${v.immat || '—'}\n${v.vtype || ''}`),
      pdfTxt(intervTypesDe(it).map((t) => INTERV_LABEL[t] || 'Autre').join(', ')),
      pdfTxt((it.emplacements || []).map(emplLabel).join(', ')),
      pdfTxt(intervDetailsLines(it).join(' ; ')),
      pdfTxt(fmtKm(it.kilometrage) || ''),
      pdfTxt(it.intervenant || ''),
      pdfTxt(it.note || ''),
    ];
  });
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor(16, 35, 60);
  doc.text('GUIDO', 14, 18);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(108, 113, 120);
  doc.text("RAPPORT D'INTERVENTION", 14, 23.5);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(12, 26, 46);
  doc.text(pdfTxt(fmtDateFr(jour)), 196, 15.5, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(108, 113, 120);
  doc.text(pdfTxt('Client : ' + (clientNom || '—')), 196, 20.5, { align: 'right' });
  doc.text(`${nbVeh} vehicule(s) - ${rows.length} intervention(s)`, 196, 25, { align: 'right' });
  doc.setDrawColor(16, 35, 60); doc.setLineWidth(0.6); doc.line(14, 29, 196, 29);
  doc.autoTable({
    startY: 33,
    head: [['Vehicule', 'Type(s)', 'Emplacements', 'Details', 'Km', 'Intervenant', 'Note']],
    body,
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2, textColor: [12, 26, 46], lineColor: [230, 228, 223], lineWidth: 0.1, valign: 'top' },
    headStyles: { fillColor: [16, 35, 60], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [247, 247, 245] },
    columnStyles: { 0: { cellWidth: 25 }, 1: { cellWidth: 24 }, 4: { cellWidth: 18 }, 5: { cellWidth: 20 } },
    margin: { left: 14, right: 14 },
  });
  const y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 40) + 8;
  doc.setFontSize(8); doc.setTextColor(108, 113, 120);
  doc.text(pdfTxt('Document genere le ' + genere + ' via Guido - guidodepannage.vercel.app'), 105, y, { align: 'center' });
  doc.save(`rapport-${jour}.pdf`);
}

/* PDF d'un devis */
async function downloadDevisPDF({ devis, clientNom }) {
  await loadJsPDF();
  const { jsPDF } = window.jspdf;
  const pdfTxt = (s) => String(s == null ? '' : s).replace(/[   ]/g, ' ').replace(/→/g, '->').replace(/—/g, '-').replace(/’/g, "'").replace(/œ/g, 'oe').replace(/€/g, 'EUR');
  const eur = (n) => (Number(n) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' EUR';
  const fmt = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const body = (devis.lignes || []).map((l) => [
    pdfTxt(l.designation || ''),
    pdfTxt(String(l.qte ?? '')),
    pdfTxt(eur(l.pu)),
    pdfTxt(eur((Number(l.qte) || 0) * (Number(l.pu) || 0))),
  ]);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor(16, 35, 60);
  doc.text('GUIDO', 14, 18);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(108, 113, 120);
  doc.text('DEVIS', 14, 23.5);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(12, 26, 46);
  doc.text(pdfTxt('Devis ' + (devis.numero || '')), 196, 15.5, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(108, 113, 120);
  doc.text(pdfTxt('Date : ' + fmt(devis.date)), 196, 20.5, { align: 'right' });
  if (devis.validite) doc.text(pdfTxt('Validite : ' + fmt(devis.validite)), 196, 25, { align: 'right' });
  doc.text(pdfTxt('Client : ' + (clientNom || '-')), 14, 31);
  doc.setDrawColor(16, 35, 60); doc.setLineWidth(0.6); doc.line(14, 34, 196, 34);
  doc.autoTable({
    startY: 38,
    head: [['Designation', 'Qte', 'PU HT', 'Montant HT']],
    body,
    styles: { font: 'helvetica', fontSize: 9.5, cellPadding: 2.5, textColor: [12, 26, 46], lineColor: [230, 228, 223], lineWidth: 0.1, valign: 'top' },
    headStyles: { fillColor: [16, 35, 60], textColor: [255, 255, 255], fontSize: 9, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [247, 247, 245] },
    columnStyles: { 0: { cellWidth: 'auto' }, 1: { cellWidth: 20, halign: 'right' }, 2: { cellWidth: 32, halign: 'right' }, 3: { cellWidth: 34, halign: 'right' } },
    margin: { left: 14, right: 14 },
  });
  let y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 40) + 8;
  const lab = (t, v, bold) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(bold ? 11 : 9.5);
    doc.setTextColor(bold ? 12 : 108, bold ? 26 : 113, bold ? 46 : 120);
    doc.text(pdfTxt(t), 150, y, { align: 'right' }); doc.text(pdfTxt(v), 196, y, { align: 'right' }); y += bold ? 7 : 5.5;
  };
  lab('Total HT', eur(devis.totalHT));
  lab(`TVA (${devis.tva || 0} %)`, eur(devis.totalTVA));
  lab('Total TTC', eur(devis.totalTTC), true);
  if (devis.note) {
    y += 4; doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(108, 113, 120);
    doc.text(pdfTxt('Note :'), 14, y); y += 5;
    doc.setTextColor(12, 26, 46);
    doc.splitTextToSize(pdfTxt(devis.note), 182).forEach((ln) => { doc.text(ln, 14, y); y += 5; });
  }
  const genere = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  doc.setFontSize(8); doc.setTextColor(108, 113, 120);
  doc.text(pdfTxt('Document genere le ' + genere + ' via Guido - guidodepannage.vercel.app'), 105, 288, { align: 'center' });
  doc.save(`devis-${devis.numero || 'guido'}.pdf`);
}

/* Anomalies d'un véhicule : essieux avec marques différentes ou écart de gomme ≥ 5 mm */
function anomaliesVehicule(vehicule, pneusV) {
  const res = [];
  essieuxDe(vehicule).forEach((type, i) => {
    const num = i + 1;
    const tyres = posDe(type).map((p) => pneusV.find((x) => x.essieu === num && x.pos === p.code)).filter(Boolean);
    const marques = [...new Set(tyres.map((t) => (t.marque || '').trim().toLowerCase()).filter(Boolean))];
    const profs = tyres.map((t) => t.profondeur).filter((v) => v != null);
    const marqueDiff = marques.length > 1;
    const gommeDiff = profs.length >= 2 && (Math.max(...profs) - Math.min(...profs)) >= 5;
    if (marqueDiff || gommeDiff) res.push({ num, marqueDiff, gommeDiff });
  });
  return res;
}

/* Optimisation : meilleure répartition d'un groupe d'essieux de même dimension
   (une seule marque par essieu, écart de gomme minimal). Renvoie null si incompatible. */
function _optimDimGroup(axles, tyres) {
  const norm = (m) => (m || '').trim().toLowerCase();
  const brands = [...new Set(tyres.map((t) => norm(t.marque)))];
  const byBrand = {};
  brands.forEach((b) => { byBrand[b] = tyres.filter((t) => norm(t.marque) === b).slice().sort((x, y) => (x.profondeur ?? 1e9) - (y.profondeur ?? 1e9)); });
  let best = null;
  const n = axles.length;
  const assign = new Array(n);
  const rec = (i) => {
    if (i === n) {
      const need = {}; axles.forEach((ax, k) => { need[assign[k]] = (need[assign[k]] || 0) + ax.positions.length; });
      for (const b of brands) if ((need[b] || 0) !== byBrand[b].length) return;
      const pool = {}; brands.forEach((b) => { pool[b] = byBrand[b].slice(); });
      const placement = []; let viol = 0, spread = 0;
      axles.forEach((ax, k) => {
        const grp = pool[assign[k]].splice(0, ax.positions.length);
        const profs = grp.map((t) => t.profondeur).filter((v) => v != null);
        const sp = profs.length >= 2 ? Math.max(...profs) - Math.min(...profs) : 0;
        if (sp > 5) viol++; spread += sp;
        ax.positions.forEach((pos, j) => placement.push({ essieu: ax.num, pos, tyre: grp[j] }));
      });
      const score = viol * 1000 + spread;
      if (!best || score < best.score) best = { score, placement, viol };
      return;
    }
    for (const b of brands) { assign[i] = b; rec(i + 1); }
  };
  rec(0);
  return best;
}

/* Analyse un véhicule et propose des permutations (même dimension uniquement) */
function optimiserVehicule(vehicule, pneusV) {
  const essieux = essieuxDe(vehicule);
  const axles = essieux.map((type, i) => {
    const num = i + 1; const positions = posDe(type).map((p) => p.code);
    const tyres = positions.map((code) => pneusV.find((p) => p.essieu === num && p.pos === code)).filter(Boolean);
    const dims = [...new Set(tyres.map((t) => (t.dimension || '').trim()).filter(Boolean))];
    return { num, type, positions, tyres, full: tyres.length === positions.length, dim: dims.length === 1 ? dims[0] : (dims.length === 0 ? '' : null) };
  });
  const problems = [];
  const optimizable = axles.filter((a) => {
    if (!a.full) return false;
    if (a.dim === null) { problems.push(`Essieu ${a.num} : dimensions mélangées (non optimisé)`); return false; }
    if (!a.dim) return false;
    return true;
  });
  const groups = {};
  optimizable.forEach((a) => { (groups[a.dim] = groups[a.dim] || []).push(a); });
  const targetByPos = new Map();
  Object.entries(groups).forEach(([dim, axs]) => {
    const tyres = axs.flatMap((a) => a.tyres);
    const best = _optimDimGroup(axs.map((a) => ({ num: a.num, positions: a.positions })), tyres);
    if (!best) {
      problems.push(`Dimension ${dim} : impossible de garder une seule marque par essieu avec ces pneus`);
      axs.forEach((a) => a.positions.forEach((pos) => { const cur = a.tyres.find((t) => t.pos === pos); if (cur) targetByPos.set(`${a.num}-${pos}`, cur); }));
      return;
    }
    best.placement.forEach((pl) => targetByPos.set(`${pl.essieu}-${pl.pos}`, pl.tyre));
  });
  pneusV.forEach((p) => { const key = `${p.essieu}-${p.pos}`; if (!targetByPos.has(key)) targetByPos.set(key, p); });
  const tgtOf = new Map();
  targetByPos.forEach((tyre, key) => { if (tyre) { const [e, pos] = key.split('-'); tgtOf.set(tyre.id, { essieu: Number(e), pos }); } });
  const moves = [];
  pneusV.forEach((p) => { const to = tgtOf.get(p.id); if (to && (to.essieu !== p.essieu || to.pos !== p.pos)) moves.push({ tyre: p, from: { essieu: p.essieu, pos: p.pos }, to }); });
  const avantAno = anomaliesVehicule(vehicule, pneusV).length;
  const simulated = pneusV.map((p) => { const to = tgtOf.get(p.id) || { essieu: p.essieu, pos: p.pos }; return { ...p, essieu: to.essieu, pos: to.pos }; });
  const apresAno = anomaliesVehicule(vehicule, simulated).length;
  return { moves, targetByPos, avantAno, apresAno, problems };
}

/* Optimisation à l'échelle d'un parc : échanges de pneus entre véhicules (même dimension),
   par petits pas qui réduisent le plus les anomalies. Déplacements minimaux. */
function optimiserParc(vehicules, pneus) {
  const vById = {}; vehicules.forEach((v) => { vById[v.id] = v; });
  const slots = [];
  vehicules.forEach((v) => {
    essieuxDe(v).forEach((type, i) => {
      const num = i + 1;
      posDe(type).forEach((p) => {
        const t = pneus.find((x) => x.vehiculeId === v.id && x.essieu === num && x.pos === p.code);
        if (t && (t.dimension || '').trim()) slots.push({ vehiculeId: v.id, clientId: t.clientId, immat: v.immat, essieu: num, pos: p.code, dim: (t.dimension || '').trim(), origId: t.id, cur: { id: t.id, marque: t.marque, dimension: t.dimension, profondeur: t.profondeur, etat: t.etat, nature: t.nature } });
      });
    });
  });
  const originPos = {};
  slots.forEach((s) => { originPos[s.origId] = { immat: s.immat, essieu: s.essieu, pos: s.pos }; });
  const anoVeh = (vid) => {
    const v = vById[vid]; if (!v) return 0;
    const pv = slots.filter((s) => s.vehiculeId === vid).map((s) => ({ essieu: s.essieu, pos: s.pos, marque: s.cur.marque, profondeur: s.cur.profondeur }));
    return anomaliesVehicule(v, pv).length;
  };
  const vids = [...new Set(slots.map((s) => s.vehiculeId))];
  const totalAno = () => vids.reduce((n, vid) => n + anoVeh(vid), 0);
  const avant = totalAno();
  let guard = 0;
  while (guard++ < 300) {
    let bestDelta = 0, bestPair = null;
    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        const A = slots[i], B = slots[j];
        if (A.dim !== B.dim || A.cur.id === B.cur.id) continue;
        if ((A.cur.marque || '') === (B.cur.marque || '') && A.cur.profondeur === B.cur.profondeur) continue;
        const vs = A.vehiculeId === B.vehiculeId ? [A.vehiculeId] : [A.vehiculeId, B.vehiculeId];
        const before = vs.reduce((n, vid) => n + anoVeh(vid), 0);
        const tmp = A.cur; A.cur = B.cur; B.cur = tmp;
        const after = vs.reduce((n, vid) => n + anoVeh(vid), 0);
        const t2 = A.cur; A.cur = B.cur; B.cur = t2;
        const delta = after - before;
        if (delta < bestDelta) { bestDelta = delta; bestPair = [i, j]; }
      }
    }
    if (!bestPair) break;
    const A = slots[bestPair[0]], B = slots[bestPair[1]];
    const tmp = A.cur; A.cur = B.cur; B.cur = tmp;
  }
  const apres = totalAno();
  const moves = [];
  slots.forEach((s) => { const o = originPos[s.cur.id]; if (o && (o.immat !== s.immat || o.essieu !== s.essieu || o.pos !== s.pos)) moves.push({ tyre: s.cur, from: o, to: { immat: s.immat, essieu: s.essieu, pos: s.pos } }); });
  const finalSlots = slots.filter((s) => s.cur.id !== s.origId);
  return { moves, finalSlots, avant, apres };
}

/* Modale d'optimisation des positions de pneus */
function OptimModal({ vehicule, pneus, onClose, onApply }) {
  const [busy, setBusy] = useState(false);
  const res = optimiserVehicule(vehicule, pneus);
  const empl = (x) => `E${x.essieu} · ${POS_LIB[x.pos] || x.pos}`;
  const apply = async () => { setBusy(true); await onApply(res.targetByPos); setBusy(false); onClose(); };
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 80 }}>
      <div onClick={(e) => e.stopPropagation()} className="pop" style={{ width: '100%', maxWidth: 452, background: c.surface, borderRadius: '18px 18px 0 0', padding: '18px 18px 24px', maxHeight: '92dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: c.ink }}>Optimiser les positions</div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: c.paper, borderRadius: 9, padding: 7, display: 'flex' }}><X size={17} color={c.muted} /></button>
        </div>

        {res.moves.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '10px 4px 18px' }}>
            {res.avantAno === 0
              ? <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, color: c.green }}><CheckCircle2 size={34} /><div style={{ fontSize: 14.5, fontWeight: 700, color: c.ink }}>Rien à optimiser</div><div style={{ fontSize: 13, color: c.muted, lineHeight: 1.5 }}>Chaque essieu est déjà conforme : une seule marque et un écart de gomme ≤ 5 mm.</div></div>
              : <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}><AlertTriangle size={32} color={c.amberDark} /><div style={{ fontSize: 14, color: c.ink, fontWeight: 700 }}>Aucune permutation n'améliore la situation</div><div style={{ fontSize: 13, color: c.muted, lineHeight: 1.5 }}>Les pneus actuels ne permettent pas de respecter la règle (même marque + écart ≤ 5 mm) rien qu'en les déplaçant.</div></div>}
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: c.paper, borderRadius: 12, padding: '11px', marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: c.red }}>{res.avantAno} à vérifier</span>
              <ArrowRight size={16} color={c.muted} />
              <span style={{ fontSize: 13, fontWeight: 800, color: res.apresAno === 0 ? c.green : c.amberDark }}>{res.apresAno} à vérifier</span>
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: c.muted, marginBottom: 9 }}>Permutations à effectuer ({res.moves.length})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
              {res.moves.map((mv) => (
                <div key={mv.tyre.id} style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 11, padding: '10px 12px' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: c.ink }}>{mv.tyre.marque || 'Sans marque'}{mv.tyre.dimension ? ` · ${mv.tyre.dimension}` : ''}{mv.tyre.profondeur != null ? ` · ${mv.tyre.profondeur} mm` : ''}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5, fontSize: 12.5, color: c.muted, fontWeight: 700 }}><span>{empl(mv.from)}</span><ArrowRight size={14} color={c.amber} /><span style={{ color: c.ink }}>{empl(mv.to)}</span></div>
                </div>
              ))}
            </div>
            {res.problems.length > 0 && (
              <div style={{ background: c.amberSoft, border: `1px solid ${c.hazard}`, borderRadius: 10, padding: '10px 12px', marginBottom: 14, fontSize: 12, color: c.ink, lineHeight: 1.5 }}>
                {res.problems.map((p, i) => <div key={i}>• {p}</div>)}
              </div>
            )}
            <button onClick={apply} disabled={busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: busy ? c.line : c.amber, color: busy ? c.muted : '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}><Shuffle size={16} /> {busy ? 'Application…' : 'Appliquer la permutation'}</button>
            <div style={{ fontSize: 11, color: c.muted, textAlign: 'center', marginTop: 9, lineHeight: 1.4 }}>À appuyer une fois les pneus physiquement permutés sur le véhicule.</div>
          </>
        )}
      </div>
    </div>
  );
}

/* Vue d'optimisation du parc : échanges de pneus entre véhicules */
function OptimParc({ clientNom = '', vehicules = [], pneus = [], onBack, onApply }) {
  const [busy, setBusy] = useState(false);
  const res = optimiserParc(vehicules, pneus);
  const empl = (x) => `${x.immat} · E${x.essieu} ${POS_LIB[x.pos] || x.pos}`;
  const pneuLib = (t) => `${t.marque || 'Sans marque'}${t.profondeur != null ? ` · ${t.profondeur} mm` : ''}`;
  const apply = async () => { setBusy(true); await onApply(res.finalSlots); setBusy(false); };
  /* Regroupe les déplacements individuels en permutations (cycles) : un échange de 2 pneus = 1 ligne */
  const key = (x) => `${x.immat}|${x.essieu}|${x.pos}`;
  const byTo = {}; res.moves.forEach((m) => { byTo[key(m.to)] = m; });
  const seen = new Set(); const groupes = [];
  res.moves.forEach((m) => {
    if (seen.has(m)) return;
    const cyc = []; let cur = m;
    while (cur && !seen.has(cur)) { seen.add(cur); cyc.push(cur); cur = byTo[key(cur.from)]; }
    groupes.push(cyc);
  });
  return (
    <div>
      <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: 'transparent', color: c.muted, fontSize: 13.5, fontWeight: 700, padding: '2px 0', marginBottom: 12 }}><ArrowLeft size={17} /> Retour au parc</button>
      <div style={{ background: c.asphalt, color: '#fff', borderRadius: 14, padding: '14px 16px', marginBottom: 12 }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase' }}>Optimisation du parc</div>
        <div style={{ fontSize: 18, fontWeight: 800, marginTop: 3 }}>{clientNom || '—'}</div>
        <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>Échanges de pneus entre véhicules · même dimension · une marque par essieu</div>
      </div>

      {res.moves.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px 10px' }}>
          {res.avant === 0
            ? <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, color: c.green }}><CheckCircle2 size={36} /><div style={{ fontSize: 15, fontWeight: 700, color: c.ink }}>Tout le parc est conforme</div><div style={{ fontSize: 13, color: c.muted }}>Chaque essieu respecte déjà la règle (même marque, écart ≤ 5 mm).</div></div>
            : <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}><AlertTriangle size={32} color={c.amberDark} /><div style={{ fontSize: 14.5, fontWeight: 700, color: c.ink }}>Aucun échange n'améliore le parc</div><div style={{ fontSize: 13, color: c.muted, lineHeight: 1.5 }}>Il reste {res.avant} essieu(x) à vérifier, mais déplacer des pneus entre véhicules ne permet pas de faire mieux avec les pneus actuels.</div></div>}
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: c.paper, borderRadius: 12, padding: '11px', marginBottom: 14 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: c.red }}>{res.avant} à vérifier</span>
            <ArrowRight size={16} color={c.muted} />
            <span style={{ fontSize: 13, fontWeight: 800, color: res.apres === 0 ? c.green : c.amberDark }}>{res.apres} à vérifier</span>
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: c.muted, marginBottom: 9 }}>Permutations à effectuer ({groupes.length})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {groupes.map((cyc, k) => {
              const dim = cyc[0].tyre.dimension;
              if (cyc.length === 2) {
                const a = cyc[0], b = cyc[1];
                return (
                  <div key={k} style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 11, padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, color: c.amberDark, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 7 }}><Shuffle size={13} /> Échange{dim ? ` · ${dim}` : ''}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700, flexWrap: 'wrap' }}>
                      <span style={{ color: c.ink }}>{empl(a.from)} <span style={{ color: c.muted, fontWeight: 600 }}>({pneuLib(a.tyre)})</span></span>
                      <span style={{ display: 'inline-flex', color: c.amber }}>⇄</span>
                      <span style={{ color: c.ink }}>{empl(b.from)} <span style={{ color: c.muted, fontWeight: 600 }}>({pneuLib(b.tyre)})</span></span>
                    </div>
                  </div>
                );
              }
              return (
                <div key={k} style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 11, padding: '10px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, color: c.amberDark, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 7 }}><Shuffle size={13} /> Rotation · {cyc.length} pneus{dim ? ` · ${dim}` : ''}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {cyc.map((mv, j) => (
                      <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: c.muted, fontWeight: 700, flexWrap: 'wrap' }}><span>{empl(mv.from)} <span style={{ fontWeight: 600 }}>({pneuLib(mv.tyre)})</span></span><ArrowRight size={13} color={c.amber} /><span style={{ color: c.ink }}>{empl(mv.to)}</span></div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <button onClick={apply} disabled={busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: busy ? c.line : c.amber, color: busy ? c.muted : '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}><Shuffle size={16} /> {busy ? 'Application…' : 'Appliquer les permutations'}</button>
          <div style={{ fontSize: 11, color: c.muted, textAlign: 'center', marginTop: 9, lineHeight: 1.4 }}>À appuyer une fois les pneus physiquement déplacés entre les véhicules.</div>
        </>
      )}
    </div>
  );
}

/* Télécharge le bilan « état des pneus » d'un parc en PDF */
async function downloadBilanPDF({ clientNom, vehicules, pneus }) {
  await loadJsPDF();
  const { jsPDF } = window.jspdf;
  const pdfTxt = (s) => String(s == null ? '' : s).replace(/[   ]/g, ' ').replace(/→/g, '->').replace(/—/g, '-').replace(/’/g, "'").replace(/œ/g, 'oe').replace(/≥/g, '>=');
  const vlist = [...vehicules].sort((a, b) => (a.immat || '').localeCompare(b.immat || ''));
  let totAno = 0, totCh = 0;
  const body = vlist.map((v) => {
    const pv = pneus.filter((p) => p.vehiculeId === v.id);
    const total = essieuxDe(v).reduce((n, t) => n + posDe(t).length, 0);
    const aCh = pv.filter((p) => p.etat === 'changer').length;
    const aSu = pv.filter((p) => p.etat === 'surveiller').length;
    const anos = anomaliesVehicule(v, pv);
    totAno += anos.length; totCh += aCh;
    const anoTxt = anos.length ? anos.map((a) => `E${a.num} ${[a.marqueDiff && 'marques diff.', a.gommeDiff && 'gomme >=5mm'].filter(Boolean).join(' + ')}`).join(' ; ') : 'RAS';
    return [pdfTxt(`${v.immat || '—'}\n${v.vtype || ''}`), `${pv.length}/${total}`, aSu ? String(aSu) : '-', aCh ? String(aCh) : '-', pdfTxt(anoTxt)];
  });
  const genere = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor(16, 35, 60); doc.text('GUIDO', 14, 18);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(108, 113, 120); doc.text("BILAN ETAT DES PNEUS", 14, 23.5);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(12, 26, 46); doc.text(pdfTxt(clientNom || '—'), 196, 15.5, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(108, 113, 120);
  doc.text(`${vlist.length} vehicule(s) - ${totAno} essieu(x) a verifier - ${totCh} pneu(s) a changer`, 196, 20.5, { align: 'right' });
  doc.text('Edite le ' + genere, 196, 25, { align: 'right' });
  doc.setDrawColor(16, 35, 60); doc.setLineWidth(0.6); doc.line(14, 29, 196, 29);
  doc.autoTable({
    startY: 33,
    head: [['Vehicule', 'Pneus', 'A surveiller', 'A changer', 'Anomalies essieu']],
    body,
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2, textColor: [12, 26, 46], lineColor: [230, 228, 223], lineWidth: 0.1, valign: 'top' },
    headStyles: { fillColor: [16, 35, 60], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [247, 247, 245] },
    columnStyles: { 0: { cellWidth: 30 }, 1: { cellWidth: 16, halign: 'center' }, 2: { cellWidth: 23, halign: 'center' }, 3: { cellWidth: 20, halign: 'center' } },
    margin: { left: 14, right: 14 },
  });
  const y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 40) + 8;
  doc.setFontSize(8); doc.setTextColor(108, 113, 120);
  doc.text(pdfTxt('Anomalie = marques differentes ou ecart de gomme >= 5 mm sur un meme essieu. Document genere via Guido.'), 105, y, { align: 'center' });
  doc.save(`bilan-pneus-${todayISO()}.pdf`);
}

/* Bilan « état des pneus » d'un parc (anomalies, à changer) — consultable + export PDF */
function BilanPneus({ clientNom = '', vehicules = [], pneus = [], onBack, onOpen }) {
  const [exporting, setExporting] = useState(false);
  const vlist = [...vehicules].sort((a, b) => (a.immat || '').localeCompare(b.immat || ''));
  const infoV = (v) => {
    const pv = pneus.filter((p) => p.vehiculeId === v.id);
    const total = essieuxDe(v).reduce((n, t) => n + posDe(t).length, 0);
    return { pv, total, aCh: pv.filter((p) => p.etat === 'changer').length, aSu: pv.filter((p) => p.etat === 'surveiller').length, anos: anomaliesVehicule(v, pv) };
  };
  const nbAno = vlist.reduce((n, v) => n + infoV(v).anos.length, 0);
  const nbCh = pneus.filter((p) => p.etat === 'changer').length;
  const exporter = async () => { setExporting(true); try { await downloadBilanPDF({ clientNom, vehicules: vlist, pneus }); } catch (e) {} setExporting(false); };

  return (
    <div>
      <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: 'transparent', color: c.muted, fontSize: 13.5, fontWeight: 700, padding: '2px 0', marginBottom: 12 }}><ArrowLeft size={17} /> Retour au parc</button>
      <div style={{ background: c.asphalt, color: '#fff', borderRadius: 14, padding: '14px 16px', marginBottom: 12 }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase' }}>Bilan état des pneus</div>
        <div style={{ fontSize: 18, fontWeight: 800, marginTop: 3 }}>{clientNom || '—'}</div>
        <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>{vlist.length} véhicule{vlist.length > 1 ? 's' : ''} · {nbAno} essieu{nbAno > 1 ? 'x' : ''} à vérifier · {nbCh} pneu{nbCh > 1 ? 's' : ''} à changer</div>
      </div>
      <button onClick={exporter} disabled={exporting || vlist.length === 0} style={{ width: '100%', padding: '12px', borderRadius: 12, border: `1.5px solid ${c.amber}`, background: (exporting || vlist.length === 0) ? c.line : c.amberSoft, color: (exporting || vlist.length === 0) ? c.muted : c.amberDark, fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 18 }}><Download size={17} /> {exporting ? 'Préparation du PDF…' : 'Télécharger le bilan en PDF'}</button>

      {vlist.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '30px 12px', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucun véhicule dans ce parc.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {vlist.map((v) => {
            const info = infoV(v);
            const ok = info.anos.length === 0 && info.aCh === 0 && info.aSu === 0;
            return (
              <button key={v.id} onClick={() => onOpen && onOpen(v.id)} style={{ display: 'flex', alignItems: 'center', gap: 13, background: c.surface, border: `1px solid ${info.anos.length || info.aCh ? c.amber : c.line}`, borderRadius: 14, padding: '12px 14px', textAlign: 'left', width: '100%' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: c.asphalt, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><VehiculeIcon type={v.vtype} size={23} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Plate value={v.immat} />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                    {info.anos.length > 0 && <span style={{ background: c.amberSoft, color: c.amberDark, borderRadius: 999, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>⚠ {info.anos.length} essieu{info.anos.length > 1 ? 'x' : ''} à vérifier</span>}
                    {info.aCh > 0 && <span style={{ background: c.redSoft, color: c.red, borderRadius: 999, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>{info.aCh} à changer</span>}
                    {info.aSu > 0 && <span style={{ background: c.amberSoft, color: c.amberDark, borderRadius: 999, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>{info.aSu} à surveiller</span>}
                    {ok && <span style={{ background: c.greenSoft, color: c.green, borderRadius: 999, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>Conforme</span>}
                  </div>
                </div>
                <ChevronRight size={18} color={c.muted} style={{ flexShrink: 0 }} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* Rapports par jour : les interventions d'un parc regroupées par journée */
function RapportsJour({ vehicules = [], interventions = [], clientNom = '' }) {
  const [jour, setJour] = useState(null);
  const [exporting, setExporting] = useState(false);
  const vById = {}; vehicules.forEach((v) => { vById[v.id] = v; });
  const parJour = {};
  interventions.forEach((it) => { if (!it.date) return; (parJour[it.date] = parJour[it.date] || []).push(it); });
  const jours = Object.keys(parJour).sort((a, b) => b.localeCompare(a));

  if (jour) {
    const items = parJour[jour] || [];
    const parVeh = {};
    items.forEach((it) => { (parVeh[it.vehiculeId] = parVeh[it.vehiculeId] || []).push(it); });
    const vehIds = Object.keys(parVeh).sort((a, b) => ((vById[a]?.immat) || '').localeCompare((vById[b]?.immat) || ''));
    return (
      <div>
        <button onClick={() => setJour(null)} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: 'transparent', color: c.muted, fontSize: 13.5, fontWeight: 700, padding: '2px 0', marginBottom: 12 }}><ArrowLeft size={17} /> Tous les rapports</button>
        <div style={{ background: c.asphalt, color: '#fff', borderRadius: 14, padding: '14px 16px', marginBottom: 12 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase' }}>Rapport d'intervention</div>
          <div style={{ fontSize: 18, fontWeight: 800, marginTop: 3 }}>{fmtDateFr(jour)}</div>
          <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>{vehIds.length} véhicule{vehIds.length > 1 ? 's' : ''} · {items.length} intervention{items.length > 1 ? 's' : ''}</div>
        </div>
        <button onClick={async () => { setExporting(true); try { await downloadRapportPDF({ clientNom, jour, items, vById }); } catch (e) { printRapport({ clientNom, jour, items, vById }); } setExporting(false); }} disabled={exporting} style={{ width: '100%', padding: '12px', borderRadius: 12, border: `1.5px solid ${c.amber}`, background: exporting ? c.line : c.amberSoft, color: exporting ? c.muted : c.amberDark, fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 18 }}><Download size={17} /> {exporting ? 'Préparation du PDF…' : 'Télécharger en PDF (tableau)'}</button>
        {vehIds.map((vid) => {
          const v = vById[vid] || { immat: '—', vtype: '' };
          const its = [...parVeh[vid]].sort((a, b) => b.createdAt - a.createdAt);
          return (
            <div key={vid} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: c.asphalt, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><VehiculeIcon type={v.vtype} size={21} /></div>
                <div><Plate value={v.immat} /><div style={{ fontSize: 12, color: c.muted, marginTop: 3 }}>{v.vtype}</div></div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {its.map((it) => <IntervCard key={it.id} it={it} />)}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (jours.length === 0) {
    return <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '40px 16px', background: c.surface, borderRadius: 16, border: `1px dashed ${c.line}`, lineHeight: 1.6 }}>Aucune intervention enregistrée pour le moment.</div>;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      {jours.map((d) => {
        const items = parJour[d];
        const nbVeh = new Set(items.map((it) => it.vehiculeId)).size;
        return (
          <button key={d} onClick={() => setJour(d)} style={{ display: 'flex', alignItems: 'center', gap: 13, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 14, padding: '13px 15px', textAlign: 'left', width: '100%' }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: c.amberSoft, color: c.amberDark, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><ClipboardList size={20} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: c.ink }}>{fmtDateFr(d)}</div>
              <div style={{ fontSize: 12.5, color: c.muted, marginTop: 3 }}>{nbVeh} véhicule{nbVeh > 1 ? 's' : ''} · {items.length} intervention{items.length > 1 ? 's' : ''}</div>
            </div>
            <ChevronRight size={18} color={c.muted} style={{ flexShrink: 0 }} />
          </button>
        );
      })}
    </div>
  );
}

/* Mini-historique d'un pneu (interventions touchant cet emplacement) */
function PneuHisto({ items }) {
  if (!items || items.length === 0) return null;
  return (
    <div style={{ marginTop: 16, paddingTop: 14, borderTop: `1px solid ${c.line}` }}>
      <div style={{ fontSize: 12.5, fontWeight: 800, color: c.muted, marginBottom: 9 }}>Historique de ce pneu</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((it) => { const tys = intervTypesDe(it); const lines = intervDetailsLines(it); return (
          <div key={it.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {tys.map((t) => { const m = INTERV_META[t] || INTERV_META.autre; return <span key={t} style={{ background: m.bg, color: m.fg, borderRadius: 999, padding: '2px 9px', fontSize: 11.5, fontWeight: 700 }}>{INTERV_LABEL[t] || 'Autre'}</span>; })}
              <span style={{ fontSize: 12, color: c.muted, fontWeight: 600 }}>{fmtDateFr(it.date)}</span>
            </div>
            {lines.map((l, i) => <span key={i} style={{ fontSize: 12, color: c.ink }}>{l}</span>)}
          </div>
        ); })}
      </div>
    </div>
  );
}

/* Formulaire d'un pneu (une case d'emplacement) */
function PneuForm({ slot, interventions = [], readOnly = false, bulk = false, inspect = null, onClose, onSave, onClear, onNext, onPrev }) {
  const p = slot.data || {};
  const code = `${slot.essieu}-${slot.pos}`;
  const histo = [...interventions].filter((it) => (it.emplacements || []).includes(code)).sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt);
  if (readOnly) {
    const m = p.etat ? ETAT_PNEU[p.etat] : null;
    const Ligne = ({ k, v }) => (
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '11px 0', borderBottom: `1px solid ${c.line}` }}>
        <span style={{ fontSize: 13, color: c.muted, fontWeight: 600 }}>{k}</span>
        <span style={{ fontSize: 13.5, color: c.ink, fontWeight: 700, textAlign: 'right' }}>{v}</span>
      </div>
    );
    return (
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 80 }}>
        <div onClick={(e) => e.stopPropagation()} className="pop" style={{ width: '100%', maxWidth: 452, background: c.surface, borderRadius: '18px 18px 0 0', padding: '18px 18px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: c.ink }}>Essieu {slot.essieu} · {slot.lib}</div>
            <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: c.paper, borderRadius: 9, padding: 7, display: 'flex' }}><X size={17} color={c.muted} /></button>
          </div>
          {!p.id ? (
            <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '24px 0' }}>Ce pneu n'est pas encore renseigné.</div>
          ) : (
            <div>
              <Ligne k="Marque" v={p.marque || '—'} />
              <Ligne k="Dimension" v={p.dimension || '—'} />
              <Ligne k="Profondeur de gomme" v={p.profondeur != null ? `${p.profondeur} mm` : '—'} />
              <Ligne k="État" v={m ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: m.bg, color: m.fg, borderRadius: 999, padding: '3px 10px', fontSize: 12.5, fontWeight: 700 }}><span style={{ width: 7, height: 7, borderRadius: 999, background: m.dot }} />{m.label}</span> : '—'} />
              <Ligne k="Nature" v={NATURE_LABEL[p.nature] || '—'} />
            </div>
          )}
          <PneuHisto items={histo} />
        </div>
      </div>
    );
  }
  const [marque, setMarque] = useState(p.marque || '');
  const [dimension, setDimension] = useState(p.dimension || '');
  const [profondeur, setProfondeur] = useState(p.profondeur != null ? String(p.profondeur) : '');
  const [etat, setEtat] = useState(p.etat || 'bon');
  const [nature, setNature] = useState(p.nature || 'neuf');
  const [busy, setBusy] = useState(false);
  const existe = !!(slot.data && slot.data.id);
  const titre = bulk ? `Essieu ${slot.essieu} · tous les pneus` : `Essieu ${slot.essieu} · ${slot.lib}`;
  const getFields = () => ({ marque: marque.trim(), dimension, profondeur: profondeur === '' ? null : Number(profondeur), etat, nature });
  const dernier = inspect && inspect.idx + 1 === inspect.total;

  const save = async () => { setBusy(true); await onSave(getFields()); setBusy(false); onClose(); };
  const saveNext = async () => { setBusy(true); await onSave(getFields()); setBusy(false); onNext(); };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 80, padding: 0 }}>
      <div onClick={(e) => e.stopPropagation()} className="pop" style={{ width: '100%', maxWidth: 452, background: c.surface, borderRadius: '18px 18px 0 0', padding: '18px 18px 24px', maxHeight: '92dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: c.ink }}>{titre}</div>
            {inspect && <div style={{ fontSize: 12, color: c.amberDark, fontWeight: 700, marginTop: 2 }}>Inspection · pneu {inspect.idx + 1} / {inspect.total}</div>}
            {bulk && <div style={{ fontSize: 12, color: c.muted, fontWeight: 600, marginTop: 2 }}>S'applique à tous les pneus de cet essieu</div>}
          </div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: c.paper, borderRadius: 9, padding: 7, display: 'flex', flexShrink: 0 }}><X size={17} color={c.muted} /></button>
        </div>

        {inspect && (
          <div style={{ height: 6, background: c.line, borderRadius: 999, marginBottom: 16, overflow: 'hidden' }}><div style={{ height: '100%', width: `${((inspect.idx + 1) / inspect.total) * 100}%`, background: c.amber, borderRadius: 999 }} /></div>
        )}

        <label style={labelStyle}>Marque</label>
        <input list="marques-pl" value={marque} onChange={(e) => setMarque(e.target.value)} placeholder="Ex. Michelin" style={{ ...fieldStyle, marginBottom: 13 }} />
        <datalist id="marques-pl">{MARQUES_PL.map((m) => <option key={m} value={m} />)}</datalist>

        <div style={{ display: 'flex', gap: 10, marginBottom: 13 }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Dimension</label>
            <input list="dim-pl" value={dimension} onChange={(e) => setDimension(e.target.value.toUpperCase())} placeholder="Ex. 315/70 R22.5" style={{ ...fieldStyle, textTransform: 'uppercase' }} />
            <datalist id="dim-pl">{DIMENSIONS_PL.map((d) => <option key={d} value={d} />)}</datalist>
          </div>
          <div style={{ width: 120 }}>
            <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 5 }}><Gauge size={13} color={c.muted} /> Gomme</label>
            <div style={{ position: 'relative' }}>
              <input type="number" inputMode="decimal" step="0.5" min="0" value={profondeur} onChange={(e) => setProfondeur(e.target.value)} placeholder="8" style={{ ...fieldStyle, paddingRight: 34 }} />
              <span style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', fontSize: 13, color: c.muted, fontWeight: 600 }}>mm</span>
            </div>
          </div>
        </div>

        <label style={labelStyle}>État</label>
        <div style={{ ...chipRow, marginBottom: 14 }}>
          {ETAT_LIST.map(([v, lab]) => {
            const on = etat === v; const m = ETAT_PNEU[v];
            return <button key={v} onClick={() => setEtat(v)} style={{ border: `1.5px solid ${on ? m.dot : c.line}`, background: on ? m.bg : c.surface, color: on ? m.fg : c.muted, borderRadius: 999, padding: '7px 13px', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 7, height: 7, borderRadius: 999, background: m.dot }} />{lab}</button>;
          })}
        </div>

        <label style={labelStyle}>Nature</label>
        <select value={nature} onChange={(e) => setNature(e.target.value)} style={{ ...fieldStyle, marginBottom: 18 }}>
          {NATURE_LIST.map(([v, lab]) => <option key={v} value={v}>{lab}</option>)}
        </select>

        {inspect ? (
          <>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={onPrev} disabled={inspect.idx === 0 || busy} style={{ padding: '13px 14px', borderRadius: 12, border: `1px solid ${c.line}`, background: c.surface, color: c.ink, fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, opacity: inspect.idx === 0 ? 0.45 : 1 }}><ChevronLeft size={16} /> Préc.</button>
              <button onClick={saveNext} disabled={busy} style={{ flex: 1, padding: '13px', borderRadius: 12, border: 'none', background: busy ? c.line : c.amber, color: busy ? c.muted : '#fff', fontSize: 14.5, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}><Check size={16} /> {busy ? '…' : dernier ? 'Enregistrer et terminer' : 'Enregistrer et suivant'}</button>
            </div>
            <button onClick={onNext} disabled={busy} style={{ width: '100%', marginTop: 10, border: 'none', background: 'transparent', color: c.muted, fontSize: 13, fontWeight: 700, padding: '6px' }}>{dernier ? 'Terminer sans enregistrer' : 'Passer ce pneu →'}</button>
          </>
        ) : (
          <>
            <button onClick={save} disabled={busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: busy ? c.line : c.amber, color: busy ? c.muted : '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginBottom: (existe && !bulk) ? 10 : 0 }}><Check size={17} /> {busy ? 'Enregistrement…' : (bulk ? 'Appliquer à l\'essieu' : 'Enregistrer')}</button>
            {existe && !bulk && (
              <button onClick={() => { onClear(); onClose(); }} style={{ width: '100%', padding: '11px', borderRadius: 12, border: `1px solid ${c.line}`, background: c.surface, color: c.red, fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}><Trash2 size={15} /> Vider cette case</button>
            )}
          </>
        )}
        {!bulk && !inspect && <PneuHisto items={histo} />}
      </div>
    </div>
  );
}

/* Un pneu sur le schéma (vu de dessus) — cliquable */
function TyreTop({ pos, pneu, readOnly, onTap }) {
  const rempli = !!pneu;
  const m = rempli && pneu.etat ? ETAT_PNEU[pneu.etat] : null;
  const col = m ? m.dot : c.line;
  const disabled = readOnly && !rempli;
  const infos = rempli ? `${pos.lib} — ${pneu.marque || 'sans marque'}${pneu.dimension ? ' · ' + pneu.dimension : ''}${pneu.profondeur != null ? ' · ' + pneu.profondeur + ' mm' : ''}` : `${pos.lib} — non renseigné`;
  return (
    <button onClick={disabled ? undefined : onTap} disabled={disabled} title={infos} aria-label={infos} style={{
      width: 34, height: 50, borderRadius: 8, border: `2.5px ${rempli ? 'solid' : 'dashed'} ${rempli ? col : c.line}`,
      background: rempli ? '#fff' : c.paper, position: 'relative', zIndex: 1, flexShrink: 0, padding: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: disabled ? 'default' : 'pointer',
    }}>
      <div style={{ position: 'absolute', inset: '7px 8px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none', opacity: rempli ? 0.28 : 0.18 }}>
        {[0, 1, 2].map((k) => <div key={k} style={{ height: 2.5, background: rempli ? col : c.muted, borderRadius: 2 }} />)}
      </div>
      {rempli
        ? <span style={{ fontSize: 11.5, fontWeight: 800, color: c.ink, zIndex: 1, background: '#fff', borderRadius: 4, padding: '0 2px' }}>{pneu.profondeur != null ? pneu.profondeur : '•'}</span>
        : <Plus size={15} color={c.muted} />}
    </button>
  );
}

/* Écran détaillé d'un véhicule : ses pneus par essieu */
function PneusVehicule({ vehicule, pneus = [], interventions = [], readOnly = false, canConfig = true, onBack, onSaveConfig, onSaveTyre, onDeleteTyre, onAddInterv, onDeleteInterv }) {
  const essieux = essieuxDe(vehicule);
  const [slot, setSlot] = useState(null);
  const [bulkEssieu, setBulkEssieu] = useState(null);
  const [inspect, setInspect] = useState(null);
  const [intervOpen, setIntervOpen] = useState(false);
  const [optimOpen, setOptimOpen] = useState(false);
  const appliquerOptim = async (targetByPos) => {
    for (const [key, tyre] of targetByPos) {
      if (!tyre) continue;
      const [e, pos] = key.split('-'); const essieu = Number(e);
      const cur = pneuAt(essieu, pos);
      if (!cur || cur.id !== tyre.id) await onSaveTyre({ essieu, pos, marque: tyre.marque, dimension: tyre.dimension, profondeur: tyre.profondeur, etat: tyre.etat, nature: tyre.nature });
    }
  };
  const inspectList = () => { const l = []; essieux.forEach((t, i) => { const num = i + 1; posDe(t).forEach((pos) => l.push({ essieu: num, pos: pos.code, lib: pos.lib })); }); return l; };
  const historique = [...interventions].sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt);
  const pneuAt = (essieu, pos) => pneus.find((p) => p.essieu === essieu && p.pos === pos) || null;
  const total = essieux.reduce((n, t) => n + posDe(t).length, 0);
  const remplis = pneus.length;
  const aChanger = pneus.filter((p) => p.etat === 'changer').length;
  /* Alerte par essieu : marques différentes OU écart de gomme ≥ 5 mm entre ses pneus */
  const essieuAlerte = (num, type) => {
    const tyres = posDe(type).map((p) => pneuAt(num, p.code)).filter(Boolean);
    const marques = [...new Set(tyres.map((t) => (t.marque || '').trim().toLowerCase()).filter(Boolean))];
    const profs = tyres.map((t) => t.profondeur).filter((v) => v != null);
    const marqueDiff = marques.length > 1;
    const gommeDiff = profs.length >= 2 && (Math.max(...profs) - Math.min(...profs)) >= 5;
    return { marqueDiff, gommeDiff, any: marqueDiff || gommeDiff };
  };
  const nbEssieuxAlerte = essieux.reduce((n, t, i) => n + (essieuAlerte(i + 1, t).any ? 1 : 0), 0);

  const addEssieu = (type) => onSaveConfig([...essieux, type]);
  const removeLast = () => {
    if (!window.confirm(`Retirer l'essieu ${essieux.length} et ses pneus ?`)) return;
    onSaveConfig(essieux.slice(0, -1), essieux.length);
  };

  return (
    <div>
      <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: 'transparent', color: c.muted, fontSize: 13.5, fontWeight: 700, padding: '2px 0', marginBottom: 12 }}><ArrowLeft size={17} /> Retour au parc</button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 13, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 14, padding: '13px 15px', marginBottom: 14 }}>
        <div style={{ width: 44, height: 44, borderRadius: 11, background: c.asphalt, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><VehiculeIcon type={vehicule.vtype} size={26} /></div>
        <div style={{ flex: 1, minWidth: 0 }}><Plate value={vehicule.immat} /><div style={{ fontSize: 12.5, color: c.muted, marginTop: 4 }}>{vehicule.vtype}</div></div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: c.paper, border: `1px solid ${c.line}`, borderRadius: 999, padding: '5px 11px', fontSize: 12.5, fontWeight: 700, color: c.ink }}><CircleDot size={13} color={c.muted} /> {remplis}/{total} pneus renseignés</span>
        {aChanger > 0 && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: c.redSoft, color: c.red, borderRadius: 999, padding: '5px 11px', fontSize: 12.5, fontWeight: 700 }}><AlertTriangle size={13} /> {aChanger} à changer</span>}
        {nbEssieuxAlerte > 0 && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: c.amberSoft, color: c.amberDark, borderRadius: 999, padding: '5px 11px', fontSize: 12.5, fontWeight: 700 }}><AlertTriangle size={13} /> {nbEssieuxAlerte} essieu{nbEssieuxAlerte > 1 ? 'x' : ''} à vérifier</span>}
      </div>

      {!readOnly && essieux.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <button onClick={() => { const l = inspectList(); if (l.length) setInspect({ list: l, idx: 0 }); }} style={{ flex: 1, padding: '12px', borderRadius: 12, border: 'none', background: c.ink, color: '#fff', fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}><ClipboardList size={16} /> Inspecter</button>
          <button onClick={() => setOptimOpen(true)} style={{ flex: 1, padding: '12px', borderRadius: 12, border: `1.5px solid ${nbEssieuxAlerte > 0 ? c.amber : c.line}`, background: nbEssieuxAlerte > 0 ? c.amberSoft : c.surface, color: nbEssieuxAlerte > 0 ? c.amberDark : c.ink, fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}><Shuffle size={16} /> Optimiser</button>
        </div>
      )}

      {essieux.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '34px 16px', background: c.surface, borderRadius: 16, border: `1px dashed ${c.line}` }}>
          Aucun essieu. {readOnly ? '' : 'Ajoutez-en un ci-dessous.'}
        </div>
      ) : (
        <div style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 16, padding: '16px 10px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: 10.5, fontWeight: 800, color: c.muted, letterSpacing: '0.12em' }}>AVANT</div>
          <div style={{ width: 56, height: 30, borderRadius: '11px 11px 5px 5px', background: c.asphalt, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 6 }}><VehiculeIcon type={vehicule.vtype} size={20} /></div>
          {essieux.map((type, i) => {
            const num = i + 1;
            const ps = posDe(type);
            const half = ps.length / 2;
            const left = ps.slice(0, half);
            const right = ps.slice(half);
            const tyre = (pos) => (
              <TyreTop key={pos.code} pos={pos} pneu={pneuAt(num, pos.code)} readOnly={readOnly}
                onTap={() => setSlot({ essieu: num, pos: pos.code, lib: pos.lib, data: pneuAt(num, pos.code) })} />
            );
            const al = essieuAlerte(num, type);
            return (
              <React.Fragment key={num}>
                <div style={{ width: 12, height: 20, background: c.asphalt }} />
                {readOnly ? (
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: al.any ? c.amberDark : c.muted, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>{al.any && <AlertTriangle size={12} color={c.amberDark} />}Essieu {num}</div>
                ) : (
                  <button onClick={() => setBulkEssieu(num)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, border: `1.5px solid ${al.any ? c.amber : c.line}`, background: al.any ? c.amberSoft : c.paper, color: c.ink, borderRadius: 10, padding: '9px 18px', fontSize: 12.5, fontWeight: 800, marginBottom: 9, minWidth: 180 }}>{al.any ? <AlertTriangle size={13} color={c.amberDark} /> : <Pencil size={13} color={c.amber} />} Essieu {num} · renseigner</button>
                )}
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
                  <div style={{ position: 'absolute', left: '13%', right: '13%', height: 7, background: c.asphalt, borderRadius: 4, zIndex: 0 }} />
                  <div style={{ display: 'flex', gap: 6, zIndex: 1 }}>{left.map(tyre)}</div>
                  <div style={{ width: 15, height: 15, borderRadius: 4, background: c.asphalt, margin: '0 12px', zIndex: 1, flexShrink: 0 }} />
                  <div style={{ display: 'flex', gap: 6, zIndex: 1 }}>{right.map(tyre)}</div>
                </div>
                {al.any && <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: c.amberSoft, color: c.amberDark, borderRadius: 8, padding: '4px 9px', fontSize: 10.5, fontWeight: 700, marginTop: 7, textAlign: 'center', maxWidth: 280, lineHeight: 1.35 }}><AlertTriangle size={12} style={{ flexShrink: 0 }} /> {[al.marqueDiff && 'marques différentes', al.gommeDiff && 'écart de gomme ≥ 5 mm'].filter(Boolean).join(' · ')}</div>}
              </React.Fragment>
            );
          })}
          <div style={{ width: 12, height: 16, background: c.asphalt, marginTop: 2 }} />
          <div style={{ fontSize: 10.5, fontWeight: 800, color: c.muted, letterSpacing: '0.12em', marginTop: 6 }}>ARRIÈRE</div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 11, justifyContent: 'center', marginTop: 16, paddingTop: 13, borderTop: `1px solid ${c.line}`, width: '100%' }}>
            {ETAT_LIST.map(([v, lab]) => <span key={v} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: c.muted, fontWeight: 600 }}><span style={{ width: 9, height: 9, borderRadius: 999, background: ETAT_PNEU[v].dot }} />{lab}</span>)}
          </div>
          <div style={{ textAlign: 'center', fontSize: 11, color: c.muted, marginTop: 9, lineHeight: 1.4 }}>
            Le chiffre = profondeur (mm).{readOnly ? ' Touchez un pneu pour voir le détail.' : ' Touchez un pneu, ou « Essieu N » pour renseigner tous ses pneus.'}
          </div>
        </div>
      )}

      <div style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 11 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: c.ink }}>Historique des interventions</div>
          {!readOnly && <button onClick={() => setIntervOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: c.amber, color: '#fff', borderRadius: 10, padding: '8px 12px', fontSize: 13, fontWeight: 700 }}><Plus size={15} /> Ajouter</button>}
        </div>
        {historique.length === 0 ? (
          <div style={{ textAlign: 'center', color: c.muted, fontSize: 13.5, padding: '24px 12px', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucune intervention enregistrée.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {historique.map((it) => <IntervCard key={it.id} it={it} canDelete={!readOnly} onDelete={() => onDeleteInterv(it)} />)}
          </div>
        )}
      </div>

      {!readOnly && canConfig && (
        <div style={{ marginTop: 22, paddingTop: 16, borderTop: `1px solid ${c.line}` }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: c.muted, marginBottom: 9 }}>Modifier la disposition</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button onClick={() => addEssieu('simple')} style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.ink, borderRadius: 10, padding: '9px 12px', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={15} /> Essieu simple</button>
            <button onClick={() => addEssieu('jumele')} style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.ink, borderRadius: 10, padding: '9px 12px', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={15} /> Essieu jumelé</button>
            {essieux.length > 0 && <button onClick={removeLast} style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 10, padding: '9px 12px', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}><Minus size={15} /> Retirer le dernier</button>}
          </div>
        </div>
      )}

      {slot && (
        <PneuForm slot={slot} interventions={interventions} readOnly={readOnly} onClose={() => setSlot(null)}
          onSave={(fields) => onSaveTyre({ essieu: slot.essieu, pos: slot.pos, ...fields })}
          onClear={() => slot.data && onDeleteTyre(slot.data)} />
      )}
      {bulkEssieu && (() => {
        const positions = posDe(essieux[bulkEssieu - 1] || 'simple').map((p) => p.code);
        return <PneuForm slot={{ essieu: bulkEssieu, lib: 'tous les pneus' }} bulk onClose={() => setBulkEssieu(null)}
          onSave={async (fields) => { for (const pos of positions) await onSaveTyre({ essieu: bulkEssieu, pos, ...fields }); }} />;
      })()}
      {inspect && (() => {
        const cur = inspect.list[inspect.idx];
        const s = { ...cur, data: pneuAt(cur.essieu, cur.pos) };
        const next = () => setInspect((v) => (v.idx + 1 < v.list.length ? { ...v, idx: v.idx + 1 } : null));
        const prev = () => setInspect((v) => (v.idx > 0 ? { ...v, idx: v.idx - 1 } : v));
        return <PneuForm key={`${cur.essieu}-${cur.pos}`} slot={s} inspect={{ idx: inspect.idx, total: inspect.list.length }}
          onClose={() => setInspect(null)}
          onSave={(fields) => onSaveTyre({ essieu: cur.essieu, pos: cur.pos, ...fields })}
          onNext={next} onPrev={prev} />;
      })()}
      {intervOpen && <IntervForm vehicule={vehicule} onClose={() => setIntervOpen(false)} onSave={(f) => onAddInterv(f)} />}
      {optimOpen && <OptimModal vehicule={vehicule} pneus={pneus} onClose={() => setOptimOpen(false)} onApply={appliquerOptim} />}
    </div>
  );
}

function ParcClient({ vehicules = [], pneus = [], interventions = [], clientNom = '' }) {
  const [sel, setSel] = useState(null);
  const [mode, setMode] = useState('vehicules');
  const [q, setQ] = useState('');
  const liste = [...vehicules].sort((a, b) => (a.immat || '').localeCompare(b.immat || ''));
  const vehic = sel ? liste.find((v) => v.id === sel) : null;
  if (vehic) return <PneusVehicule vehicule={vehic} pneus={pneus.filter((p) => p.vehiculeId === vehic.id)} interventions={interventions.filter((it) => it.vehiculeId === vehic.id)} readOnly onBack={() => setSel(null)} />;
  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: c.ink }}>Mon parc</h1>
      <p style={{ margin: '0 0 18px', fontSize: 13.5, color: c.muted }}>Vos véhicules suivis par Guido.</p>
      <Seg value={mode} onChange={setMode} options={[['vehicules', 'Mes véhicules'], ['rapports', 'Rapports']]} />
      {mode === 'rapports' ? (
        <RapportsJour vehicules={liste} interventions={interventions} clientNom={clientNom} />
      ) : liste.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '44px 16px', background: c.surface, borderRadius: 16, border: `1px dashed ${c.line}`, lineHeight: 1.6 }}>
          <Truck size={34} color={c.line} style={{ marginBottom: 10 }} /><br />
          Aucun véhicule enregistré pour le moment.
        </div>
      ) : (() => {
        const vus = liste.filter((v) => normImmat(v.immat).includes(normImmat(q)));
        return (
          <>
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search size={16} color={c.muted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input value={q} onChange={(e) => setQ(e.target.value.toUpperCase())} placeholder="Rechercher une immatriculation…" style={{ ...fieldStyle, paddingLeft: 36, textTransform: 'uppercase', letterSpacing: '0.04em' }} />
              {q && <button onClick={() => setQ('')} aria-label="Effacer" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 'none', background: c.paper, borderRadius: 8, padding: 5, display: 'flex' }}><X size={15} color={c.muted} /></button>}
            </div>
            {vus.length === 0 ? (
              <div style={{ textAlign: 'center', color: c.muted, fontSize: 13.5, padding: '30px 12px', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucun véhicule ne correspond à « {q} ».</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {vus.map((v) => {
                  const np = pneus.filter((p) => p.vehiculeId === v.id).length;
                  return (
                    <button key={v.id} onClick={() => setSel(v.id)} style={{ display: 'flex', alignItems: 'center', gap: 13, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 14, padding: '14px 15px', textAlign: 'left', width: '100%' }}>
                      <div style={{ width: 44, height: 44, borderRadius: 11, background: c.asphalt, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><VehiculeIcon type={v.vtype} size={26} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Plate value={v.immat} />
                        <div style={{ fontSize: 12.5, color: c.muted, marginTop: 5 }}>{v.vtype}{np > 0 ? ` · ${np} pneu${np > 1 ? 's' : ''}` : ''}</div>
                      </div>
                      <ChevronRight size={18} color={c.muted} style={{ flexShrink: 0 }} />
                    </button>
                  );
                })}
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
}

function ParcAdmin({ accounts, parcClients, vehicules, pneus = [], interventions = [], delegations = [], onAdd, onDelete, onSaveConfig, onSaveTyre, onDeleteTyre, onAddInterv, onDeleteInterv, onDelegToggle, onApplyPermut }) {
  const clients = accounts.filter((a) => a.type === 'client' && parcClients.includes(a.id)).sort((a, b) => (a.company || '').localeCompare(b.company || ''));
  const [clientId, setClientId] = useState('');
  const [immat, setImmat] = useState('');
  const [vtype, setVtype] = useState('Tracteur');
  const [busy, setBusy] = useState(false);
  const [selVeh, setSelVeh] = useState(null);
  const [mode, setMode] = useState('vehicules');
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState(null);
  const [plie, setPlie] = useState({});
  const [filtre, setFiltre] = useState('tous');
  const [filtreOpen, setFiltreOpen] = useState(false);
  const client = clients.find((cl) => cl.id === clientId);
  const nomClientParc = (id) => { const a = accounts.find((x) => x.id === id); return a ? a.company : '—'; };
  const matches = q.trim() ? vehicules.filter((v) => normImmat(v.immat).includes(normImmat(q))).sort((a, b) => (a.immat || '').localeCompare(b.immat || '')) : [];
  const liste = vehicules.filter((v) => v.clientId === clientId).sort((a, b) => (a.immat || '').localeCompare(b.immat || ''));
  const valid = clientId && immat.trim();
  const prestataires = accounts.filter((a) => a.type === 'prestataire').sort((a, b) => (a.company || a.name || '').localeCompare(b.company || b.name || ''));
  const estDelegue = (pid) => client && delegations.some((d) => d.prestataireId === pid && d.clientId === client.id);

  const ajouter = async () => {
    setBusy(true);
    await onAdd({ clientId, immat: immat.trim().toUpperCase(), vtype });
    setBusy(false);
    setImmat('');
  };

  const vehic = selVeh ? vehicules.find((v) => v.id === selVeh) : null;
  if (vehic) return (
    <PneusVehicule vehicule={vehic} pneus={pneus.filter((p) => p.vehiculeId === vehic.id)}
      interventions={interventions.filter((it) => it.vehiculeId === vehic.id)}
      onBack={() => setSelVeh(null)}
      onSaveConfig={(essieux, removeNum) => onSaveConfig(vehic.id, essieux, removeNum)}
      onSaveTyre={(fields) => onSaveTyre({ vehiculeId: vehic.id, clientId: vehic.clientId, ...fields })}
      onDeleteTyre={onDeleteTyre}
      onAddInterv={(f) => onAddInterv({ vehiculeId: vehic.id, clientId: vehic.clientId, ...f })}
      onDeleteInterv={onDeleteInterv} />
  );

  return (
    <div>
      <h1 style={{ margin: '0 0 14px', fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Suivi de parc</h1>

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} color={c.muted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
        <input value={q} onChange={(e) => setQ(e.target.value.toUpperCase())} placeholder="Rechercher une immatriculation…" style={{ ...fieldStyle, paddingLeft: 36, textTransform: 'uppercase', letterSpacing: '0.04em' }} />
        {q && <button onClick={() => setQ('')} aria-label="Effacer" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 'none', background: c.paper, borderRadius: 8, padding: 5, display: 'flex' }}><X size={15} color={c.muted} /></button>}
      </div>

      {q.trim() ? (
        matches.length === 0 ? (
          <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '34px 16px', background: c.surface, borderRadius: 16, border: `1px dashed ${c.line}` }}>Aucun véhicule ne correspond à « {q} ».</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {matches.map((v) => (
              <button key={v.id} onClick={() => setSelVeh(v.id)} style={{ display: 'flex', alignItems: 'center', gap: 13, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 13, padding: '12px 14px', textAlign: 'left', width: '100%' }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: c.asphalt, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><VehiculeIcon type={v.vtype} size={23} /></div>
                <div style={{ flex: 1, minWidth: 0 }}><Plate value={v.immat} /><div style={{ fontSize: 12.5, color: c.muted, marginTop: 4 }}>{v.vtype} · {nomClientParc(v.clientId)}</div></div>
                <ChevronRight size={18} color={c.muted} style={{ flexShrink: 0 }} />
              </button>
            ))}
          </div>
        )
      ) : clients.length === 0 ? (
        <div style={{ background: c.amberSoft, border: `1px solid ${c.hazard}`, borderRadius: 12, padding: '13px 15px', fontSize: 13.5, color: c.ink }}>
          Aucun client n'a le suivi de parc activé. Activez-le depuis l'onglet <b>Comptes</b> (bouton « Suivi de parc » sur une fiche client).
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 18 }}>
            <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}><Users size={14} color={c.muted} /> Client</label>
            <select value={clientId} onChange={(e) => setClientId(e.target.value)} style={fieldStyle}>
              <option value="">Choisir un client…</option>
              {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.company} — {cl.name}</option>)}
            </select>
          </div>

          {client && mode === 'rapports' && (
            <>
              <button onClick={() => setMode('vehicules')} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: 'transparent', color: c.muted, fontSize: 13.5, fontWeight: 700, padding: '2px 0', marginBottom: 12 }}><ArrowLeft size={17} /> Retour au parc</button>
              <RapportsJour vehicules={liste} interventions={interventions.filter((it) => it.clientId === client.id)} clientNom={client.company} />
            </>
          )}

          {client && mode === 'bilan' && (
            <BilanPneus clientNom={client.company} vehicules={liste} pneus={pneus.filter((p) => p.clientId === client.id)} onBack={() => setMode('vehicules')} onOpen={(id) => { setSelVeh(id); setMode('vehicules'); }} />
          )}

          {client && mode === 'optim' && (
            <OptimParc clientNom={client.company} vehicules={liste} pneus={pneus.filter((p) => p.clientId === client.id)} onBack={() => setMode('vehicules')} onApply={onApplyPermut} />
          )}

          {client && mode === 'vehicules' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13, position: 'relative' }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: c.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Parc de {client.company} ({liste.length})</div>
                <button onClick={() => setMenu((v) => !v)} aria-label="Actions" style={{ border: `1px solid ${c.line}`, background: c.surface, borderRadius: 10, padding: '7px 9px', display: 'flex', color: c.ink }}><MoreVertical size={18} /></button>
                {menu && (
                  <>
                    <div onClick={() => setMenu(false)} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />
                    <div className="pop" style={{ position: 'absolute', top: '100%', right: 0, marginTop: 6, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.14)', zIndex: 50, minWidth: 236, overflow: 'hidden' }}>
                      {[
                        ...(prestataires.length > 0 ? [{ k: 'deleg', Icon: Users, label: 'Déléguer la gestion du parc' }] : []),
                        { k: 'add', Icon: Plus, label: 'Ajouter un véhicule' },
                        { k: 'optim', Icon: Shuffle, label: 'Optimiser le parc (permutations)' },
                        { k: 'bilan', Icon: AlertTriangle, label: 'Bilan état des pneus' },
                        { k: 'rapport', Icon: ClipboardList, label: 'Rapport d\'interventions' },
                      ].map(({ k, Icon, label }, i, arr) => (
                        <button key={k} onClick={() => { setMenu(false); if (k === 'rapport') setMode('rapports'); else if (k === 'bilan') setMode('bilan'); else if (k === 'optim') setMode('optim'); else setSheet(k); }} style={{ display: 'flex', alignItems: 'center', gap: 11, width: '100%', border: 'none', background: 'transparent', padding: '12px 14px', fontSize: 14, fontWeight: 600, color: c.ink, textAlign: 'left', borderBottom: i < arr.length - 1 ? `1px solid ${c.line}` : 'none' }}><Icon size={17} color={c.muted} /> {label}</button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {liste.length === 0 ? (
                <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '30px 0' }}>Aucun véhicule pour ce client.</div>
              ) : (() => {
                /* Statut de chaque véhicule (calculé une fois, sans ouvrir la fiche) */
                const infoVeh = (v) => {
                  const pv = pneus.filter((p) => p.vehiculeId === v.id);
                  const aVerifier = anomaliesVehicule(v, pv).length;
                  const aChanger = pv.filter((p) => p.etat === 'changer').length;
                  return { np: pv.length, aVerifier, aChanger, alerte: aVerifier > 0 || aChanger > 0 };
                };
                /* Barre de filtres : Tous · À vérifier · un bouton par type présent */
                const typesPresents = [...VEHIC_TYPES, ...[...new Set(liste.map((v) => v.vtype || 'Autre'))].filter((t) => !VEHIC_TYPES.includes(t))].filter((t) => liste.some((v) => (v.vtype || 'Autre') === t));
                const nbAVerifierTotal = liste.filter((v) => infoVeh(v).alerte).length;
                const filtres = [{ k: 'tous', label: 'Tous', n: liste.length }, { k: 'verif', label: 'À vérifier', n: nbAVerifierTotal }, ...typesPresents.map((t) => ({ k: 't:' + t, label: t, n: liste.filter((v) => (v.vtype || 'Autre') === t).length }))];
                /* Application du filtre */
                let listeF = liste;
                if (filtre === 'verif') listeF = liste.filter((v) => infoVeh(v).alerte);
                else if (filtre.startsWith('t:')) { const t = filtre.slice(2); listeF = liste.filter((v) => (v.vtype || 'Autre') === t); }

                const actif = filtres.find((f) => f.k === filtre) || filtres[0];
                const estFiltre = filtre !== 'tous';
                const barre = (
                  <div style={{ position: 'relative', marginBottom: 14 }}>
                    <button onClick={() => setFiltreOpen((v) => !v)} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, border: `1.5px solid ${estFiltre ? c.amber : c.line}`, background: estFiltre ? c.amberSoft : c.surface, color: estFiltre ? c.amberDark : c.ink, borderRadius: 11, padding: '9px 13px', fontSize: 13.5, fontWeight: 700 }}>
                      <Filter size={15} />
                      {estFiltre ? actif.label : 'Filtrer'}
                      <span style={{ fontSize: 11.5, fontWeight: 800, opacity: 0.7 }}>{actif.n}</span>
                      <ChevronDown size={15} style={{ opacity: 0.7 }} />
                    </button>
                    {estFiltre && <button onClick={() => setFiltre('tous')} style={{ marginLeft: 8, border: 'none', background: 'transparent', color: c.muted, fontSize: 12.5, fontWeight: 700 }}>Réinitialiser</button>}
                    {filtreOpen && (
                      <>
                        <div onClick={() => setFiltreOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />
                        <div className="pop" style={{ position: 'absolute', top: '100%', left: 0, marginTop: 6, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.14)', zIndex: 50, minWidth: 220, overflow: 'hidden' }}>
                          {filtres.map((f, i) => {
                            const on = filtre === f.k;
                            const alerte = f.k === 'verif';
                            const icone = alerte ? <AlertTriangle size={15} color={c.amberDark} />
                              : f.k === 'tous' ? <LayoutDashboard size={15} color={c.muted} />
                              : <VehiculeIcon type={f.k.slice(2)} size={15} />;
                            return (
                              <button key={f.k} onClick={() => { setFiltre(f.k); setFiltreOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', border: 'none', background: on ? c.paper : 'transparent', padding: '11px 14px', fontSize: 14, fontWeight: on ? 800 : 600, color: alerte ? c.amberDark : c.ink, textAlign: 'left', borderBottom: i < filtres.length - 1 ? `1px solid ${c.line}` : 'none' }}>
                                <span style={{ width: 16, display: 'inline-flex', justifyContent: 'center', flexShrink: 0 }}>{icone}</span>
                                <span style={{ flex: 1 }}>{f.label}</span>
                                <span style={{ fontSize: 12, fontWeight: 800, color: c.muted }}>{f.n}</span>
                                {on && <Check size={15} color={c.amber} />}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                );

                if (listeF.length === 0) {
                  return <>{barre}<div style={{ textAlign: 'center', color: c.muted, fontSize: 13.5, padding: '26px 12px', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>{filtre === 'verif' ? 'Aucun véhicule à vérifier. Tout est conforme.' : 'Aucun véhicule dans ce filtre.'}</div></>;
                }

                const parType = {};
                listeF.forEach((v) => { const t = v.vtype || 'Autre'; (parType[t] = parType[t] || []).push(v); });
                const ordre = [...VEHIC_TYPES, ...Object.keys(parType).filter((t) => !VEHIC_TYPES.includes(t))];
                const dossiers = ordre.filter((t) => parType[t] && parType[t].length).map((t) => {
                  /* Véhicules à vérifier remontés en haut de leur catégorie */
                  const vs = parType[t].map((v) => ({ v, inf: infoVeh(v) }))
                    .sort((a, b) => (b.inf.alerte ? 1 : 0) - (a.inf.alerte ? 1 : 0) || (a.v.immat || '').localeCompare(b.v.immat || ''));
                  const nbAlerte = vs.filter((x) => x.inf.alerte).length;
                  const ouvert = !plie[t];
                  return (
                    <div key={t} style={{ marginBottom: 6 }}>
                      <button onClick={() => setPlie((p) => ({ ...p, [t]: !p[t] }))} style={{ display: 'flex', alignItems: 'center', gap: 9, width: '100%', border: 'none', background: 'transparent', padding: '7px 2px', textAlign: 'left' }}>
                        {ouvert ? <ChevronDown size={18} color={c.muted} style={{ flexShrink: 0 }} /> : <ChevronRight size={18} color={c.muted} style={{ flexShrink: 0 }} />}
                        <div style={{ width: 28, height: 28, borderRadius: 8, background: c.paper, color: c.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><VehiculeIcon type={t} size={17} /></div>
                        <span style={{ fontSize: 13.5, fontWeight: 800, color: c.ink }}>{t}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: c.muted }}>({vs.length})</span>
                        {nbAlerte > 0 && <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 5, background: c.amberSoft, color: c.amberDark, borderRadius: 999, padding: '3px 9px', fontSize: 11.5, fontWeight: 800 }}><AlertTriangle size={12} /> {nbAlerte} à vérifier</span>}
                      </button>
                      {ouvert && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 6, paddingLeft: 10 }}>
                          {vs.map(({ v, inf }) => (
                            <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: c.surface, border: `1px solid ${inf.alerte ? c.amber : c.line}`, borderRadius: 13, padding: '8px 10px 8px 14px' }}>
                              <button onClick={() => setSelVeh(v.id)} style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 13, border: 'none', background: 'transparent', textAlign: 'left', padding: '4px 0' }}>
                                <div style={{ width: 38, height: 38, borderRadius: 10, background: inf.alerte ? c.amber : c.asphalt, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><VehiculeIcon type={v.vtype} size={23} /></div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <Plate value={v.immat} />
                                  <div style={{ fontSize: 12.5, color: c.muted, marginTop: 4 }}>{v.vtype}{inf.np > 0 ? ` · ${inf.np} pneu${inf.np > 1 ? 's' : ''}` : ''}</div>
                                  {inf.alerte && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                                      {inf.aVerifier > 0 && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: c.amberSoft, color: c.amberDark, borderRadius: 999, padding: '3px 8px', fontSize: 11, fontWeight: 800 }}><AlertTriangle size={11} /> {inf.aVerifier} essieu{inf.aVerifier > 1 ? 'x' : ''} à vérifier</span>}
                                      {inf.aChanger > 0 && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: c.redSoft, color: c.red, borderRadius: 999, padding: '3px 8px', fontSize: 11, fontWeight: 800 }}><CircleDot size={11} /> {inf.aChanger} pneu{inf.aChanger > 1 ? 's' : ''} à changer</span>}
                                    </div>
                                  )}
                                </div>
                                <ChevronRight size={18} color={c.muted} style={{ flexShrink: 0, alignSelf: 'center' }} />
                              </button>
                              <button onClick={() => onDelete(v)} aria-label="Supprimer" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '8px 10px', display: 'flex', alignItems: 'center', flexShrink: 0 }}><Trash2 size={15} /></button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                });
                return <>{barre}{dossiers}</>;
              })()}

              {sheet === 'add' && (
                <div onClick={() => setSheet(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 80 }}>
                  <div onClick={(e) => e.stopPropagation()} className="pop" style={{ width: '100%', maxWidth: 452, background: c.surface, borderRadius: '18px 18px 0 0', padding: '18px 18px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: c.ink }}>Ajouter un véhicule</div>
                      <button onClick={() => setSheet(null)} aria-label="Fermer" style={{ border: 'none', background: c.paper, borderRadius: 9, padding: 7, display: 'flex' }}><X size={17} color={c.muted} /></button>
                    </div>
                    <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                      <div style={{ flex: 1 }}><label style={labelStyle}>Immatriculation</label>
                        <input style={{ ...fieldStyle, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'ui-monospace, Menlo, monospace' }} value={immat} onChange={(e) => setImmat(e.target.value.toUpperCase())} placeholder="AB-123-CD" /></div>
                      <div style={{ flex: 1 }}><label style={labelStyle}>Type</label>
                        <select style={fieldStyle} value={vtype} onChange={(e) => setVtype(e.target.value)}>{VEHIC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
                    </div>
                    <button onClick={async () => { await ajouter(); setSheet(null); }} disabled={!valid || busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: valid && !busy ? c.amber : c.line, color: valid && !busy ? '#fff' : c.muted, fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}><Plus size={17} /> {busy ? 'Ajout…' : 'Ajouter au parc'}</button>
                  </div>
                </div>
              )}

              {sheet === 'deleg' && (
                <div onClick={() => setSheet(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 80 }}>
                  <div onClick={(e) => e.stopPropagation()} className="pop" style={{ width: '100%', maxWidth: 452, background: c.surface, borderRadius: '18px 18px 0 0', padding: '18px 18px 24px', maxHeight: '88dvh', overflowY: 'auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: c.ink }}>Déléguer la gestion du parc</div>
                      <button onClick={() => setSheet(null)} aria-label="Fermer" style={{ border: 'none', background: c.paper, borderRadius: 9, padding: 7, display: 'flex' }}><X size={17} color={c.muted} /></button>
                    </div>
                    <div style={{ fontSize: 12.5, color: c.muted, marginBottom: 14, lineHeight: 1.45 }}>Le prestataire choisi pourra renseigner les pneus et saisir des interventions sur ce parc, sans modifier la liste des véhicules ni voir vos autres clients.</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {prestataires.map((pr) => {
                        const on = estDelegue(pr.id);
                        return (
                          <button key={pr.id} onClick={() => onDelegToggle(pr.id, client, !on)} style={{ display: 'flex', alignItems: 'center', gap: 11, textAlign: 'left', padding: '11px 12px', borderRadius: 11, border: `1.5px solid ${on ? c.amber : c.line}`, background: on ? c.amberSoft : c.surface }}>
                            <div style={{ width: 22, height: 22, borderRadius: 6, border: `1.5px solid ${on ? c.amber : c.line}`, background: on ? c.amber : c.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{on && <Check size={15} color="#fff" />}</div>
                            <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: c.ink }}>{pr.company || pr.name}</div>{pr.name && pr.company && <div style={{ fontSize: 12, color: c.muted }}>{pr.name}</div>}</div>
                            <span style={{ fontSize: 12, fontWeight: 700, color: on ? c.amberDark : c.muted, flexShrink: 0 }}>{on ? 'Délégué ✓' : 'Déléguer'}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

/* Suivi de parc côté prestataire (parcs délégués — pneus + interventions) */
function ParcPrestataire({ vehicules = [], pneus = [], interventions = [], delegations = [], onSaveTyre, onDeleteTyre, onAddInterv, onDeleteInterv }) {
  const [clientId, setClientId] = useState('');
  const [selVeh, setSelVeh] = useState(null);
  const [q, setQ] = useState('');
  const clients = delegations.map((d) => ({ id: d.clientId, nom: d.clientNom || '—' })).sort((a, b) => (a.nom || '').localeCompare(b.nom || ''));
  const cid = clientId || (clients.length === 1 ? clients[0].id : '');

  const vehic = selVeh ? vehicules.find((v) => v.id === selVeh) : null;
  if (vehic) return (
    <PneusVehicule vehicule={vehic} pneus={pneus.filter((p) => p.vehiculeId === vehic.id)}
      interventions={interventions.filter((it) => it.vehiculeId === vehic.id)} canConfig={false}
      onBack={() => setSelVeh(null)}
      onSaveTyre={(fields) => onSaveTyre({ vehiculeId: vehic.id, clientId: vehic.clientId, ...fields })}
      onDeleteTyre={onDeleteTyre}
      onAddInterv={(f) => onAddInterv({ vehiculeId: vehic.id, clientId: vehic.clientId, ...f })}
      onDeleteInterv={onDeleteInterv} />
  );

  const matches = vehicules.filter((v) => v.clientId === cid && normImmat(v.immat).includes(normImmat(q))).sort((a, b) => (a.immat || '').localeCompare(b.immat || ''));

  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: c.ink }}>Suivi de parc</h1>
      <p style={{ margin: '0 0 18px', fontSize: 13.5, color: c.muted }}>Les parcs que Guido vous a confiés.</p>

      {clients.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '44px 16px', background: c.surface, borderRadius: 16, border: `1px dashed ${c.line}`, lineHeight: 1.6 }}>
          <Truck size={34} color={c.line} style={{ marginBottom: 10 }} /><br />
          Aucun parc ne vous est confié pour le moment.
        </div>
      ) : (
        <>
          {clients.length > 1 && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}><Users size={14} color={c.muted} /> Client</label>
              <select value={cid} onChange={(e) => setClientId(e.target.value)} style={fieldStyle}>
                {clients.length > 1 && <option value="">Choisir un client…</option>}
                {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.nom}</option>)}
              </select>
            </div>
          )}

          {!cid ? (
            <div style={{ textAlign: 'center', color: c.muted, fontSize: 13.5, padding: '26px 12px' }}>Choisissez un client pour voir ses véhicules.</div>
          ) : (
            <>
              <div style={{ position: 'relative', marginBottom: 12 }}>
                <Search size={16} color={c.muted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input value={q} onChange={(e) => setQ(e.target.value.toUpperCase())} placeholder="Rechercher une immatriculation…" style={{ ...fieldStyle, paddingLeft: 36, textTransform: 'uppercase', letterSpacing: '0.04em' }} />
                {q && <button onClick={() => setQ('')} aria-label="Effacer" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 'none', background: c.paper, borderRadius: 8, padding: 5, display: 'flex' }}><X size={15} color={c.muted} /></button>}
              </div>
              {matches.length === 0 ? (
                <div style={{ textAlign: 'center', color: c.muted, fontSize: 13.5, padding: '30px 12px', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>{q ? `Aucun véhicule ne correspond à « ${q} ».` : 'Aucun véhicule dans ce parc.'}</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {matches.map((v) => {
                    const np = pneus.filter((p) => p.vehiculeId === v.id).length;
                    return (
                      <button key={v.id} onClick={() => setSelVeh(v.id)} style={{ display: 'flex', alignItems: 'center', gap: 13, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 14, padding: '14px 15px', textAlign: 'left', width: '100%' }}>
                        <div style={{ width: 44, height: 44, borderRadius: 11, background: c.asphalt, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><VehiculeIcon type={v.vtype} size={26} /></div>
                        <div style={{ flex: 1, minWidth: 0 }}><Plate value={v.immat} /><div style={{ fontSize: 12.5, color: c.muted, marginTop: 5 }}>{v.vtype}{np > 0 ? ` · ${np} pneu${np > 1 ? 's' : ''}` : ''}</div></div>
                        <ChevronRight size={18} color={c.muted} style={{ flexShrink: 0 }} />
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

/* Calendrier mensuel */
function MonthCal({ value, onMonth, sel, onSel, marks }) {
  const y = value.getFullYear(), m = value.getMonth();
  const startOffset = (new Date(y, m, 1).getDay() + 6) % 7;
  const nb = new Date(y, m + 1, 0).getDate();
  const today = todayISO();
  const ds = (d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= nb; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const navBtn = { border: `1px solid ${c.line}`, background: c.surface, borderRadius: 9, padding: '6px 9px', display: 'flex', color: c.muted };
  return (
    <div style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 14, padding: 12, marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <button onClick={() => onMonth(-1)} aria-label="Mois précédent" style={navBtn}><ChevronLeft size={18} /></button>
        <div style={{ fontSize: 14.5, fontWeight: 800, color: c.ink, textTransform: 'capitalize' }}>{value.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</div>
        <button onClick={() => onMonth(1)} aria-label="Mois suivant" style={navBtn}><ChevronRight size={18} /></button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3, marginBottom: 4 }}>
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((w, i) => <div key={i} style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 700, color: c.muted }}>{w}</div>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3 }}>
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const str = ds(d);
          const mk = marks(str);
          const isSel = sel === str;
          const isToday = str === today;
          return (
            <button key={i} onClick={() => onSel(str)} style={{
              position: 'relative', aspectRatio: '1', borderRadius: 9, padding: 0,
              border: isSel ? `2px solid ${c.amber}` : (mk.conge ? `1px solid ${c.red}` : '1px solid transparent'),
              background: mk.conge ? c.redSoft : (isToday ? c.paper : 'transparent'),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
              color: mk.conge ? c.red : c.ink, fontWeight: isToday ? 800 : 600, fontSize: 13,
            }}>
              {d}
              {mk.statuts.length > 0 && <div style={{ display: 'flex', gap: 2, position: 'absolute', bottom: 4 }}>{mk.statuts.slice(0, 3).map((st, k) => <span key={k} style={{ width: 5, height: 5, borderRadius: 999, background: (RDV_STATUT[st] || {}).dot || c.muted }} />)}</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* Formulaire rendez-vous — avec picker client si clients fourni (admin) */
function RdvForm({ clients, defaultDate, conges = [], onClose, onSave }) {
  const [clientId, setClientId] = useState('');
  const [date, setDate] = useState(defaultDate || todayISO());
  const [moment, setMoment] = useState('journee');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const estAdmin = Array.isArray(clients);
  const conge = estConge(date, conges);
  const passe = !estAdmin && date && date < todayISO();
  const valid = date && (!estAdmin || clientId) && !conge && !passe;
  const save = async () => {
    if (!valid) return;
    setBusy(true);
    await onSave({ clientId: estAdmin ? clientId : undefined, date, moment, note: note.trim() });
    setBusy(false);
    onClose();
  };
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 80 }}>
      <div onClick={(e) => e.stopPropagation()} className="pop" style={{ width: '100%', maxWidth: 452, background: c.surface, borderRadius: '18px 18px 0 0', padding: '18px 18px 24px', maxHeight: '92dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: c.ink }}>{estAdmin ? 'Nouveau rendez-vous' : 'Demander une prise en charge'}</div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: c.paper, borderRadius: 9, padding: 7, display: 'flex' }}><X size={17} color={c.muted} /></button>
        </div>
        {estAdmin && (
          <>
            <label style={labelStyle}>Client</label>
            <select value={clientId} onChange={(e) => setClientId(e.target.value)} style={{ ...fieldStyle, marginBottom: 13 }}>
              <option value="">Choisir un client…</option>
              {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.company} — {cl.name}</option>)}
            </select>
          </>
        )}
        <label style={labelStyle}>Date</label>
        <input type="date" value={date} min={estAdmin ? undefined : todayISO()} onChange={(e) => setDate(e.target.value)} style={{ ...fieldStyle, marginBottom: (conge || passe) ? 8 : 13 }} />
        {passe && <div style={{ display: 'flex', gap: 7, background: c.redSoft, border: `1px solid ${c.red}`, borderRadius: 10, padding: '9px 11px', fontSize: 12.5, color: c.red, fontWeight: 600, marginBottom: 13 }}><AlertTriangle size={15} style={{ flexShrink: 0 }} /> Impossible de demander une date déjà passée.</div>}
        {conge && !passe && <div style={{ display: 'flex', gap: 7, background: c.redSoft, border: `1px solid ${c.red}`, borderRadius: 10, padding: '9px 11px', fontSize: 12.5, color: c.red, fontWeight: 600, marginBottom: 13 }}><CalendarX size={15} style={{ flexShrink: 0 }} /> Guido est indisponible ce jour-là, choisissez une autre date.</div>}
        <label style={labelStyle}>Moment</label>
        <div style={{ ...chipRow, marginBottom: 14 }}>
          {MOMENTS.map(([v, lab]) => { const on = moment === v; return <button key={v} onClick={() => setMoment(v)} style={{ border: `1.5px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.muted, borderRadius: 999, padding: '7px 14px', fontSize: 13, fontWeight: 700 }}>{lab}</button>; })}
        </div>
        <label style={labelStyle}>Note (facultatif)</label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder={estAdmin ? 'Précisions…' : 'Ce que vous souhaitez (véhicules, besoin…)'} style={{ ...fieldStyle, marginBottom: 18, resize: 'vertical', lineHeight: 1.4 }} />
        <button onClick={save} disabled={!valid || busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: (!valid || busy) ? c.line : c.amber, color: (!valid || busy) ? c.muted : '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}><Check size={17} /> {busy ? 'Envoi…' : (estAdmin ? 'Planifier' : 'Envoyer la demande')}</button>
      </div>
    </div>
  );
}

/* Formulaire congés (période bloquée) */
function CongeForm({ onClose, onSave }) {
  const [debut, setDebut] = useState(todayISO());
  const [fin, setFin] = useState(todayISO());
  const [type, setType] = useState('conges');
  const [motif, setMotif] = useState('');
  const [busy, setBusy] = useState(false);
  const valid = debut && fin && fin >= debut;
  const save = async () => { if (!valid) return; setBusy(true); await onSave({ debut, fin, type, motif: motif.trim() }); setBusy(false); onClose(); };
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 80 }}>
      <div onClick={(e) => e.stopPropagation()} className="pop" style={{ width: '100%', maxWidth: 452, background: c.surface, borderRadius: '18px 18px 0 0', padding: '18px 18px 24px', maxHeight: '92dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: c.ink }}>Bloquer une période</div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: c.paper, borderRadius: 9, padding: 7, display: 'flex' }}><X size={17} color={c.muted} /></button>
        </div>
        <label style={labelStyle}>Motif</label>
        <div style={{ ...chipRow, marginBottom: 14 }}>
          {INDISPO_TYPES.map(([v, lab]) => { const on = type === v; return <button key={v} onClick={() => setType(v)} style={{ border: `1.5px solid ${on ? c.red : c.line}`, background: on ? c.redSoft : c.surface, color: on ? c.red : c.muted, borderRadius: 999, padding: '7px 14px', fontSize: 13, fontWeight: 700 }}>{lab}</button>; })}
        </div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 13 }}>
          <div style={{ flex: 1 }}><label style={labelStyle}>Du</label><input type="date" value={debut} onChange={(e) => { setDebut(e.target.value); if (fin < e.target.value) setFin(e.target.value); }} style={fieldStyle} /></div>
          <div style={{ flex: 1 }}><label style={labelStyle}>Au</label><input type="date" value={fin} min={debut} onChange={(e) => setFin(e.target.value)} style={fieldStyle} /></div>
        </div>
        {type === 'autre' && (<>
          <label style={labelStyle}>Précision (facultatif)</label>
          <input value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Ex. salon, rendez-vous perso…" style={{ ...fieldStyle, marginBottom: 18 }} />
        </>)}
        {type !== 'autre' && <div style={{ height: 4 }} />}
        <button onClick={save} disabled={!valid || busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: (!valid || busy) ? c.line : c.red, color: (!valid || busy) ? c.muted : '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 14 }}><CalendarX size={17} /> {busy ? 'Enregistrement…' : 'Bloquer cette période'}</button>
      </div>
    </div>
  );
}

/* Planning côté admin */
function PlanningAdmin({ accounts = [], parcClients = [], rdv = [], conges = [], onRdvAdd, onRdvStatut, onRdvDelete, onCongeAdd, onCongeDelete }) {
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [sel, setSel] = useState(todayISO());
  const [modal, setModal] = useState(null);
  const clients = accounts.filter((a) => a.type === 'client' && parcClients.includes(a.id)).sort((a, b) => (a.company || '').localeCompare(b.company || ''));
  const nomClient = (id) => { const a = accounts.find((x) => x.id === id); return a ? a.company : '—'; };
  const marks = (str) => { const items = rdv.filter((r) => r.date === str); return { statuts: items.map((r) => r.statut), conge: estConge(str, conges) }; };
  const demandes = rdv.filter((r) => r.statut === 'demande').sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const duJour = rdv.filter((r) => r.date === sel).sort((a, b) => (a.moment || '').localeCompare(b.moment || ''));
  const congeDuJour = conges.filter((cg) => sel >= cg.debut && sel <= cg.fin);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Planning</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setModal('rdv')} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: c.amber, color: '#fff', borderRadius: 10, padding: '9px 13px', fontSize: 13, fontWeight: 700 }}><Plus size={16} /> Rendez-vous</button>
          <button onClick={() => setModal('conge')} style={{ display: 'flex', alignItems: 'center', gap: 6, border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 10, padding: '9px 13px', fontSize: 13, fontWeight: 700 }}><CalendarX size={16} /> Bloquer</button>
        </div>
      </div>

      {demandes.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: c.amberDark, marginBottom: 9, display: 'flex', alignItems: 'center', gap: 6 }}><Bell size={15} /> Demandes à valider ({demandes.length})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {demandes.map((r) => (
              <div key={r.id} style={{ background: c.amberSoft, border: `1px solid ${c.hazard}`, borderRadius: 12, padding: '11px 13px' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: c.ink }}>{nomClient(r.clientId)}</div>
                <div style={{ fontSize: 12.5, color: c.muted, marginTop: 2 }}>{fmtDateFr(r.date)} · {MOMENT_LABEL[r.moment] || ''}</div>
                {r.note && <div style={{ fontSize: 12.5, color: c.ink, marginTop: 5 }}>{r.note}</div>}
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button onClick={() => onRdvStatut(r.id, 'confirme')} style={{ flex: 1, border: 'none', background: c.green, color: '#fff', borderRadius: 9, padding: '8px', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}><Check size={15} /> Confirmer</button>
                  <button onClick={() => onRdvStatut(r.id, 'refuse')} style={{ flex: 1, border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '8px', fontSize: 13, fontWeight: 700 }}>Refuser</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <MonthCal value={month} onMonth={(d) => setMonth(new Date(month.getFullYear(), month.getMonth() + d, 1))} sel={sel} onSel={setSel} marks={marks} />

      <div style={{ fontSize: 13.5, fontWeight: 800, color: c.ink, marginBottom: 10 }}>{fmtDateFr(sel)}</div>
      {congeDuJour.map((cg) => <div key={cg.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: c.redSoft, border: `1px solid ${c.red}`, borderRadius: 11, padding: '10px 12px', marginBottom: 8 }}><CalendarX size={15} color={c.red} /><div style={{ flex: 1, fontSize: 13, color: c.red, fontWeight: 700 }}>{INDISPO_LABEL[cg.type] || 'Congés'}{cg.motif ? ` — ${cg.motif}` : ''} <span style={{ fontWeight: 500 }}>({fmtDateFr(cg.debut)} → {fmtDateFr(cg.fin)})</span></div><button onClick={() => onCongeDelete(cg.id)} aria-label="Supprimer" style={{ border: 'none', background: 'transparent', color: c.red, display: 'flex' }}><Trash2 size={15} /></button></div>)}
      {duJour.length === 0 && congeDuJour.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 13.5, padding: '22px 12px', background: c.surface, borderRadius: 12, border: `1px dashed ${c.line}` }}>Aucun rendez-vous ce jour.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {duJour.map((r) => { const st = RDV_STATUT[r.statut] || RDV_STATUT.confirme; return (
            <div key={r.id} style={{ display: 'flex', gap: 11, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, padding: '11px 13px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: c.ink }}>{nomClient(r.clientId)}</span>
                  <span style={{ background: st.bg, color: st.fg, borderRadius: 999, padding: '2px 9px', fontSize: 11.5, fontWeight: 700 }}>{st.label}</span>
                </div>
                <div style={{ fontSize: 12.5, color: c.muted, marginTop: 3 }}>{MOMENT_LABEL[r.moment] || ''}{r.origine === 'client' ? ' · demandé par le client' : ''}</div>
                {r.note && <div style={{ fontSize: 12.5, color: c.ink, marginTop: 5 }}>{r.note}</div>}
                {r.statut === 'demande' && <div style={{ display: 'flex', gap: 8, marginTop: 9 }}><button onClick={() => onRdvStatut(r.id, 'confirme')} style={{ border: 'none', background: c.green, color: '#fff', borderRadius: 8, padding: '6px 11px', fontSize: 12.5, fontWeight: 700 }}>Confirmer</button><button onClick={() => onRdvStatut(r.id, 'refuse')} style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 8, padding: '6px 11px', fontSize: 12.5, fontWeight: 700 }}>Refuser</button></div>}
              </div>
              <button onClick={() => onRdvDelete(r.id)} aria-label="Supprimer" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '7px 9px', display: 'flex', alignItems: 'center', alignSelf: 'flex-start', flexShrink: 0 }}><Trash2 size={14} /></button>
            </div>
          ); })}
        </div>
      )}

      {modal === 'rdv' && <RdvForm clients={clients} defaultDate={sel} conges={conges} onClose={() => setModal(null)} onSave={onRdvAdd} />}
      {modal === 'conge' && <CongeForm onClose={() => setModal(null)} onSave={onCongeAdd} />}
    </div>
  );
}

/* Planning côté client */
function PlanningClient({ rdv = [], conges = [], onRequest, onCancel }) {
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [sel, setSel] = useState(todayISO());
  const [open, setOpen] = useState(false);
  const marks = (str) => { const items = rdv.filter((r) => r.date === str); return { statuts: items.map((r) => r.statut), conge: estConge(str, conges) }; };
  const duJour = rdv.filter((r) => r.date === sel).sort((a, b) => (a.moment || '').localeCompare(b.moment || ''));
  const congeDuJour = conges.filter((cg) => sel >= cg.debut && sel <= cg.fin);
  const aVenir = rdv.filter((r) => r.date >= todayISO() && r.statut !== 'refuse').sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: c.ink }}>Planning</h1>
      <p style={{ margin: '0 0 16px', fontSize: 13.5, color: c.muted }}>Vos prises en charge et les disponibilités de Guido.</p>
      <button onClick={() => setOpen(true)} style={{ width: '100%', padding: '12px', borderRadius: 12, border: 'none', background: c.amber, color: '#fff', fontSize: 14.5, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 }}><Plus size={17} /> Demander une prise en charge</button>

      <MonthCal value={month} onMonth={(d) => setMonth(new Date(month.getFullYear(), month.getMonth() + d, 1))} sel={sel} onSel={setSel} marks={marks} />

      <div style={{ fontSize: 13.5, fontWeight: 800, color: c.ink, marginBottom: 10 }}>{fmtDateFr(sel)}</div>
      {congeDuJour.map((cg) => <div key={cg.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: c.redSoft, border: `1px solid ${c.red}`, borderRadius: 11, padding: '10px 12px', marginBottom: 8, fontSize: 13, color: c.red, fontWeight: 700 }}><CalendarX size={15} /> {indispoText(cg)}</div>)}
      {duJour.length === 0 && congeDuJour.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 13.5, padding: '22px 12px', background: c.surface, borderRadius: 12, border: `1px dashed ${c.line}`, marginBottom: 18 }}>Aucun rendez-vous ce jour.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
          {duJour.map((r) => { const st = RDV_STATUT[r.statut] || RDV_STATUT.confirme; return (
            <div key={r.id} style={{ display: 'flex', gap: 11, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, padding: '11px 13px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: c.ink }}>{MOMENT_LABEL[r.moment] || ''}</span>
                  <span style={{ background: st.bg, color: st.fg, borderRadius: 999, padding: '2px 9px', fontSize: 11.5, fontWeight: 700 }}>{st.label}</span>
                </div>
                {r.note && <div style={{ fontSize: 12.5, color: c.ink, marginTop: 5 }}>{r.note}</div>}
              </div>
              {r.statut === 'demande' && <button onClick={() => onCancel(r.id)} aria-label="Annuler" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '7px 9px', display: 'flex', alignItems: 'center', alignSelf: 'flex-start', flexShrink: 0 }}><Trash2 size={14} /></button>}
            </div>
          ); })}
        </div>
      )}

      {aVenir.length > 0 && (
        <>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: c.muted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>Mes prochains rendez-vous</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {aVenir.slice(0, 8).map((r) => { const st = RDV_STATUT[r.statut] || RDV_STATUT.confirme; return (
              <button key={r.id} onClick={() => { setSel(r.date); setMonth(new Date(Number(r.date.slice(0, 4)), Number(r.date.slice(5, 7)) - 1, 1)); }} style={{ display: 'flex', alignItems: 'center', gap: 11, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, padding: '11px 13px', textAlign: 'left', width: '100%' }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: c.paper, color: c.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Calendar size={18} /></div>
                <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: c.ink }}>{fmtDateFr(r.date)}</div><div style={{ fontSize: 12, color: c.muted, marginTop: 2 }}>{MOMENT_LABEL[r.moment] || ''}</div></div>
                <span style={{ background: st.bg, color: st.fg, borderRadius: 999, padding: '2px 9px', fontSize: 11.5, fontWeight: 700 }}>{st.label}</span>
              </button>
            ); })}
          </div>
        </>
      )}

      {open && <RdvForm defaultDate={sel} conges={conges} onClose={() => setOpen(false)} onSave={onRequest} />}
    </div>
  );
}

function FieldShell({ user, children, onLogout, contact, organisation, factures = [], onFactureOpen, devis = [], onDevisPDF, onDevisRepondre, parcAutorise = false, vehicules = [], pneusVeh = [], interventions = [], rdv = [], conges = [], onRdvRequest, onRdvCancel, delegations = [], onPneuSave, onPneuDelete, onIntervAdd, onIntervDelete }) {
  const [view, setView] = useState('main');
  const [pwd, setPwd] = useState(false);
  const isClient = user.type === 'client';
  const prestaParc = !isClient && delegations.length > 0;
  const navItems = [
    { k: 'main', label: 'Accueil', Icon: LayoutDashboard },
    ...(isClient ? [{ k: 'devis', label: 'Devis', Icon: ScrollText }] : []),
    ...(isClient ? [{ k: 'factures', label: 'Factures', Icon: FileText }] : []),
    ...(isClient && parcAutorise ? [{ k: 'parc', label: 'Mon parc', Icon: Truck }] : []),
    ...(isClient && parcAutorise ? [{ k: 'planning', label: 'Planning', Icon: Calendar }] : []),
    ...(prestaParc ? [{ k: 'parc', label: 'Suivi de parc', Icon: Truck }] : []),
    { k: 'contact', label: 'Contact', Icon: Mail },
  ];
  return (
    <div className="field-root">
      <div className="field-frame">
        <header style={{ background: c.asphalt, color: '#fff', padding: '14px 18px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img src="/logo-emblem.png" alt="Guido" style={{ width: 34, height: 34, objectFit: 'contain' }} />
              <div><div style={{ fontSize: 15, fontWeight: 800, lineHeight: 1 }}>Guido</div><div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.55)', marginTop: 3 }}>{user.company} · <span style={{ textTransform: 'capitalize' }}>{user.type}</span></div></div>
              <OrgIdentite organisation={organisation} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <LangSelect dark />
              <button onClick={forceRefresh} aria-label="Rafraîchir" style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 10px', fontSize: 12.5, fontWeight: 600 }}><RefreshCw size={14} /></button>
              <button onClick={() => setPwd(true)} aria-label="Mon compte" style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 10px', fontSize: 12.5, fontWeight: 600 }}><KeyRound size={14} /></button>
              <button onClick={onLogout} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 11px', fontSize: 12.5, fontWeight: 600 }}><LogOut size={14} /> Quitter</button>
            </div>
          </div>
          <div style={{ height: 5, marginLeft: -18, marginRight: -18, background: `repeating-linear-gradient(45deg, ${c.hazard} 0 14px, ${c.ink} 14px 28px)` }} />
        </header>
        <div className="field-body">
          <main className="field-main">{view === 'main' ? children : view === 'devis' ? <DevisClient devis={devis} onPDF={onDevisPDF} onRepondre={onDevisRepondre} /> : view === 'factures' ? <FacturesClient factures={factures} onOpen={onFactureOpen} /> : view === 'parc' ? (isClient ? <ParcClient vehicules={vehicules} pneus={pneusVeh} interventions={interventions} clientNom={user.company} /> : <ParcPrestataire vehicules={vehicules} pneus={pneusVeh} interventions={interventions} delegations={delegations} onSaveTyre={onPneuSave} onDeleteTyre={onPneuDelete} onAddInterv={onIntervAdd} onDeleteInterv={onIntervDelete} />) : view === 'planning' ? <PlanningClient rdv={rdv} conges={conges} onRequest={onRdvRequest} onCancel={onRdvCancel} /> : <ContactView contact={contact} />}</main>
          <nav className="field-nav">
            {navItems.map((t) => {
              const on = view === t.k;
              return (
                <button key={t.k} onClick={() => setView(t.k)} className={`fnav-btn${on ? ' on' : ''}`}>
                  <t.Icon size={20} /> {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
      {pwd && <PasswordModal onClose={() => setPwd(false)} />}
    </div>
  );
}

/* ================================================================== */
/*  ADMIN                                                             */
/* ================================================================== */
const rowBtn = (color) => ({ flex: 1, border: 'none', borderRight: `1px solid ${c.line}`, background: 'transparent', color, padding: '11px 4px', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 });

function PneusModal({ client, stock, authorizedIds, onToggle, onClose }) {
  const [sel, setSel] = useState(new Set(authorizedIds));
  const toggle = (id) => {
    const next = new Set(sel);
    const has = next.has(id);
    if (has) next.delete(id); else next.add(id);
    setSel(next);
    onToggle(client.id, id, !has);
  };
  const refs = [...stock].sort((a, b) => a.dimension.localeCompare(b.dimension));
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 }}>
      <div className="pop" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 460, background: c.surface, borderRadius: 18, padding: 22, maxHeight: '90dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><Package size={19} color={c.amber} /><h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: c.ink }}>Pneus autorisés</h2></div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: 'transparent', color: c.muted }}><X size={20} /></button>
        </div>
        <div style={{ fontSize: 13, color: c.muted, marginBottom: 16 }}>Cochez les références que <b style={{ color: c.ink }}>{client.company}</b> peut commander.</div>
        {refs.length === 0 && <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '24px 0' }}>Aucune référence en stock. Ajoutez-en dans l'onglet Stock.</div>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {refs.map((s) => {
            const on = sel.has(s.id);
            return (
              <button key={s.id} onClick={() => toggle(s.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', padding: '11px 13px', borderRadius: 11, border: `1.5px solid ${on ? c.amber : c.line}`, background: on ? c.amberSoft : c.surface }}>
                <div style={{ width: 22, height: 22, borderRadius: 6, border: `1.5px solid ${on ? c.amber : c.line}`, background: on ? c.amber : c.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{on && <Check size={15} color="#fff" />}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="num" style={{ fontSize: 14, fontWeight: 800, color: c.ink }}>{s.dimension}</div>
                  <div style={{ fontSize: 12, color: c.muted }}>{s.marque || 'Sans marque'} · {s.etat === 'neuf' ? 'Neuf' : 'Occasion'}{s.prix != null ? ` · ${s.prix} €` : ''} · {s.quantite} en stock</div>
                </div>
              </button>
            );
          })}
        </div>
        <button onClick={onClose} style={{ marginTop: 18, width: '100%', padding: '12px', borderRadius: 12, border: 'none', background: c.ink, color: '#fff', fontSize: 15, fontWeight: 800 }}>Terminé</button>
      </div>
    </div>
  );
}

function ChampsModal({ client, champs, onSave, onClose }) {
  const [liste, setListe] = useState(champs && champs.length ? champs : []);
  const [busy, setBusy] = useState(false);
  // Nouveau champ en cours de création
  const [label, setLabel] = useState('');
  const [ftype, setFtype] = useState('texte');
  const [oblig, setOblig] = useState(false);
  const [optionsTxt, setOptionsTxt] = useState('');

  const ajouter = () => {
    if (!label.trim()) return;
    const champ = {
      id: 'c' + Date.now(),
      label: label.trim(),
      type: ftype,
      obligatoire: oblig,
      options: ftype === 'liste' ? optionsTxt.split(',').map((o) => o.trim()).filter(Boolean) : [],
    };
    if (ftype === 'liste' && champ.options.length === 0) return;
    setListe([...liste, champ]);
    setLabel(''); setFtype('texte'); setOblig(false); setOptionsTxt('');
  };
  const retirer = (id) => setListe(liste.filter((c2) => c2.id !== id));
  const enregistrer = async () => { setBusy(true); await onSave(client.id, liste); setBusy(false); onClose(); };

  const typeLabel = { texte: 'Texte libre', liste: 'Liste de choix', oui_non: 'Oui / Non' };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 }}>
      <div className="pop" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 480, background: c.surface, borderRadius: 18, padding: 22, maxHeight: '90dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><ClipboardList size={19} color={c.amber} /><h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: c.ink }}>Champs personnalisés</h2></div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: 'transparent', color: c.muted }}><X size={20} /></button>
        </div>
        <div style={{ fontSize: 13, color: c.muted, marginBottom: 16 }}>Champs supplémentaires affichés dans le formulaire de <b style={{ color: c.ink }}>{client.company}</b>.</div>

        {liste.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
            {liste.map((ch) => (
              <div key={ch.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: c.paper, borderRadius: 11, padding: '10px 12px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: c.ink }}>{ch.label}{ch.obligatoire && <span style={{ color: c.red }}> *</span>}</div>
                  <div style={{ fontSize: 12, color: c.muted }}>{typeLabel[ch.type]}{ch.type === 'liste' && ch.options?.length ? ` : ${ch.options.join(', ')}` : ''}</div>
                </div>
                <button onClick={() => retirer(ch.id)} aria-label="Retirer" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '7px 9px' }}><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        )}

        <div style={{ background: c.paper, borderRadius: 12, padding: 14, marginBottom: 16 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: c.ink, marginBottom: 11 }}>Ajouter un champ</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div><label style={labelStyle}>Libellé du champ</label><input style={fieldStyle} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Ex. N° de commande" /></div>
            <div><label style={labelStyle}>Type</label>
              <div style={{ display: 'flex', gap: 6 }}>
                {[{ k: 'texte', l: 'Texte' }, { k: 'liste', l: 'Liste' }, { k: 'oui_non', l: 'Oui/Non' }].map((t) => { const on = ftype === t.k; return <button key={t.k} onClick={() => setFtype(t.k)} style={{ flex: 1, padding: '9px', borderRadius: 9, fontSize: 13, fontWeight: 700, border: `1.5px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.ink }}>{t.l}</button>; })}
              </div></div>
            {ftype === 'liste' && (
              <div><label style={labelStyle}>Options (séparées par une virgule)</label><input style={fieldStyle} value={optionsTxt} onChange={(e) => setOptionsTxt(e.target.value)} placeholder="Ex. Tracteur, Porteur, Remorque" /></div>
            )}
            <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13.5, color: c.ink, cursor: 'pointer' }}>
              <input type="checkbox" checked={oblig} onChange={(e) => setOblig(e.target.checked)} style={{ width: 17, height: 17, accentColor: c.amber }} /> Champ obligatoire
            </label>
            <button onClick={ajouter} disabled={!label.trim()} style={{ width: '100%', padding: '10px', borderRadius: 10, border: 'none', background: label.trim() ? c.amber : c.line, color: label.trim() ? '#fff' : c.muted, fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Plus size={16} /> Ajouter ce champ</button>
          </div>
        </div>

        <button onClick={enregistrer} disabled={busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: busy ? c.line : c.ink, color: busy ? c.muted : '#fff', fontSize: 15, fontWeight: 800 }}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </div>
  );
}

function AccountCard({ a, inviteLink, onCopy, onStatus, onDelete, onManagePneus, nbPneus, onRegenLink, onManageChamps, nbChamps, parcActif, onToggleParc }) {
  const [regen, setRegen] = useState(false);
  const doRegen = async () => { setRegen(true); await onRegenLink(a); setRegen(false); };
  return (
    <div style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 15, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 15px' }}>
        <div style={{ width: 40, height: 40, borderRadius: 11, background: a.type === 'client' ? c.blueSoft : c.amberSoft, color: a.type === 'client' ? c.blue : c.amberDark, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>{initials(a.name)}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: c.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.name}</div>
          <div style={{ fontSize: 12.5, color: c.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.company} · {a.email}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}><Badge meta={STATUS_META[a.status]} dot /><Badge meta={TYPE_META[a.type]} /></div>
      </div>
      {a.status === 'invite' && a.type === 'client' && (a.siret || a.adresse || a.phone) && (
        <div style={{ borderTop: `1px solid ${c.line}`, padding: '10px 15px', background: c.paper, fontSize: 12.5, color: c.muted, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {(a.prenom || a.name) && <div>Contact : <b style={{ color: c.ink }}>{[a.prenom, a.name].filter(Boolean).join(' ')}</b></div>}
          {a.phone && <div>Tél : <span className="num" style={{ color: c.ink }}>{a.phone}</span></div>}
          {a.siret && <div>SIRET : <span className="num" style={{ color: c.ink }}>{a.siret}</span></div>}
          {a.adresse && <div>Adresse : <span style={{ color: c.ink }}>{a.adresse}</span></div>}
        </div>
      )}
      {inviteLink && (
        <div className="pop" style={{ borderTop: `1px solid ${c.line}`, padding: '11px 15px', background: c.paper }}>
          <div style={{ fontSize: 11.5, color: c.muted, marginBottom: 6, fontWeight: 700 }}>LIEN D'INVITATION (à envoyer à la personne)</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input readOnly value={inviteLink} onFocus={(e) => e.target.select()} style={{ ...fieldStyle, fontSize: 12.5, padding: '9px 10px' }} />
            <button onClick={() => onCopy(inviteLink)} style={{ flexShrink: 0, border: 'none', background: c.ink, color: '#fff', borderRadius: 11, padding: '0 14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}><Copy size={15} /> Copier</button>
          </div>
        </div>
      )}
      {a.status === 'invite' && !inviteLink && (
        <button onClick={doRegen} disabled={regen} style={{ width: '100%', borderTop: `1px solid ${c.line}`, border: 'none', borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: c.line, background: c.paper, color: c.amberDark, padding: '11px', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          <KeyRound size={16} /> {regen ? 'Génération…' : "Revoir le lien d'invitation"}
        </button>
      )}
      {a.type === 'client' && (
        <button onClick={() => onManagePneus(a)} style={{ width: '100%', borderTop: `1px solid ${c.line}`, border: 'none', borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: c.line, background: c.paper, color: c.blue, padding: '11px', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          <Package size={16} /> Pneus autorisés{nbPneus ? ` (${nbPneus})` : ''}
        </button>
      )}
      {a.type === 'client' && (
        <button onClick={() => onManageChamps(a)} style={{ width: '100%', borderTop: `1px solid ${c.line}`, border: 'none', borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: c.line, background: c.paper, color: c.amberDark, padding: '11px', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          <ClipboardList size={16} /> Champs du formulaire{nbChamps ? ` (${nbChamps})` : ''}
        </button>
      )}
      {a.type === 'client' && (
        <button onClick={() => onToggleParc(a, !parcActif)} style={{ width: '100%', borderTop: `1px solid ${c.line}`, border: 'none', borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: c.line, background: parcActif ? c.greenSoft : c.paper, color: parcActif ? c.green : c.muted, padding: '11px', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          <Truck size={16} /> Suivi de parc {parcActif ? '· activé ✓' : '· désactivé'}
        </button>
      )}
      <div style={{ borderTop: `1px solid ${c.line}`, display: 'flex' }}>
        {a.status === 'actif' && <button onClick={() => onStatus(a.id, 'suspendu')} style={rowBtn(c.muted)}><Power size={15} /> Suspendre</button>}
        {a.status !== 'actif' && <button onClick={() => onStatus(a.id, 'actif')} style={rowBtn(c.green)}><Power size={15} /> Activer</button>}
        <button onClick={() => onDelete(a.id)} style={{ ...rowBtn(c.red), borderRight: 'none' }}><Trash2 size={15} /> Supprimer</button>
      </div>
    </div>
  );
}

function CreateModal({ onClose, onCreate }) {
  const [type, setType] = useState('prestataire');
  const [name, setName] = useState(''); const [company, setCompany] = useState('');
  const [phone, setPhone] = useState(''); const [email, setEmail] = useState(''); const [zone, setZone] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const valid = name.trim() && company.trim() && email.trim();

  const submit = async () => {
    setBusy(true); setErr('');
    const res = await onCreate({ type, name: name.trim(), company: company.trim(), phone: phone.trim(), email: email.trim(), zone: type === 'prestataire' ? zone.trim() : '' });
    setBusy(false);
    if (res?.error) setErr(res.error); else onClose();
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,24,30,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 }}>
      <div className="pop" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 440, background: c.surface, borderRadius: 18, padding: 22, maxHeight: '90dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><UserPlus size={19} color={c.amber} /><h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: c.ink }}>Nouveau compte</h2></div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: 'transparent', color: c.muted }}><X size={20} /></button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          <div><label style={labelStyle}>Type de compte</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['client', 'prestataire'].map((t) => { const on = type === t; return <button key={t} onClick={() => setType(t)} style={{ flex: 1, padding: '11px', borderRadius: 11, fontSize: 14, fontWeight: 700, textTransform: 'capitalize', border: `1.5px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.ink }}>{t}</button>; })}
            </div></div>
          <div><label style={labelStyle}>Nom du contact</label><input style={fieldStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Karim Bensaïd" /></div>
          <div><label style={labelStyle}>Société</label><input style={fieldStyle} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Ex. Dépannage Martin" /></div>
          <div><label style={labelStyle}>E-mail (sert d'identifiant de connexion)</label><input type="email" style={fieldStyle} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@societe.fr" /></div>
          <div><label style={labelStyle}>Téléphone (optionnel)</label><input type="tel" style={fieldStyle} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="06 12 34 56 78" /></div>
          {type === 'prestataire' && <div><label style={labelStyle}>Zone d'intervention (optionnel)</label><input style={fieldStyle} value={zone} onChange={(e) => setZone(e.target.value)} placeholder="Ex. Île-de-France" /></div>}
          {err && <div style={{ color: c.red, fontSize: 13 }}>{err}</div>}
          <button onClick={submit} disabled={!valid || busy} style={{ marginTop: 4, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: valid && !busy ? c.amber : c.line, color: valid && !busy ? '#fff' : c.muted, fontSize: 15, fontWeight: 800 }}>{busy ? 'Création…' : 'Créer le compte et générer le lien'}</button>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ accounts, missions, stock = [], goMissions, goAccounts, goStock }) {
  const aAssigner = missions.filter((m) => m.status === 'envoyee').length;
  const clients = accounts.filter((a) => a.type === 'client' && a.status === 'actif').length;
  const prests = accounts.filter((a) => a.type === 'prestataire' && a.status === 'actif').length;
  const aRecommander = stock.filter(stockBas).length;
  const cards = [
    { label: 'Missions à assigner', value: aAssigner, color: aAssigner ? c.red : c.ink, onClick: goMissions },
    { label: 'Pneus à recommander', value: aRecommander, color: aRecommander ? c.red : c.ink, onClick: goStock },
    { label: 'Clients actifs', value: clients, color: c.blue },
    { label: 'Prestataires actifs', value: prests, color: c.amber },
    { label: 'Comptes au total', value: accounts.length, color: c.ink, onClick: goAccounts },
  ];
  return (
    <div>
      <h1 style={{ margin: '0 0 18px', fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Tableau de bord</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
        {cards.map((card) => <div key={card.label} onClick={card.onClick} style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 15, padding: '16px 17px', cursor: card.onClick ? 'pointer' : 'default' }}><div className="num" style={{ fontSize: 30, fontWeight: 800, color: card.color, lineHeight: 1 }}>{card.value}</div><div style={{ fontSize: 12.5, color: c.muted, marginTop: 6 }}>{card.label}</div></div>)}
      </div>
    </div>
  );
}

function MissionAdminCard({ m, prestataires, onAssign, onTakeCharge, onDecline }) {
  const [sel, setSel] = useState(m.assignedTo || '');
  const canAssign = m.status === 'envoyee' || m.status === 'assignee';
  const dateStr = new Date(m.createdAt).toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return (
    <div style={{ background: c.surface, border: `1px solid ${m.status === 'envoyee' ? c.amber : c.line}`, borderRadius: 15, padding: 15 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10 }}><Plate value={m.immat} /><Pill status={m.status} /></div>
      {m.message && <NoteBox text={m.message} />}
      <div style={{ fontSize: 13, color: c.ink, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}><MapPin size={14} color={c.amber} /> {m.lieu}</div>
      <div style={{ fontSize: 12.5, color: c.muted, marginBottom: 2 }}>Client : <b style={{ color: c.ink }}>{m.clientCompany}</b> · <span className="num">{dateStr}</span></div>
      <div style={{ fontSize: 12.5, color: c.muted }}>{m.type} · {m.pos} · chauffeur <span className="num">{m.tel}</span></div>
      {m.fourniture && <div style={{ marginTop: 8 }}><FournitureTag v={m.fourniture} /></div>}
      {Array.isArray(m.champs) && m.champs.length > 0 && (
        <div style={{ marginTop: 10, background: c.paper, borderRadius: 10, padding: '9px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {m.champs.map((ch, i) => <div key={i} style={{ fontSize: 12.5, color: c.muted }}>{ch.label} : <b style={{ color: c.ink }}>{ch.valeur}</b></div>)}
        </div>
      )}
      {canAssign ? (
        <div style={{ marginTop: 12 }}>
          {m.status === 'assignee' && <div style={{ fontSize: 12.5, color: c.blue, marginBottom: 7 }}>Assignée à <b>{m.assignedName}</b> · en attente de validation</div>}
          <button onClick={() => onTakeCharge(m.id)} style={{ width: '100%', border: `1.5px solid ${c.amber}`, background: c.amberSoft, color: c.amberDark, borderRadius: 11, padding: '11px', fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginBottom: 10 }}><Flag size={16} /> Prendre en charge moi-même</button>
          <div style={{ fontSize: 11.5, color: c.muted, textAlign: 'center', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>ou répartir à un prestataire</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={sel} onChange={(e) => setSel(e.target.value)} style={{ ...fieldStyle, flex: 1 }}>
              <option value="">Choisir un prestataire…</option>
              {prestataires.map((p) => <option key={p.id} value={p.id}>{p.company}{p.zone ? ` — ${p.zone}` : ''}</option>)}
            </select>
            <button onClick={() => sel && onAssign(m.id, sel)} disabled={!sel || sel === m.assignedTo} style={{ flexShrink: 0, border: 'none', borderRadius: 11, padding: '0 16px', fontWeight: 700, fontSize: 14, background: (!sel || sel === m.assignedTo) ? c.line : c.amber, color: (!sel || sel === m.assignedTo) ? c.muted : '#fff' }}>{m.assignedTo ? 'Réassigner' : 'Assigner'}</button>
          </div>
          <button onClick={() => onDecline(m)} style={{ display: 'block', margin: '12px auto 0', border: 'none', background: 'transparent', color: c.red, fontSize: 12.5, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 2 }}>Décliner cette demande</button>
        </div>
      ) : m.status === 'declinee' ? (
        <div style={{ marginTop: 12, fontSize: 13, color: c.red, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <X size={15} color={c.red} /> Demande déclinée
        </div>
      ) : (
        <div style={{ marginTop: 12, fontSize: 13, color: c.muted, display: 'flex', alignItems: 'center', gap: 6 }}>
          <CheckCircle2 size={15} color={c.green} /> {m.status === 'terminee' ? 'Terminée par' : 'Prise en charge par'} <b style={{ color: c.green }}>{m.assignedName}</b>
        </div>
      )}
    </div>
  );
}

function AdminMissions({ missions, accounts, onAssign, onTakeCharge, stock = [], onDecline }) {
  const [filter, setFilter] = useState('all');
  const [clientFilter, setClientFilter] = useState('');
  const [periode, setPeriode] = useState('all');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const prestataires = accounts.filter((a) => a.type === 'prestataire' && a.status === 'actif');
  const clients = accounts.filter((a) => a.type === 'client').sort((a, b) => (a.company || '').localeCompare(b.company || ''));
  const filters = [{ k: 'all', label: 'Toutes' }, { k: 'todo', label: 'À assigner' }, { k: 'progress', label: 'En cours' }, { k: 'done', label: 'Terminées' }, { k: 'declined', label: 'Déclinées' }];
  const periodes = [{ k: 'all', label: 'Toute période' }, { k: 'today', label: "Aujourd'hui" }, { k: '7', label: '7 jours' }, { k: '30', label: '30 jours' }, { k: '90', label: '3 mois' }];

  const now = new Date();
  const bornePeriode = (m) => {
    if (dateDebut || dateFin) {
      const d = new Date(m.createdAt);
      if (dateDebut && d < new Date(dateDebut + 'T00:00:00')) return false;
      if (dateFin && d > new Date(dateFin + 'T23:59:59')) return false;
      return true;
    }
    if (periode === 'all') return true;
    if (periode === 'today') { const d = new Date(m.createdAt); return d.toDateString() === now.toDateString(); }
    const jours = parseInt(periode, 10);
    return m.createdAt >= now.getTime() - jours * 86400000;
  };

  const shown = missions.filter((m) => {
    if (clientFilter && m.clientId !== clientFilter) return false;
    if (!bornePeriode(m)) return false;
    if (filter === 'todo') return m.status === 'envoyee';
    if (filter === 'progress') return m.status === 'assignee' || m.status === 'prise_en_charge';
    if (filter === 'done') return m.status === 'terminee';
    if (filter === 'declined') return m.status === 'declinee';
    // Vue "Toutes" : on masque les déclinées (visibles via leur filtre dédié)
    return m.status !== 'declinee';
  }).sort((a, b) => b.createdAt - a.createdAt);
  const clientChoisi = clients.find((cl) => cl.id === clientFilter);
  const datesActives = dateDebut || dateFin;

  const exporter = () => {
    const entete = ['Date', 'Client', 'Lieu', 'Immatriculation', 'Type de pneu', 'Position', 'Fourniture', 'Pneu commandé', 'Prix (€)', 'Intervenant', 'Statut'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lignes = shown.map((m) => {
      const ref = m.stockId ? stock.find((s) => s.id === m.stockId) : null;
      const fourn = m.fourniture === 'guido' ? 'Commande Guido' : (m.fourniture === 'client' ? 'Client équipé' : '');
      const pneuCmd = m.fourniture === 'guido' ? m.type : '';
      const prix = m.fourniture === 'guido' && ref?.prix != null ? String(ref.prix).replace('.', ',') : '';
      return [
        new Date(m.createdAt).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        m.clientCompany, m.lieu, m.immat, m.type, m.pos, fourn, pneuCmd, prix,
        m.assignedName || '', STATUS_META[m.status]?.label || m.status,
      ].map(esc).join(';');
    });
    const csv = '\uFEFF' + [entete.map(esc).join(';'), ...lignes].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const suffixe = clientChoisi ? '-' + clientChoisi.company.replace(/[^a-z0-9]/gi, '_') : '';
    a.href = url; a.download = `missions-guido${suffixe}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Missions</h1>
        <button onClick={exporter} disabled={shown.length === 0} style={{ display: 'flex', alignItems: 'center', gap: 7, background: shown.length ? c.ink : c.line, color: shown.length ? '#fff' : c.muted, border: 'none', borderRadius: 11, padding: '9px 14px', fontSize: 13.5, fontWeight: 700, flexShrink: 0 }}><Download size={16} /> Exporter</button>
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}><Users size={14} color={c.muted} /> Filtrer par client</label>
        <select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)} style={fieldStyle}>
          <option value="">Tous les clients</option>
          {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.company} — {cl.name}</option>)}
        </select>
      </div>

      <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={14} color={c.muted} /> Période</label>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10, overflowX: 'auto', paddingBottom: 2 }}>
        {periodes.map((p) => { const on = !datesActives && periode === p.k; return <button key={p.k} onClick={() => { setPeriode(p.k); setDateDebut(''); setDateFin(''); }} style={{ flexShrink: 0, padding: '7px 13px', borderRadius: 999, fontSize: 13, fontWeight: 600, border: `1px solid ${on ? c.amber : c.line}`, background: on ? c.amberSoft : c.surface, color: on ? c.amberDark : c.muted }}>{p.label}</button>; })}
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center' }}>
        <input type="date" value={dateDebut} onChange={(e) => { setDateDebut(e.target.value); setPeriode('all'); }} style={{ ...fieldStyle, flex: 1, padding: '9px 10px', fontSize: 13 }} />
        <span style={{ color: c.muted, fontSize: 13 }}>au</span>
        <input type="date" value={dateFin} onChange={(e) => { setDateFin(e.target.value); setPeriode('all'); }} style={{ ...fieldStyle, flex: 1, padding: '9px 10px', fontSize: 13 }} />
        {datesActives && <button onClick={() => { setDateDebut(''); setDateFin(''); }} aria-label="Effacer les dates" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.muted, borderRadius: 9, padding: '9px 10px' }}><X size={15} /></button>}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 2 }}>
        {filters.map((f) => { const on = filter === f.k; return <button key={f.k} onClick={() => setFilter(f.k)} style={{ flexShrink: 0, padding: '7px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600, border: `1px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.muted }}>{f.label}</button>; })}
      </div>
      {clientChoisi && <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, background: c.blueSoft, borderRadius: 11, padding: '10px 13px', marginBottom: 14 }}>
        <span style={{ fontSize: 13.5, color: c.ink }}>Historique de <b>{clientChoisi.company}</b> · {shown.length} mission{shown.length > 1 ? 's' : ''}</span>
        <button onClick={() => setClientFilter('')} style={{ border: 'none', background: 'transparent', color: c.blue, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><X size={14} /> Effacer</button>
      </div>}
      {prestataires.length === 0 && <div style={{ background: c.amberSoft, border: `1px solid ${c.hazard}`, borderRadius: 12, padding: '12px 14px', fontSize: 13.5, color: c.ink, marginBottom: 14 }}>Astuce : créez un compte prestataire pour répartir, ou prenez la mission en charge vous-même.</div>}
      {shown.length === 0 && <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '40px 0' }}>Aucune mission ne correspond à ces filtres.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {shown.map((m) => <MissionAdminCard key={m.id} m={m} prestataires={prestataires} onAssign={onAssign} onTakeCharge={onTakeCharge} onDecline={onDecline} />)}
      </div>
    </div>
  );
}

function MyInterventions({ missions, profileId, onAdvance }) {
  const mine = missions.filter((m) => m.assignedTo === profileId);
  const active = mine.filter((m) => m.status !== 'terminee').sort((a, b) => b.createdAt - a.createdAt);
  const done = mine.filter((m) => m.status === 'terminee').sort((a, b) => b.createdAt - a.createdAt);
  const [tab, setTab] = useState('active');
  return (
    <div>
      <h1 style={{ margin: '0 0 16px', fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Mes interventions</h1>
      <div style={{ display: 'flex', gap: 6, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 12, padding: 4, marginBottom: 16 }}>
        {[{ k: 'active', label: `En cours${active.length ? ` (${active.length})` : ''}` }, { k: 'history', label: `Historique${done.length ? ` (${done.length})` : ''}` }].map((t) => {
          const on = tab === t.k;
          return <button key={t.k} onClick={() => setTab(t.k)} style={{ flex: 1, padding: '10px', borderRadius: 9, border: 'none', fontSize: 14, fontWeight: 700, background: on ? c.ink : 'transparent', color: on ? '#fff' : c.muted }}>{t.label}</button>;
        })}
      </div>
      {tab === 'active' ? (
        active.length === 0 ? (
          <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '36px 0', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucune intervention en cours.<br />Prenez une mission en charge depuis l'onglet Missions.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {active.map((m) => {
              const step = PREST_NEXT[m.status];
              return (
                <div key={m.id} style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 16, padding: 15 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}><Plate value={m.immat} /><Pill status={m.status} /></div>
                  {m.fourniture && <div style={{ marginBottom: 10 }}><FournitureTag v={m.fourniture} /></div>}
                  {m.message && <NoteBox text={m.message} />}
                  <a href={`https://maps.google.com/?q=${encodeURIComponent(m.lieu)}`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none', color: c.ink, background: c.paper, borderRadius: 10, padding: '10px 12px', marginBottom: 8 }}>
                    <MapPin size={17} color={c.amber} /><span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{m.lieu}</span><Navigation size={15} color={c.muted} />
                  </a>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <div style={{ flex: 1, background: c.paper, borderRadius: 10, padding: '9px 11px' }}><div style={{ fontSize: 11, color: c.muted, marginBottom: 2 }}>Type de pneu</div><div className="num" style={{ fontSize: 14, fontWeight: 700, color: c.ink }}>{m.type}</div></div>
                    <div style={{ flex: 1, background: c.paper, borderRadius: 10, padding: '9px 11px' }}><div style={{ fontSize: 11, color: c.muted, marginBottom: 2 }}>Position</div><div style={{ fontSize: 14, fontWeight: 700, color: c.ink }}>{m.pos}</div></div>
                  </div>
                  <a href={`tel:${(m.tel || '').replace(/\s/g, '')}`} style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none', color: c.ink, background: c.paper, borderRadius: 10, padding: '10px 12px' }}>
                    <Phone size={17} color={c.green} /><span style={{ flex: 1, fontSize: 13, color: c.muted }}>Chauffeur</span><span className="num" style={{ fontSize: 14.5, fontWeight: 700 }}>{m.tel}</span>
                  </a>
                  {step && (
                    <button onClick={() => onAdvance(m.id, m.status)} style={{ marginTop: 12, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: c.ink, color: '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      <CheckCircle2 size={17} /> {step.label}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        done.length === 0 ? (
          <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '36px 0', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucune intervention terminée.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {done.map((m) => <MissionDetail key={m.id} m={m} />)}
          </div>
        )
      )}
    </div>
  );
}

function AccountsView({ accounts, invites, onOpen, onCopy, onStatus, onDelete, stock = [], clientStock = [], onToggleAuth, onRegenLink, champsConfig = {}, onSaveChamps, parcClients = [], onToggleParc }) {
  const [filter, setFilter] = useState('all'); const [q, setQ] = useState('');
  const [pneusClient, setPneusClient] = useState(null);
  const [champsClient, setChampsClient] = useState(null);
  const authIdsFor = (id) => clientStock.filter((r) => r.client_id === id).map((r) => r.stock_id);
  const filters = [{ k: 'all', label: 'Tous' }, { k: 'client', label: 'Clients' }, { k: 'prestataire', label: 'Prestataires' }, { k: 'invite', label: 'Invités' }];
  const shown = accounts.filter((a) => {
    if (a.type === 'admin') return false;
    const bf = filter === 'all' ? true : filter === 'invite' ? a.status === 'invite' : a.type === filter;
    const bq = q.trim() === '' ? true : (a.name + a.company + (a.email || '')).toLowerCase().includes(q.toLowerCase());
    return bf && bq;
  }).sort((a, b) => b.createdAt - a.createdAt);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Comptes</h1>
        <button onClick={onOpen} style={{ display: 'flex', alignItems: 'center', gap: 7, background: c.amber, color: '#fff', border: 'none', borderRadius: 11, padding: '10px 15px', fontSize: 14, fontWeight: 700, flexShrink: 0 }}><Plus size={17} strokeWidth={2.4} /> Nouveau</button>
      </div>
      <div style={{ position: 'relative', marginBottom: 12 }}>
        <Search size={16} color={c.muted} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" style={{ ...fieldStyle, paddingLeft: 38 }} />
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 2 }}>
        {filters.map((f) => { const on = filter === f.k; return <button key={f.k} onClick={() => setFilter(f.k)} style={{ flexShrink: 0, padding: '7px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600, border: `1px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.muted }}>{f.label}</button>; })}
      </div>
      {shown.length === 0 && <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '36px 0' }}>Aucun compte.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {shown.map((a) => <AccountCard key={a.id} a={a} inviteLink={invites[a.id]} onCopy={onCopy} onStatus={onStatus} onDelete={onDelete} onManagePneus={setPneusClient} nbPneus={a.type === 'client' ? authIdsFor(a.id).length : 0} onRegenLink={onRegenLink} onManageChamps={setChampsClient} nbChamps={a.type === 'client' ? (champsConfig[a.id]?.length || 0) : 0} parcActif={parcClients.includes(a.id)} onToggleParc={onToggleParc} />)}
      </div>
      {pneusClient && (
        <PneusModal
          client={pneusClient}
          stock={stock}
          authorizedIds={authIdsFor(pneusClient.id)}
          onToggle={onToggleAuth}
          onClose={() => setPneusClient(null)}
        />
      )}
      {champsClient && (
        <ChampsModal
          client={champsClient}
          champs={champsConfig[champsClient.id] || []}
          onSave={onSaveChamps}
          onClose={() => setChampsClient(null)}
        />
      )}
    </div>
  );
}

/* ================================================================== */
/*  STOCK (admin)                                                     */
/* ================================================================== */
function StockModal({ item, onClose, onSubmit }) {
  const [dimension, setDimension] = useState(item?.dimension || '');
  const [marque, setMarque] = useState(item?.marque || '');
  const [etat, setEtat] = useState(item?.etat || 'neuf');
  const [quantite, setQuantite] = useState(item ? String(item.quantite) : '0');
  const [prix, setPrix] = useState(item?.prix != null ? String(item.prix) : '');
  const [seuil, setSeuil] = useState(item?.seuil != null ? String(item.seuil) : '');
  const [rechape, setRechape] = useState(item?.rechape ?? false);
  const [usure, setUsure] = useState(item?.usure != null ? item.usure : 0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const valid = dimension.trim();

  const submit = async () => {
    setBusy(true); setErr('');
    const payload = {
      dimension: dimension.trim(),
      marque: marque.trim() || null,
      etat,
      quantite: parseInt(quantite, 10) || 0,
      prix: prix.trim() === '' ? null : parseFloat(prix.replace(',', '.')),
      seuil: etat === 'neuf' && seuil.trim() !== '' ? parseInt(seuil, 10) : null,
      rechape: etat === 'occasion' ? !!rechape : null,
      usure: etat === 'occasion' ? Number(usure) : null,
    };
    const res = await onSubmit(payload);
    setBusy(false);
    if (res?.error) setErr(res.error); else onClose();
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(12,26,46,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 }}>
      <div className="pop" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 440, background: c.surface, borderRadius: 18, padding: 22, maxHeight: '90dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><Package size={19} color={c.amber} /><h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: c.ink }}>{item ? 'Modifier la référence' : 'Nouvelle référence'}</h2></div>
          <button onClick={onClose} aria-label="Fermer" style={{ border: 'none', background: 'transparent', color: c.muted }}><X size={20} /></button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          <div><label style={labelStyle}>Dimension</label><input style={fieldStyle} value={dimension} onChange={(e) => setDimension(e.target.value)} placeholder="Ex. 315/80 R22.5" /></div>
          <div><label style={labelStyle}>Marque</label><input style={fieldStyle} value={marque} onChange={(e) => setMarque(e.target.value)} placeholder="Ex. Michelin" /></div>
          <div><label style={labelStyle}>État</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[{ k: 'neuf', label: 'Neuf' }, { k: 'occasion', label: 'Occasion' }].map((o) => { const on = etat === o.k; return <button key={o.k} onClick={() => setEtat(o.k)} style={{ flex: 1, padding: '11px', borderRadius: 11, fontSize: 14, fontWeight: 700, border: `1.5px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.ink }}>{o.label}</button>; })}
            </div></div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}><label style={labelStyle}>Quantité</label><input type="number" inputMode="numeric" style={fieldStyle} value={quantite} onChange={(e) => setQuantite(e.target.value)} /></div>
            <div style={{ flex: 1 }}><label style={labelStyle}>Prix (€)</label><input type="number" inputMode="decimal" style={fieldStyle} value={prix} onChange={(e) => setPrix(e.target.value)} placeholder="Optionnel" /></div>
          </div>
          {etat === 'neuf' && (
            <div><label style={labelStyle}>Seuil d'alerte</label>
              <input type="number" inputMode="numeric" style={fieldStyle} value={seuil} onChange={(e) => setSeuil(e.target.value)} placeholder="Ex. 2 — alerte quand le stock descend à ce niveau" /></div>
          )}
          {etat === 'occasion' && (
            <>
              <div><label style={labelStyle}>Réchapé</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[{ v: false, label: 'Non réchapé' }, { v: true, label: 'Réchapé' }].map((o) => { const on = rechape === o.v; return <button key={String(o.v)} onClick={() => setRechape(o.v)} style={{ flex: 1, padding: '11px', borderRadius: 11, fontSize: 14, fontWeight: 700, border: `1.5px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.ink }}>{o.label}</button>; })}
                </div>
              </div>
              <div><label style={labelStyle}>Taux d'usure : <span className="num" style={{ color: c.amberDark }}>{usure}%</span></label>
                <input type="range" min={0} max={80} step={5} value={usure} onChange={(e) => setUsure(e.target.value)} style={{ width: '100%', accentColor: c.amber }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: c.muted, marginTop: 2 }}><span>0% (neuf)</span><span>80% (usé)</span></div>
              </div>
            </>
          )}
          {err && <div style={{ color: c.red, fontSize: 13 }}>{err}</div>}
          <button onClick={submit} disabled={!valid || busy} style={{ marginTop: 4, width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: valid && !busy ? c.amber : c.line, color: valid && !busy ? '#fff' : c.muted, fontSize: 15, fontWeight: 800 }}>{busy ? 'Enregistrement…' : (item ? 'Enregistrer' : 'Ajouter au stock')}</button>
        </div>
      </div>
    </div>
  );
}

function StockCard({ s, onEdit, onDelete, onAdjust }) {
  const bas = stockBas(s);
  const etatMeta = s.etat === 'neuf' ? { label: 'Neuf', bg: c.greenSoft, fg: c.green } : { label: 'Occasion', bg: c.blueSoft, fg: c.blue };
  return (
    <div style={{ background: c.surface, border: `1px solid ${bas ? c.red : c.line}`, borderRadius: 15, padding: '13px 15px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div className="num" style={{ fontSize: 16, fontWeight: 800, color: c.ink }}>{s.dimension}</div>
          <div style={{ fontSize: 13, color: c.muted, marginTop: 2 }}>{s.marque || 'Sans marque'}{s.prix != null ? ` · ${s.prix} €` : ''}</div>
          {s.etat === 'occasion' && (
            <div style={{ fontSize: 12, color: c.muted, marginTop: 4 }}>{s.rechape ? 'Réchapé' : 'Non réchapé'} · usure <b className="num" style={{ color: c.ink }}>{s.usure ?? 0}%</b></div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
          <Badge meta={etatMeta} />
          {bas && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: c.red, fontSize: 11.5, fontWeight: 700 }}><AlertTriangle size={13} /> À recommander</span>}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => onAdjust(s.id, -1)} aria-label="Retirer" style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${c.line}`, background: c.surface, color: c.ink, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Minus size={16} /></button>
          <span className="num" style={{ minWidth: 42, textAlign: 'center', fontSize: 20, fontWeight: 800, color: bas ? c.red : c.ink }}>{s.quantite}</span>
          <button onClick={() => onAdjust(s.id, 1)} aria-label="Ajouter" style={{ width: 34, height: 34, borderRadius: 9, border: 'none', background: c.amber, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={16} /></button>
          <span style={{ fontSize: 12, color: c.muted }}>en stock</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={() => onEdit(s)} aria-label="Modifier" style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${c.line}`, background: c.surface, color: c.muted, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Pencil size={15} /></button>
          <button onClick={() => onDelete(s.id)} aria-label="Supprimer" style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${c.line}`, background: c.surface, color: c.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={15} /></button>
        </div>
      </div>
    </div>
  );
}

function StockView({ stock, onCreate, onUpdate, onDelete, onAdjust }) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const filters = [{ k: 'all', label: 'Toutes' }, { k: 'neuf', label: 'Neuf' }, { k: 'occasion', label: 'Occasion' }, { k: 'bas', label: 'À recommander' }];
  const shown = stock.filter((s) => {
    const bf = filter === 'all' ? true : filter === 'bas' ? stockBas(s) : s.etat === filter;
    const bq = q.trim() === '' ? true : (`${s.dimension} ${s.marque || ''}`).toLowerCase().includes(q.toLowerCase());
    return bf && bq;
  }).sort((a, b) => (stockBas(b) - stockBas(a)) || a.dimension.localeCompare(b.dimension));

  const openNew = () => { setEditing(null); setModal(true); };
  const openEdit = (s) => { setEditing(s); setModal(true); };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Stock</h1>
        <button onClick={openNew} style={{ display: 'flex', alignItems: 'center', gap: 7, background: c.amber, color: '#fff', border: 'none', borderRadius: 11, padding: '10px 15px', fontSize: 14, fontWeight: 700, flexShrink: 0 }}><Plus size={17} strokeWidth={2.4} /> Ajouter</button>
      </div>
      <div style={{ position: 'relative', marginBottom: 12 }}>
        <Search size={16} color={c.muted} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une dimension, une marque…" style={{ ...fieldStyle, paddingLeft: 38 }} />
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 2 }}>
        {filters.map((f) => { const on = filter === f.k; return <button key={f.k} onClick={() => setFilter(f.k)} style={{ flexShrink: 0, padding: '7px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600, border: `1px solid ${on ? c.ink : c.line}`, background: on ? c.ink : c.surface, color: on ? '#fff' : c.muted }}>{f.label}</button>; })}
      </div>
      {shown.length === 0 && <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '40px 0' }}>Aucune référence. Cliquez sur « Ajouter » pour créer votre stock.</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 11 }}>
        {shown.map((s) => <StockCard key={s.id} s={s} onEdit={openEdit} onDelete={onDelete} onAdjust={onAdjust} />)}
      </div>
      {modal && <StockModal item={editing} onClose={() => setModal(false)} onSubmit={editing ? (payload) => onUpdate(editing.id, payload) : onCreate} />}
    </div>
  );
}

/* ================================================================== */
/*  FACTURES                                                          */
/* ================================================================== */
function OrganisationsAdmin({ organisations, onStatut, onCreerEspace, onCopy }) {
  const [open, setOpen] = useState(false);
  const [nom, setNom] = useState('');
  const [adminNom, setAdminNom] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [lien, setLien] = useState(null);
  const valid = nom.trim() && adminNom.trim() && email.trim();

  const submit = async () => {
    setBusy(true); setErr('');
    const res = await onCreerEspace({ orgNom: nom.trim(), adminNom: adminNom.trim(), email: email.trim(), phone: phone.trim() });
    setBusy(false);
    if (res?.error) { setErr(res.error); return; }
    setLien(res?.inviteLink || null);
    setNom(''); setAdminNom(''); setEmail(''); setPhone(''); setOpen(false);
  };

  const liste = [...organisations].sort((a, b) => (a.nom || '').localeCompare(b.nom || ''));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, gap: 10, flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Organisations</h1>
        <button onClick={() => { setOpen((v) => !v); setLien(null); setErr(''); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, border: 'none', background: c.amber, color: '#fff', borderRadius: 11, padding: '10px 14px', fontSize: 13.5, fontWeight: 800 }}>
          <Plus size={16} /> Créer un espace
        </button>
      </div>
      <p style={{ margin: '0 0 18px', fontSize: 13.5, color: c.muted }}>Les espaces de tes adhérents. Active ou suspends leur abonnement, ou crée un nouvel espace.</p>

      {lien && (
        <div style={{ background: c.greenSoft, border: `1px solid ${c.green}`, borderRadius: 14, padding: 14, marginBottom: 16 }}>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: c.green, marginBottom: 8 }}>Espace créé — lien d'invitation de l'admin</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input readOnly value={lien} onFocus={(e) => e.target.select()} style={{ ...fieldStyle, fontSize: 12.5, padding: '9px 10px' }} />
            <button onClick={() => onCopy(lien)} style={{ flexShrink: 0, border: 'none', background: c.ink, color: '#fff', borderRadius: 11, padding: '0 14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}><Copy size={15} /> Copier</button>
          </div>
          <div style={{ fontSize: 12, color: c.muted, marginTop: 8 }}>Envoie ce lien à ton confrère : il choisit son mot de passe et accède à son espace.</div>
        </div>
      )}

      {open && (
        <div style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 16, padding: 16, marginBottom: 18, display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: c.ink }}>Nouvel espace (organisation + son admin)</div>
          <div><label style={labelStyle}>Nom de l'organisation</label><input style={fieldStyle} value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex. Dépannage Martin" /></div>
          <div><label style={labelStyle}>Nom de l'admin</label><input style={fieldStyle} value={adminNom} onChange={(e) => setAdminNom(e.target.value)} placeholder="Ex. Karim Bensaïd" /></div>
          <div><label style={labelStyle}>E-mail de l'admin (identifiant de connexion)</label><input type="email" style={fieldStyle} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@societe.fr" /></div>
          <div><label style={labelStyle}>Téléphone (optionnel)</label><input type="tel" style={fieldStyle} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="06 12 34 56 78" /></div>
          {err && <div style={{ color: c.red, fontSize: 13 }}>{err}</div>}
          <button onClick={submit} disabled={!valid || busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: valid && !busy ? c.amber : c.line, color: valid && !busy ? '#fff' : c.muted, fontSize: 15, fontWeight: 800 }}>{busy ? 'Création…' : "Créer l'espace et générer le lien"}</button>
          <div style={{ fontSize: 12, color: c.muted }}>L'espace démarre avec 1 mois d'essai. L'admin ne verra que ses propres données.</div>
        </div>
      )}

      {liste.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '30px 0' }}>Aucune organisation.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {liste.map((o) => {
            const st = ORG_STATUT[o.statut] || ORG_STATUT.actif;
            return (
              <div key={o.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 13, padding: '12px 14px', flexWrap: 'wrap' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: c.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                  {o.logoUrl ? <img src={o.logoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <Building2 size={20} color={c.muted} />}
                </div>
                <div style={{ flex: 1, minWidth: 120 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span translate="no" style={{ fontSize: 14.5, fontWeight: 700, color: c.ink }}>{o.nom}</span>
                    <span style={{ background: st.bg, color: st.fg, borderRadius: 999, padding: '2px 9px', fontSize: 11.5, fontWeight: 700 }}>{st.label}</span>
                  </div>
                  <div style={{ fontSize: 12, color: c.muted, marginTop: 2 }}>Créée le {new Date(o.createdAt).toLocaleDateString('fr-FR')}{o.statut === 'essai' && o.essaiFin ? ` · essai jusqu'au ${new Date(o.essaiFin).toLocaleDateString('fr-FR')}` : ''}</div>
                </div>
                <div style={{ display: 'flex', gap: 7 }}>
                  {o.statut !== 'actif' && <button onClick={() => onStatut(o, 'actif')} style={{ border: 'none', background: c.green, color: '#fff', borderRadius: 9, padding: '8px 12px', fontSize: 12.5, fontWeight: 700 }}>Activer</button>}
                  {o.statut !== 'suspendu' && <button onClick={() => { if (window.confirm(`Suspendre l'espace « ${o.nom} » ? Ses utilisateurs ne pourront plus se connecter.`)) onStatut(o, 'suspendu'); }} style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '8px 12px', fontSize: 12.5, fontWeight: 700 }}>Suspendre</button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MonOrganisation({ organisation, onSave, onUploadLogo }) {
  const [nom, setNom] = useState(organisation?.nom || '');
  const [busy, setBusy] = useState(false);
  const [upBusy, setUpBusy] = useState(false);
  useEffect(() => { setNom(organisation?.nom || ''); }, [organisation?.id]);
  if (!organisation) return <div style={{ color: c.muted, padding: '40px 0', textAlign: 'center' }}>Organisation indisponible.</div>;
  const st = ORG_STATUT[organisation.statut] || ORG_STATUT.actif;
  const save = async () => { setBusy(true); await onSave({ nom: nom.trim() }); setBusy(false); };
  const pick = async (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; setUpBusy(true); await onUploadLogo(f); setUpBusy(false); e.target.value = ''; };
  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Mon organisation</h1>
      <p style={{ margin: '0 0 20px', fontSize: 13.5, color: c.muted }}>Ces informations s'affichent à côté de « Guido », pour toi et pour tes clients.</p>

      <div style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 16, padding: 18, display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: c.muted }}>Abonnement</span>
          <span style={{ background: st.bg, color: st.fg, borderRadius: 999, padding: '3px 10px', fontSize: 12, fontWeight: 800 }}>{st.label}</span>
          {organisation.statut === 'essai' && organisation.essaiFin && <span style={{ fontSize: 12, color: c.muted }}>jusqu'au {new Date(organisation.essaiFin).toLocaleDateString('fr-FR')}</span>}
        </div>

        <div>
          <label style={labelStyle}>Logo</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 64, height: 64, borderRadius: 12, border: `1px solid ${c.line}`, background: c.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
              {organisation.logoUrl ? <img src={organisation.logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <Building2 size={26} color={c.muted} />}
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, border: `1px solid ${c.line}`, background: c.surface, color: c.ink, borderRadius: 10, padding: '9px 13px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>
              <Upload size={15} /> {upBusy ? 'Envoi…' : (organisation.logoUrl ? 'Changer le logo' : 'Ajouter un logo')}
              <input type="file" accept="image/*" onChange={pick} disabled={upBusy} style={{ display: 'none' }} />
            </label>
          </div>
        </div>

        <div>
          <label style={labelStyle}>Nom de l'entreprise</label>
          <input style={fieldStyle} value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex. Dépannage Martin" />
        </div>

        <button onClick={save} disabled={busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: c.amber, color: '#fff', fontSize: 15, fontWeight: 800, opacity: busy ? 0.6 : 1 }}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>

      <div style={{ marginTop: 18, fontSize: 12.5, color: c.muted }}>Aperçu de l'en-tête :</div>
      <div style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 10, background: c.asphalt, borderRadius: 12, padding: '10px 14px' }}>
        <img src="/logo-emblem.png" alt="Guido" style={{ width: 26, height: 26, objectFit: 'contain' }} />
        <span style={{ color: '#fff', fontWeight: 800, fontSize: 15 }}>Guido</span>
        {(organisation.logoUrl || (nom && nom !== 'Guido')) && <span style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.25)' }} />}
        {organisation.logoUrl && <img src={organisation.logoUrl} alt="" style={{ height: 24, maxWidth: 70, objectFit: 'contain' }} />}
        {nom && nom !== 'Guido' && <span style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 700, fontSize: 13.5 }}>{nom}</span>}
      </div>
    </div>
  );
}

function DevisAdmin({ devis, accounts, onSave, onDelete, onPDF }) {
  const clients = accounts.filter((a) => a.type === 'client').sort((a, b) => (a.company || '').localeCompare(b.company || ''));
  const annee = new Date().getFullYear();
  const nextNum = () => {
    const n = devis.filter((d) => (d.numero || '').startsWith('D-' + annee + '-')).reduce((mx, d) => { const m = (d.numero || '').match(/-(\d+)$/); return m ? Math.max(mx, parseInt(m[1], 10)) : mx; }, 0);
    return `D-${annee}-${String(n + 1).padStart(4, '0')}`;
  };
  const [clientId, setClientId] = useState('');
  const [numero, setNumero] = useState(nextNum());
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [validite, setValidite] = useState('');
  const [tva, setTva] = useState('20');
  const [lignes, setLignes] = useState([{ designation: '', qte: '1', pu: '' }]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [filtreClient, setFiltreClient] = useState('');

  const setLigne = (i, k, v) => setLignes((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const addLigne = () => setLignes((ls) => [...ls, { designation: '', qte: '1', pu: '' }]);
  const delLigne = (i) => setLignes((ls) => (ls.length > 1 ? ls.filter((_, j) => j !== i) : ls));
  const totalHT = lignes.reduce((s, l) => s + (Number(l.qte) || 0) * (Number(l.pu) || 0), 0);
  const totalTVA = totalHT * (Number(tva) || 0) / 100;
  const totalTTC = totalHT + totalTVA;
  const valid = clientId && numero.trim() && lignes.some((l) => l.designation.trim());

  const submit = async () => {
    setBusy(true); setErr('');
    const clean = lignes.filter((l) => l.designation.trim()).map((l) => ({ designation: l.designation.trim(), qte: Number(l.qte) || 0, pu: Number(l.pu) || 0 }));
    const res = await onSave({ clientId, numero: numero.trim(), date, validite: validite || null, lignes: clean, tva: Number(tva) || 0, totalHT, totalTVA, totalTTC, note: note.trim() });
    setBusy(false);
    if (res?.error) { setErr(res.error); return; }
    setClientId(''); setLignes([{ designation: '', qte: '1', pu: '' }]); setNote(''); setValidite(''); setNumero(nextNum());
  };

  const liste = devis.filter((d) => !filtreClient || d.clientId === filtreClient).sort((a, b) => b.createdAt - a.createdAt);
  const nomClient = (id) => { const c2 = clients.find((x) => x.id === id); return c2 ? c2.company : '—'; };

  return (
    <div>
      <h1 style={{ margin: '0 0 16px', fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Devis</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 16, padding: 16, marginBottom: 22 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: c.ink }}>Nouveau devis</div>
        <div><label style={labelStyle}>Client</label>
          <select value={clientId} onChange={(e) => setClientId(e.target.value)} style={fieldStyle}>
            <option value="">Choisir un client…</option>
            {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.company} — {cl.name}</option>)}
          </select></div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 120 }}><label style={labelStyle}>N° de devis</label><input style={fieldStyle} value={numero} onChange={(e) => setNumero(e.target.value)} /></div>
          <div style={{ flex: 1, minWidth: 120 }}><label style={labelStyle}>Date</label><input type="date" style={fieldStyle} value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div style={{ flex: 1, minWidth: 120 }}><label style={labelStyle}>Validité</label><input type="date" style={fieldStyle} value={validite} onChange={(e) => setValidite(e.target.value)} /></div>
        </div>

        <div>
          <label style={labelStyle}>Prestations</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {lignes.map((l, i) => (
              <div key={i} style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                <input style={{ ...fieldStyle, flex: 1, minWidth: 0 }} value={l.designation} onChange={(e) => setLigne(i, 'designation', e.target.value)} placeholder="Désignation (ex. Changement pneu 315/80 R22.5)" />
                <input style={{ ...fieldStyle, width: 58, flexShrink: 0, textAlign: 'center' }} value={l.qte} onChange={(e) => setLigne(i, 'qte', e.target.value.replace(/[^0-9.]/g, ''))} inputMode="decimal" aria-label="Quantité" />
                <input style={{ ...fieldStyle, width: 82, flexShrink: 0, textAlign: 'right' }} value={l.pu} onChange={(e) => setLigne(i, 'pu', e.target.value.replace(/[^0-9.]/g, ''))} inputMode="decimal" placeholder="PU HT" aria-label="Prix unitaire HT" />
                <button onClick={() => delLigne(i)} aria-label="Retirer la ligne" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '10px', display: 'flex', alignItems: 'center', flexShrink: 0 }}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
          <button onClick={addLigne} style={{ marginTop: 9, display: 'inline-flex', alignItems: 'center', gap: 6, border: `1px dashed ${c.line}`, background: c.surface, color: c.ink, borderRadius: 10, padding: '8px 13px', fontSize: 13, fontWeight: 700 }}><Plus size={15} /> Ajouter une ligne</button>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ width: 110 }}><label style={labelStyle}>TVA (%)</label><input style={fieldStyle} value={tva} onChange={(e) => setTva(e.target.value.replace(/[^0-9.]/g, ''))} inputMode="decimal" /></div>
          <div style={{ flex: 1, minWidth: 180, background: c.paper, borderRadius: 12, padding: '10px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: c.muted, marginBottom: 3 }}><span>Total HT</span><span style={{ fontWeight: 700, color: c.ink }}>{euro(totalHT)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: c.muted, marginBottom: 3 }}><span>TVA</span><span style={{ fontWeight: 700, color: c.ink }}>{euro(totalTVA)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, color: c.ink, fontWeight: 800, borderTop: `1px solid ${c.line}`, paddingTop: 5, marginTop: 2 }}><span>Total TTC</span><span>{euro(totalTTC)}</span></div>
          </div>
        </div>

        <div><label style={labelStyle}>Note (facultatif)</label><textarea style={{ ...fieldStyle, minHeight: 60, resize: 'vertical' }} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Conditions, précisions…" /></div>
        {err && <div style={{ color: c.red, fontSize: 13 }}>{err}</div>}
        <button onClick={submit} disabled={!valid || busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: valid && !busy ? c.amber : c.line, color: valid && !busy ? '#fff' : c.muted, fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><ScrollText size={17} /> {busy ? 'Création…' : 'Créer le devis'}</button>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}><Users size={14} color={c.muted} /> Filtrer par client</label>
        <select value={filtreClient} onChange={(e) => setFiltreClient(e.target.value)} style={fieldStyle}>
          <option value="">Tous les clients</option>
          {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.company}</option>)}
        </select>
      </div>
      {liste.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '30px 0' }}>Aucun devis pour le moment.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {liste.map((d) => {
            const st = DEVIS_STATUT[d.statut] || DEVIS_STATUT.envoye;
            return (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 13, padding: '12px 14px' }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: c.blueSoft, color: c.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><ScrollText size={19} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: c.ink }}>Devis {d.numero}</span>
                    <span style={{ background: st.bg, color: st.fg, borderRadius: 999, padding: '2px 9px', fontSize: 11.5, fontWeight: 700 }}>{st.label}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: c.muted, marginTop: 2 }}>{nomClient(d.clientId)} · {new Date(d.date).toLocaleDateString('fr-FR')} · {euro(d.totalTTC)} TTC</div>
                </div>
                <button onClick={() => onPDF(d)} aria-label="PDF" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.ink, borderRadius: 9, padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700 }}><Download size={15} /> PDF</button>
                <button onClick={() => onDelete(d)} aria-label="Supprimer" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '8px 10px', display: 'flex', alignItems: 'center' }}><Trash2 size={15} /></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DevisClient({ devis, onPDF, onRepondre }) {
  const liste = [...devis].sort((a, b) => b.createdAt - a.createdAt);
  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: c.ink }}>Mes devis</h1>
      <p style={{ margin: '0 0 20px', fontSize: 13.5, color: c.muted }}>Consultez vos devis Guido et acceptez-les en un geste.</p>
      {liste.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '40px 0', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucun devis disponible pour le moment.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          {liste.map((d) => {
            const st = DEVIS_STATUT[d.statut] || DEVIS_STATUT.envoye;
            return (
              <div key={d.id} style={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 14, padding: '13px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 11, background: c.blueSoft, color: c.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><ScrollText size={20} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 14.5, fontWeight: 700, color: c.ink }}>Devis {d.numero}</span>
                      <span style={{ background: st.bg, color: st.fg, borderRadius: 999, padding: '2px 9px', fontSize: 11.5, fontWeight: 700 }}>{st.label}</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: c.muted, marginTop: 2 }}>{new Date(d.date).toLocaleDateString('fr-FR')} · {euro(d.totalTTC)} TTC</div>
                  </div>
                  <button onClick={() => onPDF(d)} aria-label="PDF" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.ink, borderRadius: 9, padding: '9px 11px', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, flexShrink: 0 }}><Download size={15} /> PDF</button>
                </div>
                {d.statut === 'envoye' && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <button onClick={() => onRepondre(d, 'accepte')} style={{ flex: 1, border: 'none', background: c.green, color: '#fff', borderRadius: 10, padding: '11px', fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Check size={16} /> Accepter</button>
                    <button onClick={() => onRepondre(d, 'refuse')} style={{ flex: 1, border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 10, padding: '11px', fontSize: 14, fontWeight: 700 }}>Refuser</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FacturesAdmin({ factures, accounts, onUpload, onDelete, onOpen }) {
  const clients = accounts.filter((a) => a.type === 'client').sort((a, b) => (a.company || '').localeCompare(b.company || ''));
  const [clientId, setClientId] = useState('');
  const [numero, setNumero] = useState('');
  const [dateF, setDateF] = useState(new Date().toISOString().slice(0, 10));
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [filtreClient, setFiltreClient] = useState('');
  const valid = clientId && numero.trim() && dateF && file;

  const submit = async () => {
    setBusy(true); setErr('');
    const res = await onUpload({ clientId, numero: numero.trim(), dateF, file });
    setBusy(false);
    if (res?.error) { setErr(res.error); return; }
    setNumero(''); setFile(null); setClientId('');
    const input = document.getElementById('facture-file'); if (input) input.value = '';
  };

  const liste = factures
    .filter((f) => !filtreClient || f.clientId === filtreClient)
    .sort((a, b) => b.createdAt - a.createdAt);
  const nomClient = (id) => { const c2 = clients.find((x) => x.id === id); return c2 ? c2.company : '—'; };

  return (
    <div>
      <h1 style={{ margin: '0 0 16px', fontSize: 23, fontWeight: 800, color: c.ink, letterSpacing: '-0.02em' }}>Factures</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 16, padding: 16, marginBottom: 22 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: c.ink }}>Déposer une facture</div>
        <div><label style={labelStyle}>Client</label>
          <select value={clientId} onChange={(e) => setClientId(e.target.value)} style={fieldStyle}>
            <option value="">Choisir un client…</option>
            {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.company} — {cl.name}</option>)}
          </select></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1 }}><label style={labelStyle}>N° de facture</label><input style={fieldStyle} value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Ex. 2026-042" /></div>
          <div style={{ flex: 1 }}><label style={labelStyle}>Date</label><input type="date" style={fieldStyle} value={dateF} onChange={(e) => setDateF(e.target.value)} /></div>
        </div>
        <div><label style={labelStyle}>Fichier PDF</label>
          <input id="facture-file" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} style={{ ...fieldStyle, padding: '9px 10px' }} /></div>
        {err && <div style={{ color: c.red, fontSize: 13 }}>{err}</div>}
        <button onClick={submit} disabled={!valid || busy} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: valid && !busy ? c.amber : c.line, color: valid && !busy ? '#fff' : c.muted, fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><FileText size={17} /> {busy ? 'Dépôt en cours…' : 'Déposer la facture'}</button>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}><Users size={14} color={c.muted} /> Filtrer par client</label>
        <select value={filtreClient} onChange={(e) => setFiltreClient(e.target.value)} style={fieldStyle}>
          <option value="">Tous les clients</option>
          {clients.map((cl) => <option key={cl.id} value={cl.id}>{cl.company}</option>)}
        </select>
      </div>
      {liste.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '30px 0' }}>Aucune facture déposée.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {liste.map((f) => (
            <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: c.surface, border: `1px solid ${c.line}`, borderRadius: 13, padding: '12px 14px' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: c.redSoft, color: c.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><FileText size={19} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: c.ink }}>Facture {f.numero}</div>
                <div style={{ fontSize: 12.5, color: c.muted }}>{nomClient(f.clientId)} · {new Date(f.dateFacture).toLocaleDateString('fr-FR')}</div>
              </div>
              <button onClick={() => onOpen(f)} aria-label="Ouvrir" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.ink, borderRadius: 9, padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700 }}><Eye size={15} /> Voir</button>
              <button onClick={() => onDelete(f)} aria-label="Supprimer" style={{ border: `1px solid ${c.line}`, background: c.surface, color: c.red, borderRadius: 9, padding: '8px 10px', display: 'flex', alignItems: 'center' }}><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FacturesClient({ factures, onOpen }) {
  const liste = [...factures].sort((a, b) => b.createdAt - a.createdAt);
  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: c.ink }}>Mes factures</h1>
      <p style={{ margin: '0 0 20px', fontSize: 13.5, color: c.muted }}>Retrouvez et téléchargez vos factures Guido.</p>
      {liste.length === 0 ? (
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 14, padding: '40px 0', background: c.surface, borderRadius: 14, border: `1px dashed ${c.line}` }}>Aucune facture disponible pour le moment.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {liste.map((f) => (
            <button key={f.id} onClick={() => onOpen(f)} style={{ display: 'flex', alignItems: 'center', gap: 13, textAlign: 'left', background: c.surface, border: `1px solid ${c.line}`, borderRadius: 14, padding: '14px 15px' }}>
              <div style={{ width: 44, height: 44, borderRadius: 11, background: c.redSoft, color: c.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><FileText size={21} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15.5, fontWeight: 700, color: c.ink }}>Facture {f.numero}</div>
                <div style={{ fontSize: 12.5, color: c.muted }}>{new Date(f.dateFacture).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              </div>
              <Download size={18} color={c.amber} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminShell({ profile, accounts, missions, invites, onCreate, onCopy, onStatus, onDelete, onAssign, onLogout, toast, onEnableAlerts, alertsState, stock, onStockCreate, onStockUpdate, onStockDelete, onStockAdjust, clientStock, onToggleAuth, onTakeCharge, onAdvance, onRegenLink, contact, onSaveContact, onDecline, factures, onFactureUpload, onFactureDelete, onFactureOpen, devis, onDevisSave, onDevisDelete, onDevisPDF, organisation, onSaveOrg, onUploadLogo, organisations, onOrgStatut, onCreerEspace, champsConfig, onSaveChamps, parcClients, onToggleParc, vehicules, onVehiculeAdd, onVehiculeDelete, pneusVeh, onPneuConfig, onPneuSave, onPneuDelete, interventions, onIntervAdd, onIntervDelete, rdv, conges, onRdvAdd, onRdvStatut, onRdvDelete, onCongeAdd, onCongeDelete, delegations, onDelegToggle, onApplyPermut }) {
  const [tab, setTab] = useState('dashboard');
  const [modal, setModal] = useState(false);
  const [pwd, setPwd] = useState(false);
  const aAssigner = missions.filter((m) => m.status === 'envoyee').length;
  const aRecommander = stock.filter(stockBas).length;
  const mesInterventions = missions.filter((m) => m.assignedTo === profile.id && m.status !== 'terminee').length;
  const nav = [
    { k: 'dashboard', label: 'Tableau de bord', Icon: LayoutDashboard },
    { k: 'missions', label: 'Missions', Icon: ClipboardList, badge: aAssigner },
    { k: 'interventions', label: 'Mes interventions', Icon: Flag, badge: mesInterventions },
    { k: 'stock', label: 'Stock', Icon: Package, badge: aRecommander },
    { k: 'parc', label: 'Suivi de parc', Icon: Truck },
    { k: 'planning', label: 'Planning', Icon: Calendar, badge: rdv ? rdv.filter((r) => r.statut === 'demande').length : 0 },
    { k: 'devis', label: 'Devis', Icon: ScrollText },
    { k: 'factures', label: 'Factures', Icon: FileText },
    { k: 'organisation', label: 'Mon organisation', Icon: Building2 },
    { k: 'contact', label: 'Contact', Icon: Mail },
    { k: 'accounts', label: 'Comptes', Icon: Users },
    ...(profile?.isSuper ? [{ k: 'organisations', label: 'Organisations', Icon: Store }] : []),
  ];
  return (
    <div style={{ minHeight: '100dvh', background: c.paper }}>
      <header style={{ background: c.asphalt, color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '13px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/logo-emblem.png" alt="Guido" style={{ width: 32, height: 32, objectFit: 'contain' }} />
            <div><div style={{ fontSize: 15.5, fontWeight: 800, lineHeight: 1 }}>Guido</div><div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 2 }}>Console admin</div></div>
            <OrgIdentite organisation={organisation} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {alertsState !== 'on' && (
              <button onClick={onEnableAlerts} style={{ display: 'flex', alignItems: 'center', gap: 6, background: c.amber, color: '#fff', border: 'none', borderRadius: 10, padding: '8px 12px', fontSize: 13, fontWeight: 700 }}><BellRing size={15} /> Activer les alertes</button>
            )}
            <LangSelect dark />
            <button onClick={forceRefresh} aria-label="Rafraîchir" style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 11px', fontSize: 13, fontWeight: 600 }}><RefreshCw size={15} /></button>
            <button onClick={() => setPwd(true)} aria-label="Mon compte" style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 11px', fontSize: 13, fontWeight: 600 }}><KeyRound size={15} /></button>
            <button onClick={onLogout} style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 13px', fontSize: 13, fontWeight: 600 }}><LogOut size={15} /> Déconnexion</button>
          </div>
        </div>
        <div style={{ height: 5, background: `repeating-linear-gradient(45deg, ${c.hazard} 0 14px, ${c.ink} 14px 28px)` }} />
      </header>
      <div className="admin-body">
        <nav className="admin-nav" style={{ background: c.surface }}>
          {nav.map(({ k, label, Icon, badge }) => { const on = tab === k; return <button key={k} onClick={() => setTab(k)} className={`gnav-btn${on ? ' on' : ''}`}><Icon size={18} strokeWidth={on ? 2.3 : 1.9} /> {label}{badge ? <span className="gnav-badge">{badge}</span> : null}</button>; })}
        </nav>
        <main className="admin-main">
        {tab === 'dashboard' ? <Dashboard accounts={accounts} missions={missions} stock={stock} goMissions={() => setTab('missions')} goAccounts={() => setTab('accounts')} goStock={() => setTab('stock')} />
          : tab === 'missions' ? <AdminMissions missions={missions} accounts={accounts} onAssign={onAssign} onTakeCharge={onTakeCharge} stock={stock} onDecline={onDecline} />
          : tab === 'interventions' ? <MyInterventions missions={missions} profileId={profile.id} onAdvance={onAdvance} />
          : tab === 'stock' ? <StockView stock={stock} onCreate={onStockCreate} onUpdate={onStockUpdate} onDelete={onStockDelete} onAdjust={onStockAdjust} />
          : tab === 'parc' ? <ParcAdmin accounts={accounts} parcClients={parcClients} vehicules={vehicules} pneus={pneusVeh} interventions={interventions} delegations={delegations} onAdd={onVehiculeAdd} onDelete={onVehiculeDelete} onSaveConfig={onPneuConfig} onSaveTyre={onPneuSave} onDeleteTyre={onPneuDelete} onAddInterv={onIntervAdd} onDeleteInterv={onIntervDelete} onDelegToggle={onDelegToggle} onApplyPermut={onApplyPermut} />
          : tab === 'planning' ? <PlanningAdmin accounts={accounts} parcClients={parcClients} rdv={rdv} conges={conges} onRdvAdd={onRdvAdd} onRdvStatut={onRdvStatut} onRdvDelete={onRdvDelete} onCongeAdd={onCongeAdd} onCongeDelete={onCongeDelete} />
          : tab === 'devis' ? <DevisAdmin devis={devis} accounts={accounts} onSave={onDevisSave} onDelete={onDevisDelete} onPDF={onDevisPDF} />
          : tab === 'organisations' ? <OrganisationsAdmin organisations={organisations} onStatut={onOrgStatut} onCreerEspace={onCreerEspace} onCopy={onCopy} />
          : tab === 'organisation' ? <MonOrganisation organisation={organisation} onSave={onSaveOrg} onUploadLogo={onUploadLogo} />
          : tab === 'factures' ? <FacturesAdmin factures={factures} accounts={accounts} onUpload={onFactureUpload} onDelete={onFactureDelete} onOpen={onFactureOpen} />
          : tab === 'contact' ? <AdminContact contact={contact} onSave={onSaveContact} />
          : <AccountsView accounts={accounts} invites={invites} onOpen={() => setModal(true)} onCopy={onCopy} onStatus={onStatus} onDelete={onDelete} stock={stock} clientStock={clientStock} onToggleAuth={onToggleAuth} onRegenLink={onRegenLink} champsConfig={champsConfig} onSaveChamps={onSaveChamps} parcClients={parcClients} onToggleParc={onToggleParc} />}
        </main>
      </div>
      {modal && <CreateModal onClose={() => setModal(false)} onCreate={onCreate} />}
      {pwd && <PasswordModal onClose={() => setPwd(false)} />}
      {toast && <div className="pop" style={{ position: 'fixed', bottom: 22, left: '50%', transform: 'translateX(-50%)', background: c.ink, color: '#fff', borderRadius: 12, padding: '11px 18px', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, zIndex: 60 }}><Check size={16} color={c.green} /> {toast}</div>}
    </div>
  );
}

/* ================================================================== */
/*  APP (routeur + logique)                                           */
/* ================================================================== */
export default function App() {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState(null);
  const [recovery, setRecovery] = useState(false);
  const [profile, setProfile] = useState(null);
  const [missions, setMissions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [stock, setStock] = useState([]);
  const [clientStock, setClientStock] = useState([]);
  const [contact, setContact] = useState(null);
  const [factures, setFactures] = useState([]);
  const [devis, setDevis] = useState([]);
  const [organisation, setOrganisation] = useState(null);
  const [organisations, setOrganisations] = useState([]);
  const [champsConfig, setChampsConfig] = useState({});
  const [parcClients, setParcClients] = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [pneusVeh, setPneusVeh] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [rdv, setRdv] = useState([]);
  const [conges, setConges] = useState([]);
  const [delegations, setDelegations] = useState([]);
  const [invites, setInvites] = useState({});       // { accountId: inviteLink }
  const [alertMission, setAlertMission] = useState(null);
  const [alertsState, setAlertsState] = useState('off');
  const [toast, setToast] = useState('');
  const [path, setPath] = useState(window.location.pathname);

  const seen = useRef(new Set());
  const firstMissions = useRef(true);
  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 2400); };

  /* Langue de l'interface (traduction automatique) */
  const [lang, setLangState] = useState(getLang());
  useEffect(() => { installAutoTranslate(); }, []);
  const changerLangue = (l) => { setLangState(l); applyTranslations(l); };

  /* Authentification */
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s ?? null);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  /* Profil de l'utilisateur connecté */
  useEffect(() => {
    let active = true;
    (async () => {
      if (!session) { setProfile(null); setReady(true); return; }
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      if (active) { setProfile(data ? mapAccount(data) : null); setReady(true); }
    })();
    return () => { active = false; };
  }, [session]);

  /* Missions + temps réel (RLS filtre déjà selon le rôle) */
  useEffect(() => {
    if (!profile) return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('missions').select('*').order('created_at', { ascending: false });
      if (!active || !data) return;
      const list = data.map(mapMission);
      setMissions(list);
      if (profile.type === 'prestataire') {
        const mine = list.filter((m) => m.assignedTo === profile.id && m.status === 'assignee');
        const fresh = mine.filter((m) => !seen.current.has(m.id));
        if (!firstMissions.current && fresh.length) { setAlertMission(fresh[0]); beep(); }
        mine.forEach((m) => seen.current.add(m.id));
      }
      if (profile.type === 'admin') {
        const pending = list.filter((m) => m.status === 'envoyee');
        const fresh = pending.filter((m) => !seen.current.has('adm:' + m.id));
        if (!firstMissions.current && fresh.length) { setAlertMission(fresh[0]); beep(); }
        pending.forEach((m) => seen.current.add('adm:' + m.id));
      }
      firstMissions.current = false;
    };
    load();
    const ch = supabase.channel('missions-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'missions' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Comptes (admin) */
  useEffect(() => {
    if (profile?.type !== 'admin') return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (active && data) setAccounts(data.map(mapAccount));
    };
    load();
    const ch = supabase.channel('profiles-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Stock (admin : gestion ; client : catalogue des offres) */
  useEffect(() => {
    if (profile?.type !== 'admin' && profile?.type !== 'client') return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('stock').select('*').order('created_at', { ascending: false });
      if (active && data) setStock(data.map(mapStock));
    };
    load();
    const ch = supabase.channel('stock-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'stock' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Autorisations pneus par client */
  useEffect(() => {
    if (profile?.type !== 'admin' && profile?.type !== 'client') return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('client_stock').select('*');
      if (active && data) setClientStock(data);
    };
    load();
    const ch = supabase.channel('cs-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_stock' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Coordonnées de contact (tous rôles) */
  useEffect(() => {
    if (!profile) return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('parametres').select('*').eq('id', 1).single();
      if (active && data) setContact({ email: data.contact_email, phone: data.contact_phone, adresse: data.contact_adresse });
    };
    load();
    const ch = supabase.channel('param-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'parametres' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Factures (admin : toutes ; client : les siennes via RLS) */
  useEffect(() => {
    if (profile?.type !== 'admin' && profile?.type !== 'client') return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('factures').select('*').order('created_at', { ascending: false });
      if (active && data) setFactures(data.map(mapFacture));
    };
    load();
    const ch = supabase.channel('factures-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'factures' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Devis (admin : tous ; client : les siens via RLS) */
  useEffect(() => {
    if (profile?.type !== 'admin' && profile?.type !== 'client') return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('devis').select('*').order('created_at', { ascending: false });
      if (active && data) setDevis(data.map(mapDevis));
    };
    load();
    const ch = supabase.channel('devis-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'devis' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Organisation de l'utilisateur (nom + logo) ; la liste complète pour le super-admin */
  useEffect(() => {
    if (!profile?.organisationId) { setOrganisation(null); setOrganisations([]); return; }
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('organisations').select('*');
      if (!active || !data) return;
      setOrganisations(data.map(mapOrg));
      const mine = data.find((o) => o.id === profile.organisationId);
      setOrganisation(mine ? mapOrg(mine) : null);
    };
    load();
    const ch = supabase.channel('org-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'organisations' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Champs personnalisés par client */
  useEffect(() => {
    if (profile?.type !== 'admin' && profile?.type !== 'client') return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('client_champs').select('*');
      if (active && data) {
        const map = {};
        data.forEach((r) => { map[r.client_id] = r.champs || []; });
        setChampsConfig(map);
      }
    };
    load();
    const ch = supabase.channel('champs-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_champs' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Suivi de parc : clients autorisés */
  useEffect(() => {
    if (profile?.type !== 'admin' && profile?.type !== 'client') return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('parc_clients').select('client_id');
      if (active && data) setParcClients(data.map((r) => r.client_id));
    };
    load();
    const ch = supabase.channel('parc-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'parc_clients' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Véhicules (admin : tous ; client : les siens ; prestataire : parcs délégués — via RLS) */
  useEffect(() => {
    if (!['admin', 'client', 'prestataire'].includes(profile?.type)) return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('vehicules').select('*');
      if (active && data) setVehicules(data.map(mapVehicule));
    };
    load();
    const ch = supabase.channel('vehic-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vehicules' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Pneus par véhicule (admin : tous ; client : les siens ; prestataire : parcs délégués — via RLS) */
  useEffect(() => {
    if (!['admin', 'client', 'prestataire'].includes(profile?.type)) return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('pneus_vehicule').select('*');
      if (active && data) setPneusVeh(data.map(mapPneu));
    };
    load();
    const ch = supabase.channel('pneusveh-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pneus_vehicule' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Interventions (admin : toutes ; client : les siennes ; prestataire : parcs délégués — via RLS) */
  useEffect(() => {
    if (!['admin', 'client', 'prestataire'].includes(profile?.type)) return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('interventions').select('*');
      if (active && data) setInterventions(data.map(mapInterv));
    };
    load();
    const ch = supabase.channel('interv-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'interventions' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Délégations de parc (admin : toutes ; prestataire : les siennes via RLS) */
  useEffect(() => {
    if (profile?.type !== 'admin' && profile?.type !== 'prestataire') return;
    let active = true;
    const load = async () => {
      const { data } = await supabase.from('delegations').select('*');
      if (active && data) setDelegations(data.map(mapDeleg));
    };
    load();
    const ch = supabase.channel('deleg-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'delegations' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Planning : rendez-vous + congés */
  useEffect(() => {
    if (profile?.type !== 'admin' && profile?.type !== 'client') return;
    let active = true;
    const load = async () => {
      const [a, b] = await Promise.all([
        supabase.from('rdv').select('*'),
        supabase.from('conges').select('*'),
      ]);
      if (!active) return;
      if (a.data) setRdv(a.data.map(mapRdv));
      if (b.data) setConges(b.data.map(mapConge));
    };
    load();
    const ch = supabase.channel('planning-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rdv' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conges' }, load)
      .subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [profile]);

  /* Actions */
  const logout = async () => { await supabase.auth.signOut(); seen.current = new Set(); setPath('/'); window.history.replaceState({}, '', '/'); };

  const createMission = async (p) => {
    const { error } = await supabase.from('missions').insert({
      client_id: profile.id, client_company: profile.company,
      lieu: p.lieu, immat: p.immat, tyre_type: p.type, tyre_position: p.pos,
      tel_chauffeur: p.tel, message: p.message || null, status: 'envoyee',
      fourniture: p.fourniture || null,
      stock_id: p.stockId || null,
      champs_perso: p.champsPerso || null,
    });
    if (error) { flash('Erreur : ' + error.message); return false; }
    return true;
  };
  const advance = async (id, status) => {
    const step = PREST_NEXT[status]; if (!step) return;
    await supabase.from('missions').update({ status: step.to }).eq('id', id);
  };
  const assign = async (id, prestId) => {
    const p = accounts.find((a) => a.id === prestId);
    await supabase.from('missions').update({ status: 'assignee', assigned_to: prestId, assigned_name: p ? p.company : '' }).eq('id', id);
  };
  const takeCharge = async (id) => {
    // L'admin prend la mission : statut direct "prise_en_charge" (pas "assignee")
    // => le déclencheur d'appel (qui ne réagit qu'à "assignee") ne se déclenche pas : pas de double appel.
    await supabase.from('missions').update({ status: 'prise_en_charge', assigned_to: profile.id, assigned_name: 'Guido' }).eq('id', id);
    flash('Mission prise en charge');
  };
  const decline = async (m) => {
    if (!window.confirm(`Décliner la demande de ${m.clientCompany} (${m.immat}) ?\nLe client en sera informé et la mission n'apparaîtra plus dans vos interventions.`)) return;
    await supabase.from('missions').update({ status: 'declinee' }).eq('id', m.id);
    flash('Demande déclinée');
  };
  const createAccount = async (data) => {
    const { data: res, error } = await supabase.functions.invoke('creer-compte', { body: data });
    if (error) return { error: error.message };
    if (res?.error) return { error: res.error };
    if (res?.profileId && res?.inviteLink) setInvites((x) => ({ ...x, [res.profileId]: res.inviteLink }));
    flash("Compte créé — lien d'invitation prêt");
    return { ok: true };
  };
  const regenLink = async (account) => {
    const { data: res, error } = await supabase.functions.invoke('regenerer-lien', { body: { email: account.email } });
    if (error) { flash('Erreur : ' + error.message); return; }
    if (res?.error) { flash('Erreur : ' + res.error); return; }
    if (res?.inviteLink) { setInvites((x) => ({ ...x, [account.id]: res.inviteLink })); flash('Nouveau lien généré'); }
  };
  const setStatus = async (id, status) => { await supabase.from('profiles').update({ status }).eq('id', id); };
  const removeAccount = async (id) => { await supabase.from('profiles').delete().eq('id', id); };
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); flash('Lien copié'); } catch (_) { flash('Sélectionnez le lien pour le copier'); } };

  const stockCreate = async (payload) => {
    const { error } = await supabase.from('stock').insert(payload);
    if (error) return { error: error.message };
    flash('Référence ajoutée'); return { ok: true };
  };
  const stockUpdate = async (id, payload) => {
    const { error } = await supabase.from('stock').update(payload).eq('id', id);
    if (error) return { error: error.message };
    flash('Référence mise à jour'); return { ok: true };
  };
  const stockDelete = async (id) => { await supabase.from('stock').delete().eq('id', id); };
  const stockAdjust = async (id, delta) => {
    const item = stock.find((s) => s.id === id);
    if (!item) return;
    const q = Math.max(0, (item.quantite || 0) + delta);
    await supabase.from('stock').update({ quantite: q }).eq('id', id);
  };
  const authToggle = async (clientId, stockId, allowed) => {
    if (allowed) await supabase.from('client_stock').insert({ client_id: clientId, stock_id: stockId });
    else await supabase.from('client_stock').delete().eq('client_id', clientId).eq('stock_id', stockId);
  };
  const saveContact = async (fields) => {
    await supabase.from('parametres').update({ contact_email: fields.email, contact_phone: fields.phone, contact_adresse: fields.adresse, updated_at: new Date().toISOString() }).eq('id', 1);
    flash('Coordonnées mises à jour');
  };

  const orgStatut = async (org, statut) => {
    const { error } = await supabase.from('organisations').update({ statut }).eq('id', org.id);
    if (error) { flash('Action impossible'); return; }
    setOrganisations((list) => list.map((o) => (o.id === org.id ? { ...o, statut } : o)));
    flash(statut === 'suspendu' ? 'Espace suspendu' : statut === 'actif' ? 'Espace activé' : 'Statut mis à jour');
  };
  const creerEspace = async ({ orgNom, adminNom, email, phone }) => {
    const { data: { session } } = await supabase.auth.getSession();
    const { data: res, error } = await supabase.functions.invoke('creer-espace', {
      body: { orgNom, adminNom, email, phone },
      headers: session ? { Authorization: `Bearer ${session.access_token}` } : {},
    });
    if (error) {
      let msg = error.message || 'Création impossible';
      try { const body = await error.context.json(); if (body && body.error) msg = body.error; } catch (e) {}
      return { error: msg };
    }
    if (res?.error) return { error: res.error };
    flash("Espace créé — lien d'invitation prêt");
    return { ok: true, inviteLink: res?.inviteLink };
  };
  const orgSave = async ({ nom }) => {
    if (!profile?.organisationId) return;
    const { error } = await supabase.from('organisations').update({ nom }).eq('id', profile.organisationId);
    if (error) { flash('Enregistrement impossible'); return; }
    setOrganisation((o) => (o ? { ...o, nom } : o));
    flash('Organisation mise à jour');
  };
  const orgLogoUpload = async (file) => {
    if (!profile?.organisationId) return;
    try {
      if (!file.type.startsWith('image/')) { flash('Le logo doit être une image'); return; }
      const ext = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '');
      const path = `${profile.organisationId}/logo-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('logos').upload(path, file, { contentType: file.type, upsert: true });
      if (upErr) { flash('Envoi du logo impossible'); return; }
      const { data: pub } = supabase.storage.from('logos').getPublicUrl(path);
      const url = pub?.publicUrl;
      const { error } = await supabase.from('organisations').update({ logo_url: url }).eq('id', profile.organisationId);
      if (error) { flash('Enregistrement du logo impossible'); return; }
      setOrganisation((o) => (o ? { ...o, logoUrl: url } : o));
      flash('Logo mis à jour');
    } catch (e) { flash('Envoi du logo impossible'); }
  };

  const factureUpload = async ({ clientId, numero, dateF, file }) => {
    try {
      if (file.type !== 'application/pdf') return { error: 'Le fichier doit être un PDF.' };
      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${clientId}/${Date.now()}-${safe}`;
      const { error: upErr } = await supabase.storage.from('factures').upload(path, file, { contentType: 'application/pdf' });
      if (upErr) return { error: upErr.message };
      const { error: insErr } = await supabase.from('factures').insert({ client_id: clientId, numero, date_facture: dateF, fichier_path: path });
      if (insErr) { await supabase.storage.from('factures').remove([path]); return { error: insErr.message }; }
      flash('Facture déposée');
      return { ok: true };
    } catch (e) { return { error: String(e) }; }
  };
  const factureDelete = async (f) => {
    if (!window.confirm(`Supprimer la facture ${f.numero} ? Cette action est définitive.`)) return;
    await supabase.storage.from('factures').remove([f.path]);
    await supabase.from('factures').delete().eq('id', f.id);
    flash('Facture supprimée');
  };
  const factureOpen = async (f) => {
    const { data, error } = await supabase.storage.from('factures').createSignedUrl(f.path, 120);
    if (error || !data?.signedUrl) { flash('Impossible d\'ouvrir la facture'); return; }
    window.open(data.signedUrl, '_blank');
  };

  const devisSave = async ({ clientId, numero, date, validite, lignes, tva, totalHT, totalTVA, totalTTC, note }) => {
    const { error } = await supabase.from('devis').insert({
      client_id: clientId, numero, date_devis: date, validite,
      lignes, tva, total_ht: totalHT, total_tva: totalTVA, total_ttc: totalTTC,
      note: note || null, statut: 'envoye',
    });
    if (error) return { error: error.message };
    flash('Devis créé');
    return { ok: true };
  };
  const devisDelete = async (d) => {
    if (!window.confirm(`Supprimer le devis ${d.numero} ? Cette action est définitive.`)) return;
    await supabase.from('devis').delete().eq('id', d.id);
    flash('Devis supprimé');
  };
  const devisPDF = async (d) => {
    const cl = accounts.find((a) => a.id === d.clientId);
    await downloadDevisPDF({ devis: d, clientNom: cl ? cl.company : (profile?.company || '') });
  };
  const devisRepondre = async (d, reponse) => {
    if (reponse === 'refuse' && !window.confirm('Refuser ce devis ?')) return;
    const { error } = await supabase.rpc('devis_repondre', { did: d.id, reponse });
    if (error) { flash('Action impossible'); return; }
    flash(reponse === 'accepte' ? 'Devis accepté' : 'Devis refusé');
  };
  const saveChamps = async (clientId, champs) => {
    await supabase.from('client_champs').upsert({ client_id: clientId, champs }, { onConflict: 'client_id' });
    flash('Champs enregistrés');
  };
  const toggleParc = async (client, actif) => {
    if (actif) await supabase.from('parc_clients').insert({ client_id: client.id });
    else await supabase.from('parc_clients').delete().eq('client_id', client.id);
    flash(actif ? 'Suivi de parc activé' : 'Suivi de parc désactivé');
  };
  const vehiculeAdd = async ({ clientId, immat, vtype }) => {
    const { error } = await supabase.from('vehicules').insert({ client_id: clientId, immat, vtype });
    if (error) flash('Erreur : ' + error.message); else flash('Véhicule ajouté');
  };
  const vehiculeDelete = async (v) => {
    if (!window.confirm(`Supprimer le véhicule ${v.immat} ? Cette action est définitive.`)) return;
    await supabase.from('vehicules').delete().eq('id', v.id);
    flash('Véhicule supprimé');
  };
  const vehiculeConfigSave = async (vehiculeId, essieux, removeEssieuNum) => {
    const { error } = await supabase.from('vehicules').update({ essieux }).eq('id', vehiculeId);
    if (error) { flash('Erreur : ' + error.message); return; }
    if (removeEssieuNum) await supabase.from('pneus_vehicule').delete().eq('vehicule_id', vehiculeId).eq('essieu', removeEssieuNum);
  };
  const pneuSave = async ({ vehiculeId, clientId, essieu, pos, marque, dimension, profondeur, etat, nature }) => {
    const { error } = await supabase.from('pneus_vehicule').upsert(
      { vehicule_id: vehiculeId, client_id: clientId, essieu, pos, marque, dimension, profondeur, etat, nature },
      { onConflict: 'vehicule_id,essieu,pos' }
    );
    if (error) flash('Erreur : ' + error.message); else flash('Pneu enregistré');
  };
  const pneuDelete = async (p) => {
    await supabase.from('pneus_vehicule').delete().eq('id', p.id);
    flash('Pneu retiré');
  };
  const applyPermut = async (slots) => {
    for (const s of slots) {
      await supabase.from('pneus_vehicule').upsert(
        { vehicule_id: s.vehiculeId, client_id: s.clientId, essieu: s.essieu, pos: s.pos, marque: s.cur.marque, dimension: s.cur.dimension, profondeur: s.cur.profondeur, etat: s.cur.etat, nature: s.cur.nature },
        { onConflict: 'vehicule_id,essieu,pos' }
      );
    }
    flash('Permutations appliquées');
  };
  const intervAdd = async ({ vehiculeId, clientId, date, type, types, note, emplacements, kilometrage, intervenant, details }) => {
    const { error } = await supabase.from('interventions').insert({ vehicule_id: vehiculeId, client_id: clientId, date, type, types, note, emplacements, kilometrage, intervenant, details });
    if (error) flash('Erreur : ' + error.message); else flash('Intervention enregistrée');
  };
  const intervDelete = async (it) => {
    if (!window.confirm('Supprimer cette intervention ?')) return;
    await supabase.from('interventions').delete().eq('id', it.id);
    flash('Intervention supprimée');
  };
  /* Planning — admin */
  const rdvAdd = async ({ clientId, date, moment, note }) => {
    const { error } = await supabase.from('rdv').insert({ client_id: clientId, date, moment, note, statut: 'confirme', origine: 'admin' });
    if (error) flash('Erreur : ' + error.message); else flash('Rendez-vous planifié');
  };
  const rdvStatut = async (id, statut) => {
    await supabase.from('rdv').update({ statut }).eq('id', id);
    flash(statut === 'confirme' ? 'Rendez-vous confirmé' : 'Demande refusée');
  };
  const rdvDelete = async (id) => {
    if (!window.confirm('Supprimer ce rendez-vous ?')) return;
    await supabase.from('rdv').delete().eq('id', id);
    flash('Rendez-vous supprimé');
  };
  const congeAdd = async ({ debut, fin, motif, type }) => {
    const { error } = await supabase.from('conges').insert({ debut, fin, motif, type });
    if (error) flash('Erreur : ' + error.message); else flash('Période bloquée');
  };
  const congeDelete = async (id) => {
    if (!window.confirm('Supprimer cette période de congés ?')) return;
    await supabase.from('conges').delete().eq('id', id);
    flash('Période supprimée');
  };
  const delegToggle = async (prestataireId, client, on) => {
    if (on) {
      const { error } = await supabase.from('delegations').insert({ prestataire_id: prestataireId, client_id: client.id, client_nom: client.company });
      if (error) flash('Erreur : ' + error.message); else flash('Parc délégué');
    } else {
      await supabase.from('delegations').delete().eq('prestataire_id', prestataireId).eq('client_id', client.id);
      flash('Délégation retirée');
    }
  };
  /* Planning — client */
  const rdvRequest = async ({ date, moment, note }) => {
    const { error } = await supabase.from('rdv').insert({ client_id: profile.id, date, moment, note, statut: 'demande', origine: 'client' });
    if (error) flash('Erreur : ' + error.message); else flash('Demande envoyée');
  };
  const rdvCancel = async (id) => {
    await supabase.from('rdv').delete().eq('id', id);
    flash('Demande annulée');
  };

  const enableAlerts = async () => {
    unlockAudio();
    const r = await activerNotifications(profile.id);
    if (r.ok) { setAlertsState('on'); flash('Alertes activées'); } else flash(r.msg);
  };

  /* Rendu */
  if (recovery) {
    return <><GlobalStyle /><Reinitialiser onDone={() => { setRecovery(false); window.history.replaceState({}, '', '/'); setPath('/'); }} /></>;
  }
  if (path.startsWith('/bienvenue')) {
    return <><GlobalStyle /><Bienvenue hasSession={!!session} onDone={() => { window.history.replaceState({}, '', '/'); setPath('/'); }} /></>;
  }
  if (!ready) {
    return <><GlobalStyle /><div style={{ minHeight: '100dvh', background: c.asphalt, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.6)' }}>Chargement…</div></>;
  }
  if (!session || !profile) {
    return <><GlobalStyle /><Login /></>;
  }
  if (profile.status === 'suspendu') {
    return <><GlobalStyle /><div style={{ minHeight: '100dvh', background: c.asphalt, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, textAlign: 'center' }}>
      <ShieldCheck size={40} color={c.amber} /><div style={{ fontSize: 16 }}>Votre compte est suspendu. Contactez Guido.</div>
      <button onClick={logout} style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontWeight: 600 }}>Se déconnecter</button>
    </div></>;
  }
  if (profile.status === 'invite') {
    return <><GlobalStyle /><div style={{ minHeight: '100dvh', background: c.asphalt, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, textAlign: 'center' }}>
      <Clock size={40} color={c.amber} />
      <div style={{ fontSize: 17, fontWeight: 700 }}>Compte en attente de validation</div>
      <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', maxWidth: 300, lineHeight: 1.5 }}>Votre inscription a bien été reçue. Vous pourrez accéder à Guido dès qu'elle aura été validée.</div>
      <button onClick={logout} style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontWeight: 600 }}>Se déconnecter</button>
    </div></>;
  }

  if (organisation && organisation.statut === 'suspendu' && !profile.isSuper) {
    return <><GlobalStyle /><div style={{ minHeight: '100dvh', background: c.asphalt, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, textAlign: 'center' }}>
      <CalendarX size={40} color={c.amber} />
      <div style={{ fontSize: 17, fontWeight: 700 }}>Espace suspendu</div>
      <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', maxWidth: 320, lineHeight: 1.5 }}>L'accès à cet espace est momentanément suspendu. Contactez Guido pour le réactiver.</div>
      <button onClick={logout} style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontWeight: 600 }}>Se déconnecter</button>
    </div></>;
  }

  if (profile.type === 'admin') {
    return <><GlobalStyle /><AdminShell profile={profile} accounts={accounts} missions={missions} invites={invites}
      onCreate={createAccount} onCopy={copy} onStatus={setStatus} onDelete={removeAccount} onAssign={assign} onLogout={logout} toast={toast}
      onEnableAlerts={enableAlerts} alertsState={alertsState}
      stock={stock} onStockCreate={stockCreate} onStockUpdate={stockUpdate} onStockDelete={stockDelete} onStockAdjust={stockAdjust}
      clientStock={clientStock} onToggleAuth={authToggle} onTakeCharge={takeCharge} onAdvance={advance} onRegenLink={regenLink} contact={contact} onSaveContact={saveContact} onDecline={decline}
      factures={factures} onFactureUpload={factureUpload} onFactureDelete={factureDelete} onFactureOpen={factureOpen}
      devis={devis} onDevisSave={devisSave} onDevisDelete={devisDelete} onDevisPDF={devisPDF}
      organisation={organisation} onSaveOrg={orgSave} onUploadLogo={orgLogoUpload}
      organisations={organisations} onOrgStatut={orgStatut} onCreerEspace={creerEspace}
      champsConfig={champsConfig} onSaveChamps={saveChamps}
      parcClients={parcClients} onToggleParc={toggleParc}
      vehicules={vehicules} onVehiculeAdd={vehiculeAdd} onVehiculeDelete={vehiculeDelete}
      pneusVeh={pneusVeh} onPneuConfig={vehiculeConfigSave} onPneuSave={pneuSave} onPneuDelete={pneuDelete}
      interventions={interventions} onIntervAdd={intervAdd} onIntervDelete={intervDelete}
      rdv={rdv} conges={conges} onRdvAdd={rdvAdd} onRdvStatut={rdvStatut} onRdvDelete={rdvDelete} onCongeAdd={congeAdd} onCongeDelete={congeDelete}
      delegations={delegations} onDelegToggle={delegToggle} onApplyPermut={applyPermut} />
      {alertMission && (
        <AlarmOverlay
          mission={alertMission}
          title="NOUVELLE DEMANDE"
          actionLabel="J'ai vu — répartir"
          onAccept={async () => { setAlertMission(null); }}
        />
      )}
    </>;
  }

  return (
    <>
      <GlobalStyle />
      <FieldShell user={profile} onLogout={logout} contact={contact} organisation={organisation} factures={factures} onFactureOpen={factureOpen} devis={devis} onDevisPDF={devisPDF} onDevisRepondre={devisRepondre} parcAutorise={parcClients.includes(profile.id)} vehicules={vehicules} pneusVeh={pneusVeh} interventions={interventions} rdv={rdv} conges={conges} onRdvRequest={rdvRequest} onRdvCancel={rdvCancel} delegations={delegations} onPneuSave={pneuSave} onPneuDelete={pneuDelete} onIntervAdd={intervAdd} onIntervDelete={intervDelete}>
        {profile.type === 'client'
          ? <ClientView missions={missions} onSend={createMission} stock={stock.filter((s) => clientStock.some((r) => r.stock_id === s.id))} onEnableAlerts={enableAlerts} alertsState={alertsState} champs={champsConfig[profile.id] || []} />
          : <PrestataireView missions={missions} onAdvance={advance} alertMission={alertMission} onDismissAlert={() => setAlertMission(null)} onEnableAlerts={enableAlerts} alertsState={alertsState} />}
      </FieldShell>
      {toast && <div className="pop" style={{ position: 'fixed', bottom: 22, left: '50%', transform: 'translateX(-50%)', background: c.ink, color: '#fff', borderRadius: 12, padding: '11px 18px', fontSize: 14, fontWeight: 600, zIndex: 60 }}>{toast}</div>}
    </>
  );
}
