import React, { useState } from "react";
import {
  Search, Upload, TrendingUp, Building2, Zap, Droplets, Layers, Cable, Wind,
  CheckCircle2, Database, Sparkles, MapPin, Clock, Calendar, Ruler, ArrowRight,
  Scale, Gavel, ChevronRight, ThumbsUp, ThumbsDown, AlertTriangle,
} from "lucide-react";

/* =============================================================================
   InspectIQ — Outil pour gestionnaires d'actifs immobiliers (démo challenge SECO)
   Charte reconstituée d'après groupseco.lu (bleu navy SECO).
   Données illustratives ; sources publiques et reproductibles.

   Deux pages, deux moments du métier :
     • Acquisition          — due diligence + recommandation sur un bien candidat
     • Veille réglementaire — suivi des échéances sur le parc déjà détenu

   Architecture du fichier :
     1. Design tokens
     2. Données de démo (candidats à l'acquisition + portefeuille détenu)
     3. Logique métier (recommandation, diagnostics, statuts, agenda réglementaire)
     4. Composants génériques
     5. Sections — page Acquisition
     6. Sections — page Veille réglementaire
     7. App (navigation + état)
   ========================================================================== */

// 1. ─────────────────────────────────────────────────────────── DESIGN TOKENS
const T = {
  navy: "#163E6E", navyDeep: "#0E2A4D", blue: "#2B5797", blueSoft: "#E9F0F8",
  accent: "#C6D600", ink: "#1A2536", slate: "#566578", faint: "#93A1B5",
  mist: "#F3F6FA", line: "#DBE3EE", white: "#FFFFFF",
  red: "#D24A3A", amber: "#DD9226", green: "#3C9E68",
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap');
*{box-sizing:border-box;}
@keyframes spin{to{transform:rotate(360deg);}}
@keyframes fade{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}
.fade{animation:fade .5s ease both;}
.card{transition:box-shadow .2s ease;}
.card:hover{box-shadow:0 6px 24px rgba(22,62,110,.09);}
.btn{transition:filter .15s ease,transform .1s ease;}
.btn:hover{filter:brightness(1.05);}
.btn:active{transform:translateY(1px);}
.chip:hover{border-color:${T.blue};color:${T.blue};}
.tab:hover{color:#fff;}
`;

const FONT_DISPLAY = "Archivo, system-ui, sans-serif";
const FONT_BODY = "Inter, system-ui, sans-serif";
const cardBase = { background: T.white, border: `1px solid ${T.line}`, borderRadius: 16 };
const CURRENT_YEAR = 2026;

// 2. ──────────────────────────────────────────────────────── DONNÉES DE DÉMO
// Biens candidats à l'acquisition (page Acquisition)
const CANDIDATES = {
  liege: {
    name: "Immeuble de rapport — rue de la Gare 42",
    city: "Liège", country: "BE", year: 1968, type: "Résidentiel collectif",
    units: 9, surface: 1240, peb: "F", pebVal: 412, score: 36,
    capex: 685000, askingPrice: 1450000, heating: "mazout", elecConform: false,
    sources: ["Rapport d'inspection (PDF · OCR)", "PEB Wallonie — ODWB", "Statbel — permis", "Géocodage BAN"],
    postes: [
      { label: "Performance énergétique", icon: Zap, sev: 90, note: "Classe F, passoire énergétique." },
      { label: "Toiture / étanchéité", icon: Droplets, sev: 85, note: "Infiltrations actives au 3e étage." },
      { label: "Structure / gros œuvre", icon: Layers, sev: 78, note: "Fissures actives, tassement suspecté." },
      { label: "Électricité", icon: Cable, sev: 71, note: "Tableau non conforme, terre incomplète." },
      { label: "Façade / enveloppe", icon: Building2, sev: 62, note: "Joints dégradés, non isolée." },
      { label: "CVC / ventilation", icon: Wind, sev: 48, note: "Chaudière mazout 2003." },
    ],
    capexBreakdown: [
      { cat: "Réglementaire", label: "Isolation thermique de l'enveloppe", amount: 210000, note: "Trajectoire EPBD — sortie du statut passoire (PEB F)." },
      { cat: "Réglementaire", label: "Remplacement chauffage mazout → PAC", amount: 95000, note: "Interdiction de pose d'une chaudière mazout (06/2025)." },
      { cat: "Réglementaire", label: "Mise en conformité électrique", amount: 45000, note: "Contrôle AREI obligatoire à la vente." },
      { cat: "Réglementaire", label: "Désamiantage ponctuel", amount: 30000, note: "Bâti antérieur à 2001." },
      { cat: "État initial", label: "Réfection étanchéité toiture", amount: 140000, note: "Infiltrations actives relevées à l'inspection." },
      { cat: "État initial", label: "Reprise structurelle (fissures)", amount: 120000, note: "Tassement différentiel suspecté." },
      { cat: "État initial", label: "Ravalement façade / joints", amount: 45000, note: "Joints dégradés, enveloppe vétuste." },
    ],
    extracted: [
      { f: "Année de construction", v: "1968", c: 0.97 },
      { f: "Surface plancher", v: "1 240 m²", c: 0.91 },
      { f: "Défauts majeurs", v: "11", c: 0.88 },
      { f: "Classe énergétique", v: "F (412 kWh/m²·an)", c: 0.99 },
    ],
  },
  belval: {
    name: "Résidence neuve — quartier Belval",
    city: "Esch-sur-Alzette", country: "LU", year: 2019, type: "Résidentiel collectif",
    units: 24, surface: 2980, peb: "B", pebVal: 78, score: 84,
    capex: 92000, askingPrice: 9200000, heating: "pac", elecConform: true,
    sources: ["Rapport d'inspection (PDF · OCR)", "BD-L-BATI3D — ACT", "STATEC — logements", "Géocodage BAN"],
    postes: [
      { label: "Structure / gros œuvre", icon: Layers, sev: 12, note: "Aucun désordre relevé." },
      { label: "Électricité", icon: Cable, sev: 10, note: "Conforme, contrôle à jour." },
      { label: "Performance énergétique", icon: Zap, sev: 20, note: "Classe B, très bon niveau." },
      { label: "Toiture / étanchéité", icon: Droplets, sev: 18, note: "Étanchéité récente." },
      { label: "Façade / enveloppe", icon: Building2, sev: 22, note: "Bardage bon état." },
      { label: "CVC / ventilation", icon: Wind, sev: 25, note: "PAC + VMC double flux." },
    ],
    capexBreakdown: [
      { cat: "Réglementaire", label: "Passeport énergétique + ajustements", amount: 12000, note: "Mise à jour réglementaire (LU)." },
      { cat: "État initial", label: "Maintenance PAC / VMC double flux", amount: 25000, note: "Entretien préventif des systèmes." },
      { cat: "État initial", label: "Reprise de joints de façade", amount: 30000, note: "Points de calfeutrement à reprendre." },
      { cat: "État initial", label: "Maintenance toiture & divers", amount: 25000, note: "Surveillance et petits travaux." },
    ],
    extracted: [
      { f: "Année de construction", v: "2019", c: 0.99 },
      { f: "Surface plancher", v: "2 980 m²", c: 0.95 },
      { f: "Défauts majeurs", v: "1", c: 0.93 },
      { f: "Classe énergétique", v: "B (78 kWh/m²·an)", c: 0.99 },
    ],
  },
};

const EXAMPLES = [
  { key: "liege", label: "Immeuble 1968 — Liège (BE)" },
  { key: "belval", label: "Résidence 2019 — Belval (LU)" },
];

// Actifs déjà détenus par le gestionnaire (page Veille réglementaire)
const PORTFOLIO = [
  { name: "Tour Belair", city: "Luxembourg", country: "LU", year: 2015, peb: "C", heating: "gaz", surface: 4200, units: 38 },
  { name: "Résidence Schuman", city: "Liège", country: "BE", year: 1985, peb: "E", heating: "gaz", surface: 2100, units: 14 },
  { name: "Le Familistère", city: "Namur", country: "BE", year: 1972, peb: "F", heating: "mazout", surface: 1650, units: 11 },
  { name: "Cloche d'Or Offices", city: "Luxembourg", country: "LU", year: 2009, peb: "D", heating: "gaz", surface: 6800, units: 1 },
];

// 3. ──────────────────────────────────────────────────────── LOGIQUE MÉTIER
/** Recommandation d'acquisition dérivée de l'indice santé et du capex. */
function buildRecommendation(b) {
  const adj = Math.round((b.capex / b.askingPrice) * 100);
  const capexK = (b.capex / 1000).toFixed(0);
  if (b.score >= 70)
    return { label: "Acquisition recommandée", color: T.green, Icon: ThumbsUp,
      line: `Actif sain. Capex de maintien limité (~${capexK} k€). Aucune dette réglementaire lourde.`,
      reco: "Procéder à l'acquisition et mettre en place un plan de maintenance préventif." };
  if (b.score >= 50)
    return { label: "Acquérir sous conditions", color: T.amber, Icon: Scale,
      line: `Risque modéré. Capex à intégrer dans la négociation (~${capexK} k€).`,
      reco: `Négocier une décote d'environ ${adj}% du prix pour couvrir les travaux.` };
  return { label: "Acquisition déconseillée en l'état", color: T.red, Icon: ThumbsDown,
    line: `Risque technique élevé et dette réglementaire. Capex ~${capexK} k€ (≈ ${adj}% du prix demandé).`,
    reco: `N'acquérir qu'avec une décote forte (≥ ${adj}%) ou écarter le dossier.` };
}

/** Diagnostics imposés par la réglementation, déclenchés par les caractéristiques du bien. */
function buildDiagnostics(b) {
  const isBE = b.country === "BE";
  const d = [];
  if (["E", "F", "G"].includes(b.peb))
    d.push({ t: "Audit énergétique + plan de rénovation", urg: "Critique",
      driver: "EPBD IV (dir. 2024/1275) — trajectoire de sortie des passoires, transposition d'ici mai 2026",
      deadline: "Échéances 2030–2033", mission: "Audit énergétique réglementaire" });
  if (b.heating === "mazout")
    d.push({ t: "Étude de remplacement du chauffage", urg: "Élevée",
      driver: isBE ? "Interdiction de pose d'une chaudière mazout (06/2025) ; gaz à partir de 2030" : "Sortie des combustibles fossiles (EPBD IV)",
      deadline: "Au prochain remplacement", mission: "Étude PAC / chauffage décarboné" });
  if (b.year < 2001)
    d.push({ t: "Repérage amiante", urg: "Élevée",
      driver: "Obligation de repérage avant travaux pour le bâti antérieur à 2001",
      deadline: "Avant tout chantier", mission: "Inventaire amiante" });
  if (isBE && !b.elecConform)
    d.push({ t: "Contrôle de conformité électrique", urg: "Élevée",
      driver: "Contrôle AREI/RGIE obligatoire lors de la vente (Belgique)",
      deadline: "Avant l'acte de vente", mission: "Contrôle électrique agréé" });
  if (!isBE)
    d.push({ t: "Passeport énergétique", urg: ["A", "B", "C"].includes(b.peb) ? "Standard" : "Élevée",
      driver: "Passeport énergétique obligatoire à la vente/location (Luxembourg)",
      deadline: "Avant transaction", mission: "Établissement du passeport énergétique" });
  if (b.units > 1)
    d.push({ t: "Réception périodique réglementaire", urg: "Standard",
      driver: "Contrôles périodiques (sécurité, incendie, levage) sur immeuble collectif",
      deadline: "Cycle réglementaire", mission: "Réception périodique en organisme agréé" });
  return d;
}

/** Échéances réglementaires datées applicables à un actif détenu. */
function buildAssetMilestones(a) {
  const m = [];
  if (a.heating === "mazout")
    m.push({ year: 2025, label: "Interdiction de pose d'une chaudière mazout", mission: "Étude PAC / chauffage décarboné", urg: "Élevée" });
  m.push({ year: 2026, label: "Transposition EPBD IV", mission: "Mise à jour du diagnostic de conformité", urg: "Standard" });
  if (["gaz", "mazout"].includes(a.heating))
    m.push({ year: 2030, label: "Fin des chaudières fossiles neuves", mission: "Plan de décarbonation du chauffage", urg: "Élevée" });
  if (["E", "F", "G"].includes(a.peb))
    m.push({ year: 2033, label: "Sanctions passoires énergétiques (F/G)", mission: "Audit énergétique + rénovation", urg: "Critique" });
  return m.sort((x, y) => x.year - y.year);
}

/** Statut de conformité synthétique d'un actif. */
function assetStatus(a) {
  if (["F", "G"].includes(a.peb) || a.heating === "mazout") return { label: "Action urgente", color: T.red };
  if (["D", "E"].includes(a.peb) || a.heating === "gaz") return { label: "À surveiller", color: T.amber };
  return { label: "Conforme", color: T.green };
}

/** Prochaine échéance à venir (ou la plus proche dans le temps). */
function nextMilestone(a) {
  const ms = buildAssetMilestones(a);
  return ms.find((m) => m.year >= CURRENT_YEAR) || ms[0];
}

/** Agenda réglementaire consolidé : regroupe les échéances du parc par année + obligation. */
function buildAgenda(portfolio) {
  const map = {};
  portfolio.forEach((a) =>
    buildAssetMilestones(a).forEach((m) => {
      const key = `${m.year}|${m.label}`;
      if (!map[key]) map[key] = { year: m.year, label: m.label, mission: m.mission, urg: m.urg, assets: [] };
      map[key].assets.push(a.name);
    })
  );
  return Object.values(map).sort((x, y) => x.year - y.year);
}

// Échelles de couleur partagées : sévérité (0–100), urgence (libellé), formatage € (milliers)
const severityColor = (s) => (s >= 65 ? T.red : s >= 40 ? T.amber : T.green);
const urgencyColor = (u) => (u === "Critique" ? T.red : u === "Élevée" ? T.amber : T.green);
const fmtK = (n) => `${(n / 1000).toFixed(0)} k€`;

// 4. ─────────────────────────────────────────────────── COMPOSANTS GÉNÉRIQUES
const Card = ({ children, style, className = "" }) => (
  <div className={`card ${className}`} style={{ ...cardBase, ...style }}>{children}</div>
);

const Eyebrow = ({ children }) => (
  <p style={{ color: T.blue, fontWeight: 600, fontSize: 12, letterSpacing: 1.4, textTransform: "uppercase", margin: "0 0 10px" }}>{children}</p>
);

const SectionTitle = ({ icon: Icon, children }) => (
  <h3 style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 18, color: T.navy, margin: "0 0 12px", display: "flex", alignItems: "center", gap: 9 }}>
    {Icon && <Icon size={18} color={T.blue} />}{children}
  </h3>
);

const Section = ({ children }) => <section style={{ marginTop: 30 }}>{children}</section>;

const Pill = ({ color, children }) => (
  <span style={{ background: `${color}16`, color, fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 11 }}>{children}</span>
);

const PebBadge = ({ peb, size = 30 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 4, background: ["A", "B", "C"].includes(peb) ? T.green : ["D", "E"].includes(peb) ? T.amber : T.red, display: "flex", alignItems: "center", justifyContent: "center", color: T.white, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size / 2 }}>{peb}</div>
);

function Gauge({ score }) {
  const r = 70, cx = 90, cy = 90, circ = Math.PI * r;
  // L'indice est une "santé" : un score haut est bon, on inverse donc pour réutiliser severityColor
  const color = severityColor(100 - score);
  return (
    <svg viewBox="0 0 180 116" width="170" height="110" aria-label={`Indice santé ${score} sur 100`}>
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={T.line} strokeWidth="13" strokeLinecap="round" />
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={color} strokeWidth="13" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={circ * (1 - score / 100)} style={{ transition: "stroke-dashoffset 1s ease" }} />
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="36" fontWeight="800" fontFamily={FONT_DISPLAY} fill={T.navy}>{score}</text>
      <text x={cx} y={cy + 13} textAnchor="middle" fontSize="11" fontWeight="600" fontFamily={FONT_BODY} fill={T.faint} letterSpacing="1">/ 100</text>
    </svg>
  );
}

const StatCell = ({ icon: Icon, label, value, first }) => (
  <div style={{ flex: "1 1 150px", padding: "13px 18px", borderLeft: first ? "none" : `1px solid ${T.line}`, display: "flex", alignItems: "center", gap: 10 }}>
    <Icon size={17} color={T.blue} />
    <div>
      <div style={{ fontSize: 10.5, color: T.faint, textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 600, color: T.ink }}>{value}</div>
    </div>
  </div>
);

const CountryBadge = ({ country }) => (
  <span style={{ background: T.navy, color: T.white, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 12, padding: "3px 9px", borderRadius: 7 }}>
    {country === "BE" ? "BE" : "LU"}
  </span>
);

// 5. ──────────────────────────────────────────────── SECTIONS — ACQUISITION
function PropertyHeader({ b }) {
  const stats = [
    { icon: Calendar, label: "Année", value: b.year },
    { icon: Building2, label: "Typologie", value: b.type },
    { icon: Layers, label: "Lots", value: b.units },
    { icon: Ruler, label: "Surface", value: `${b.surface} m²` },
  ];
  return (
    <Card style={{ marginTop: 26, overflow: "hidden" }}>
      <div style={{ padding: "18px 20px 16px", display: "flex", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <span style={{ fontSize: 11.5, fontWeight: 600, color: T.blue, letterSpacing: 1.2, textTransform: "uppercase" }}>Bien analysé</span>
          <h2 style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 22, color: T.navy, margin: "4px 0 0", lineHeight: 1.15 }}>{b.name}</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, color: T.slate, fontSize: 13 }}>
            <MapPin size={14} color={T.blue} /> {b.city}
          </div>
        </div>
        <span style={{ background: T.navy, color: T.white, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 13, padding: "6px 12px", borderRadius: 8 }}>
          {b.country === "BE" ? "Belgique" : "Luxembourg"}
        </span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", borderTop: `1px solid ${T.line}`, background: T.mist }}>
        {stats.map((s, i) => <StatCell key={s.label} {...s} first={i === 0} />)}
      </div>
    </Card>
  );
}

function RecommendationBanner({ b }) {
  const r = buildRecommendation(b);
  return (
    <Card style={{ marginTop: 14, border: `1px solid ${r.color}55`, borderLeft: `5px solid ${r.color}`, padding: 20, display: "flex", gap: 18, alignItems: "flex-start" }}>
      <div style={{ width: 46, height: 46, borderRadius: 12, background: `${r.color}14`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <r.Icon size={24} color={r.color} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 20, color: r.color }}>{r.label}</span>
          <span style={{ fontSize: 12, color: T.faint }}>recommandation InspectIQ</span>
        </div>
        <p style={{ fontSize: 14, color: T.ink, margin: "8px 0 0", lineHeight: 1.5 }}>{r.line}</p>
        <p style={{ fontSize: 13.5, color: T.slate, margin: "6px 0 0", lineHeight: 1.5 }}>
          <strong style={{ color: T.navy }}>Recommandation : </strong>{r.reco}
        </p>
      </div>
    </Card>
  );
}

function KpiRow({ b, showCapex, onToggle }) {
  const kpi = { ...cardBase, padding: 16 };
  const kpiLabel = { fontSize: 11.5, fontWeight: 600, color: T.faint, textTransform: "uppercase", letterSpacing: 0.5, display: "block" };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginTop: 14 }}>
      <div className="card" style={kpi}>
        <span style={kpiLabel}>Indice santé</span>
        <div style={{ display: "flex", justifyContent: "center" }}><Gauge score={b.score} /></div>
      </div>
      <div className="card" style={kpi}>
        <span style={kpiLabel}>Énergie (PEB)</span>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
          <PebBadge peb={b.peb} size={56} />
          <div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 20, color: T.navy }}>{b.pebVal}</div>
            <div style={{ fontSize: 11.5, color: T.faint }}>kWh/m²·an</div>
          </div>
        </div>
      </div>
      <div className="card" style={kpi}>
        <span style={kpiLabel}>Capex 3 ans</span>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
          <TrendingUp size={18} color={T.blue} />
          <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 26, color: T.navy }}>{fmtK(b.capex)}</span>
        </div>
        <div style={{ fontSize: 11.5, color: T.faint, marginTop: 7 }}>≈ {Math.round(b.capex / b.surface)} €/m²</div>
        <button className="btn" onClick={onToggle} style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 4, background: "transparent", border: "none", color: T.blue, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: FONT_BODY, padding: 0 }}>
          {showCapex ? "Masquer le détail" : "Voir le détail"}
          <ChevronRight size={13} style={{ transform: showCapex ? "rotate(90deg)" : "none", transition: "transform .2s" }} />
        </button>
      </div>
    </div>
  );
}

function CapexDetail({ b }) {
  const reg = b.capexBreakdown.filter((x) => x.cat === "Réglementaire");
  const ini = b.capexBreakdown.filter((x) => x.cat === "État initial");
  const sum = (a) => a.reduce((s, x) => s + x.amount, 0);
  const regT = sum(reg), iniT = sum(ini), tot = regT + iniT;

  const Group = ({ title, color, items, total }) => (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span style={{ width: 9, height: 9, borderRadius: 3, background: color }} />
        <span style={{ fontWeight: 600, fontSize: 13.5, color: T.ink }}>{title}</span>
        <span style={{ marginLeft: "auto", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color }}>{fmtK(total)}</span>
      </div>
      {items.map((x) => (
        <div key={x.label} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "9px 0 9px 17px", borderTop: `1px solid ${T.line}` }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: T.ink, fontWeight: 500 }}>{x.label}</div>
            <div style={{ fontSize: 11.5, color: T.faint, marginTop: 1 }}>{x.note}</div>
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: T.slate, whiteSpace: "nowrap" }}>{fmtK(x.amount)}</span>
        </div>
      ))}
    </div>
  );

  return (
    <Card className="fade" style={{ marginTop: 14, padding: 18 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 9 }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 16, color: T.navy }}>Détail du capex sur 3 ans</span>
        <span style={{ marginLeft: "auto", fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 19, color: T.navy }}>{fmtK(tot)}</span>
      </div>
      <div style={{ display: "flex", height: 12, borderRadius: 6, overflow: "hidden", margin: "12px 0 9px" }}>
        <div style={{ width: `${(regT / tot) * 100}%`, background: T.blue }} />
        <div style={{ width: `${(iniT / tot) * 100}%`, background: T.navy }} />
      </div>
      <div style={{ display: "flex", gap: 18, fontSize: 12, color: T.slate, flexWrap: "wrap" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: T.blue }} />Conformité réglementaire — {Math.round((regT / tot) * 100)}%</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: T.navy }} />État initial du bâtiment — {Math.round((iniT / tot) * 100)}%</span>
      </div>
      <Group title="Mise en conformité réglementaire" color={T.blue} items={reg} total={regT} />
      <Group title="Remise en état (acquisition)" color={T.navy} items={ini} total={iniT} />
    </Card>
  );
}

function RiskList({ b }) {
  return (
    <Section>
      <Eyebrow>Diagnostic technique</Eyebrow>
      <SectionTitle>Risques par poste</SectionTitle>
      <Card style={{ overflow: "hidden" }}>
        {b.postes.map((p, i) => {
          const Icon = p.icon;
          return (
            <div key={p.label} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 16px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: `${severityColor(p.sev)}16`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={16} color={severityColor(p.sev)} />
              </div>
              <div style={{ width: 168, flexShrink: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5, color: T.ink }}>{p.label}</div>
                <div style={{ fontSize: 12, color: T.faint, marginTop: 1 }}>{p.note}</div>
              </div>
              <div style={{ flex: 1, height: 6, background: T.mist, borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${p.sev}%`, height: "100%", background: severityColor(p.sev), transition: "width 1s ease" }} />
              </div>
              <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: severityColor(p.sev), width: 26, textAlign: "right" }}>{p.sev}</span>
            </div>
          );
        })}
      </Card>
    </Section>
  );
}

function DiagnosticsList({ b }) {
  const diags = buildDiagnostics(b);
  return (
    <Section>
      <Eyebrow>Conformité — normes {b.country === "BE" ? "belges" : "luxembourgeoises"}</Eyebrow>
      <SectionTitle icon={Gavel}>Diagnostics à prévoir</SectionTitle>
      <p style={{ fontSize: 13, color: T.slate, margin: "0 0 14px", lineHeight: 1.5, maxWidth: 600 }}>
        Obligations déclenchées par les caractéristiques du bien et l'évolution réglementaire en vigueur.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {diags.map((d) => (
          <Card key={d.t} style={{ padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ width: 7, height: 7, borderRadius: 4, background: urgencyColor(d.urg), flexShrink: 0 }} />
              <span style={{ fontWeight: 600, fontSize: 14.5, color: T.ink }}>{d.t}</span>
              <Pill color={urgencyColor(d.urg)}>{d.urg}</Pill>
              <span style={{ marginLeft: "auto", fontSize: 12, color: T.faint, display: "flex", alignItems: "center", gap: 4 }}>
                <Clock size={12} /> {d.deadline}
              </span>
            </div>
            <p style={{ fontSize: 12.5, color: T.slate, margin: "8px 0 0 17px", lineHeight: 1.5 }}>
              <span style={{ color: T.blue, fontWeight: 600 }}>Déclencheur : </span>{d.driver}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "8px 0 0 17px", fontSize: 12.5, color: T.navy, fontWeight: 600 }}>
              <ChevronRight size={14} color={T.blue} /> Mission SECO : {d.mission}
            </div>
          </Card>
        ))}
      </div>
    </Section>
  );
}

function DataTransparency({ b }) {
  return (
    <Section>
      <Eyebrow>Transparence des données</Eyebrow>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div className="card" style={{ background: T.navy, borderRadius: 16, padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <Database size={15} color={T.accent} />
            <span style={{ color: T.white, fontWeight: 600, fontSize: 13.5 }}>Sources croisées</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {b.sources.map((s) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, color: "rgba(255,255,255,.85)", fontSize: 12.5 }}>
                <CheckCircle2 size={13} color={T.accent} /> {s}
              </div>
            ))}
          </div>
        </div>
        <Card style={{ padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <Sparkles size={15} color={T.blue} />
            <span style={{ fontWeight: 600, fontSize: 13.5, color: T.ink }}>Extrait par l'IA</span>
          </div>
          <p style={{ fontSize: 11.5, color: T.faint, margin: "0 0 8px" }}>OCR + LLM, avec confiance par champ.</p>
          {b.extracted.map((e, i) => (
            <div key={e.f} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <CheckCircle2 size={13} color={e.c > 0.9 ? T.green : T.amber} />
              <span style={{ fontSize: 12.5, color: T.slate, flex: 1 }}>{e.f}</span>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: T.ink }}>{e.v}</span>
              <span style={{ fontSize: 11, color: T.faint, width: 30, textAlign: "right" }}>{Math.round(e.c * 100)}%</span>
            </div>
          ))}
        </Card>
      </div>
    </Section>
  );
}

/** Page Acquisition complète. */
function AcquisitionPage({ b, loading, showCapex, onAnalyze, onToggleCapex }) {
  const chip = { background: T.white, border: `1px solid ${T.line}`, borderRadius: 20, padding: "7px 13px", fontSize: 12.5, fontWeight: 500, color: T.navy, cursor: "pointer", fontFamily: FONT_BODY };
  return (
    <>
      <div className="fade">
        <Eyebrow>Pour les gestionnaires d'actifs immobiliers</Eyebrow>
        <h1 style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 32, lineHeight: 1.12, margin: "0 0 10px", color: T.navy, maxWidth: 600 }}>
          Sécurisez votre décision d'acquisition
        </h1>
        <p style={{ color: T.slate, fontSize: 15, maxWidth: 540, margin: 0, lineHeight: 1.5 }}>
          InspectIQ croise le rapport d'inspection et les données publiques pour formuler une recommandation,
          chiffrer le capex et signaler les diagnostics imposés par la réglementation BE/LU.
        </p>
      </div>

      <Card style={{ padding: 18, marginTop: 22 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 240, display: "flex", alignItems: "center", gap: 10, background: T.mist, border: `1px solid ${T.line}`, borderRadius: 10, padding: "11px 13px" }}>
            <Search size={17} color={T.faint} />
            <input placeholder="Adresse du bien à analyser…" style={{ border: "none", background: "transparent", outline: "none", fontSize: 14, width: "100%", color: T.ink, fontFamily: FONT_BODY }} />
          </div>
          <button className="btn" style={{ display: "flex", alignItems: "center", gap: 8, background: T.white, color: T.navy, border: `1px solid ${T.line}`, borderRadius: 10, padding: "11px 15px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: FONT_BODY }}>
            <Upload size={15} /> Rapport PDF
          </button>
        </div>
        <div style={{ display: "flex", gap: 9, marginTop: 13, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: 12, color: T.faint }}>Exemples :</span>
          {EXAMPLES.map((ex) => (
            <button key={ex.key} className="btn chip" onClick={() => onAnalyze(ex.key)} style={chip}>{ex.label}</button>
          ))}
        </div>
      </Card>

      {loading && (
        <Card style={{ padding: 40, textAlign: "center", marginTop: 18 }}>
          <div style={{ width: 32, height: 32, border: `3px solid ${T.line}`, borderTopColor: T.blue, borderRadius: "50%", margin: "0 auto 14px", animation: "spin .8s linear infinite" }} />
          <p style={{ color: T.slate, fontSize: 14, margin: 0 }}>Extraction OCR + croisement des sources publiques…</p>
        </Card>
      )}

      {!b && !loading && (
        <div style={{ textAlign: "center", padding: "44px 0 10px", color: T.faint }}>
          <Building2 size={38} color={T.line} style={{ marginBottom: 10 }} />
          <p style={{ fontSize: 14, margin: 0 }}>Sélectionnez un bien exemple pour lancer l'analyse.</p>
        </div>
      )}

      {b && !loading && (
        <div className="fade">
          <PropertyHeader b={b} />
          <RecommendationBanner b={b} />
          <KpiRow b={b} showCapex={showCapex} onToggle={onToggleCapex} />
          {showCapex && <CapexDetail b={b} />}
          <RiskList b={b} />
          <DiagnosticsList b={b} />
          <DataTransparency b={b} />
          <button className="btn" style={ctaStyle}>
            Planifier ces missions avec SECO <ArrowRight size={17} />
          </button>
        </div>
      )}
    </>
  );
}

// 6. ──────────────────────────────────────────── SECTIONS — VEILLE RÉGLEMENTAIRE
function SummaryBar({ portfolio, agenda }) {
  const urgent = portfolio.filter((a) => assetStatus(a).color === T.red).length;
  const by2030 = agenda.filter((x) => x.year <= 2030).length;
  const tiles = [
    { icon: Building2, color: T.blue, value: portfolio.length, label: "Actifs suivis" },
    { icon: AlertTriangle, color: T.red, value: urgent, label: "Actions urgentes" },
    { icon: Calendar, color: T.amber, value: by2030, label: "Échéances d'ici 2030" },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginTop: 22 }}>
      {tiles.map((t) => (
        <Card key={t.label} style={{ padding: 16, display: "flex", alignItems: "center", gap: 13 }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: `${t.color}16`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <t.icon size={20} color={t.color} />
          </div>
          <div>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 26, color: T.navy, lineHeight: 1 }}>{t.value}</div>
            <div style={{ fontSize: 12, color: T.slate, marginTop: 3 }}>{t.label}</div>
          </div>
        </Card>
      ))}
    </div>
  );
}

/** Ligne d'actif cliquable dans la liste du parc. */
function AssetRow({ asset, selected, onSelect }) {
  const st = assetStatus(asset);
  const next = nextMilestone(asset);
  return (
    <button className="card" onClick={() => onSelect(asset.name)} style={{
      ...cardBase, textAlign: "left", cursor: "pointer", width: "100%", padding: "12px 14px",
      display: "flex", alignItems: "center", gap: 12,
      borderColor: selected ? T.blue : T.line,
      boxShadow: selected ? `0 0 0 1px ${T.blue}` : "none",
      background: selected ? T.blueSoft : T.white,
    }}>
      <PebBadge peb={asset.peb} size={34} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ fontWeight: 600, fontSize: 14, color: T.ink }}>{asset.name}</span>
          <CountryBadge country={asset.country} />
        </div>
        <div style={{ fontSize: 12, color: T.faint, marginTop: 2 }}>{asset.city} · {asset.year}</div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <Pill color={st.color}>{st.label}</Pill>
        <div style={{ fontSize: 11.5, color: T.slate, marginTop: 5 }}>Prochaine : {next.year}</div>
      </div>
    </button>
  );
}

/** Récap chronologique des échéances réglementaires d'un actif. */
function AssetTimeline({ asset }) {
  const milestones = buildAssetMilestones(asset);
  return (
    <div style={{ marginTop: 4 }}>
      {milestones.map((m, i) => {
        const last = i === milestones.length - 1;
        const passed = m.year <= CURRENT_YEAR;
        return (
          <div key={`${m.year}-${m.label}`} style={{ display: "flex", gap: 14, alignItems: "stretch" }}>
            <div style={{ width: 42, textAlign: "right", paddingTop: 1, flexShrink: 0 }}>
              <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 14, color: passed ? T.navy : T.blue }}>{m.year}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
              <span style={{ width: 12, height: 12, borderRadius: "50%", marginTop: 3, background: passed ? T.navy : T.white, border: `2px solid ${passed ? T.navy : T.blue}` }} />
              {!last && <span style={{ width: 2, flex: 1, background: T.line, marginTop: 3 }} />}
            </div>
            <div style={{ flex: 1, paddingBottom: last ? 0 : 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontWeight: 600, fontSize: 13.5, color: T.ink }}>{m.label}</span>
                <Pill color={urgencyColor(m.urg)}>{m.urg}</Pill>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5, fontSize: 12.5, color: T.navy, fontWeight: 600 }}>
                <ChevronRight size={14} color={T.blue} /> Mission SECO : {m.mission}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Détail de l'actif sélectionné : en-tête + récap chronologique. */
function AssetDetail({ asset }) {
  const st = assetStatus(asset);
  const count = buildAssetMilestones(asset).length;
  return (
    <Card className="fade" style={{ padding: 18, marginTop: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 13, flexWrap: "wrap", paddingBottom: 14, borderBottom: `1px solid ${T.line}`, marginBottom: 16 }}>
        <PebBadge peb={asset.peb} size={44} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 18, color: T.navy }}>{asset.name}</span>
            <CountryBadge country={asset.country} />
          </div>
          <div style={{ fontSize: 12.5, color: T.faint, marginTop: 3 }}>{asset.city} · {asset.year} · {asset.surface} m² · {asset.units} lot{asset.units > 1 ? "s" : ""}</div>
        </div>
        <Pill color={st.color}>{st.label}</Pill>
      </div>
      <p style={{ fontSize: 12.5, color: T.slate, margin: "0 0 14px" }}>
        {count} échéance{count > 1 ? "s" : ""} réglementaire{count > 1 ? "s" : ""} à anticiper sur cet actif.
      </p>
      <AssetTimeline asset={asset} />
    </Card>
  );
}

const STATUS_ORDER = ["Action urgente", "À surveiller", "Conforme"];

/** Page Veille réglementaire : filtres par statut + recherche → récap chronologique. */
function VeillePage() {
  const agenda = buildAgenda(PORTFOLIO);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Action urgente");
  const [selected, setSelected] = useState(null);

  // Décompte par statut pour les puces de filtre
  const counts = PORTFOLIO.reduce((acc, a) => {
    const s = assetStatus(a).label;
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const filters = ["Toutes", ...STATUS_ORDER.filter((s) => counts[s])];

  // Application des filtres (statut + recherche)
  const filtered = PORTFOLIO.filter((a) => {
    const matchStatus = statusFilter === "Toutes" || assetStatus(a).label === statusFilter;
    const matchQuery = `${a.name} ${a.city}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchStatus && matchQuery;
  });

  // L'actif affiché : la sélection explicite si elle est dans le résultat, sinon le premier
  const selectedAsset = filtered.find((a) => a.name === selected) || filtered[0] || null;

  const chip = (active) => ({
    background: active ? T.navy : T.white, color: active ? T.white : T.navy,
    border: `1px solid ${active ? T.navy : T.line}`, borderRadius: 20, padding: "6px 13px",
    fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: FONT_BODY,
    display: "flex", alignItems: "center", gap: 6,
  });

  return (
    <>
      <div className="fade">
        <Eyebrow>Veille réglementaire — portefeuille</Eyebrow>
        <h1 style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 32, lineHeight: 1.12, margin: "0 0 10px", color: T.navy, maxWidth: 620 }}>
          Gardez vos actifs conformes dans le temps
        </h1>
        <p style={{ color: T.slate, fontSize: 15, maxWidth: 560, margin: 0, lineHeight: 1.5 }}>
          Filtrez votre parc par niveau de priorité, sélectionnez un actif et visualisez ses échéances
          réglementaires BE/LU pour programmer les inspections SECO au bon moment.
        </p>
      </div>

      <SummaryBar portfolio={PORTFOLIO} agenda={agenda} />

      <Section>
        <Eyebrow>Parc détenu</Eyebrow>
        <SectionTitle icon={Building2}>Sélectionnez un actif</SectionTitle>

        {/* Filtres par statut */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          {filters.map((f) => {
            const n = f === "Toutes" ? PORTFOLIO.length : counts[f];
            const active = statusFilter === f;
            const dot = f === "Action urgente" ? T.red : f === "À surveiller" ? T.amber : f === "Conforme" ? T.green : null;
            return (
              <button key={f} className="btn" onClick={() => { setStatusFilter(f); setSelected(null); }} style={chip(active)}>
                {dot && <span style={{ width: 7, height: 7, borderRadius: 4, background: active ? T.white : dot }} />}
                {f}
                <span style={{ opacity: 0.7, fontWeight: 500 }}>{n}</span>
              </button>
            );
          })}
        </div>

        {/* Recherche */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: T.white, border: `1px solid ${T.line}`, borderRadius: 10, padding: "11px 13px", marginBottom: 12 }}>
          <Search size={17} color={T.faint} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Affiner par nom ou ville…"
            style={{ border: "none", background: "transparent", outline: "none", fontSize: 14, width: "100%", color: T.ink, fontFamily: FONT_BODY }} />
        </div>

        {/* Liste filtrée */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map((a) => (
            <AssetRow key={a.name} asset={a} selected={selectedAsset && a.name === selectedAsset.name} onSelect={setSelected} />
          ))}
          {filtered.length === 0 && (
            <p style={{ fontSize: 13, color: T.faint, textAlign: "center", padding: "16px 0" }}>Aucun actif ne correspond à ces critères.</p>
          )}
        </div>

        {selectedAsset && <AssetDetail asset={selectedAsset} />}
      </Section>

      <button className="btn" style={ctaStyle}>
        Planifier la campagne d'inspections SECO <ArrowRight size={17} />
      </button>
    </>
  );
}

const ctaStyle = {
  marginTop: 22, width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
  gap: 8, background: T.blue, color: T.white, border: "none", borderRadius: 12, padding: "15px",
  fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: FONT_DISPLAY,
};

// 7. ───────────────────────────────────────────────────────────────────── APP
const PAGES = [
  { key: "acquisition", label: "Acquisition" },
  { key: "veille", label: "Veille réglementaire" },
];

export default function InspectIQ() {
  const [page, setPage] = useState("acquisition");
  const [key, setKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCapex, setShowCapex] = useState(false);
  const candidate = key ? CANDIDATES[key] : null;

  const analyze = (k) => {
    setLoading(true); setKey(null); setShowCapex(false);
    setTimeout(() => { setKey(k); setLoading(false); }, 1000);
  };

  const tabStyle = (active) => ({
    background: "transparent", border: "none", cursor: "pointer", fontFamily: FONT_BODY,
    fontSize: 13.5, fontWeight: 600, padding: "6px 2px", color: active ? T.white : "rgba(255,255,255,.6)",
    borderBottom: `2px solid ${active ? T.accent : "transparent"}`,
  });

  return (
    <div style={{ fontFamily: FONT_BODY, color: T.ink, background: T.mist, minHeight: "100vh" }}>
      <style>{FONTS}</style>

      <header style={{ background: T.navy, color: T.white, padding: "15px 26px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 21, letterSpacing: 1 }}>SECO<span style={{ color: T.accent }}>.</span></span>
          <span style={{ width: 1, height: 20, background: "rgba(255,255,255,.22)" }} />
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 15 }}>InspectIQ</span>
            <span style={{ fontSize: 10.5, color: "rgba(255,255,255,.55)" }}>Aide à la décision immobilière</span>
          </div>
        </div>
        <nav style={{ display: "flex", gap: 22 }}>
          {PAGES.map((pg) => (
            <button key={pg.key} className="tab" onClick={() => setPage(pg.key)} style={tabStyle(page === pg.key)}>{pg.label}</button>
          ))}
        </nav>
      </header>

      <main style={{ maxWidth: 840, margin: "0 auto", padding: "34px 22px 60px" }}>
        {page === "acquisition" ? (
          <AcquisitionPage
            b={candidate} loading={loading} showCapex={showCapex}
            onAnalyze={analyze} onToggleCapex={() => setShowCapex((s) => !s)}
          />
        ) : (
          <VeillePage />
        )}
      </main>

      <footer style={{ background: T.navyDeep, color: "rgba(255,255,255,.5)", textAlign: "center", fontSize: 12, padding: 18 }}>
        InspectIQ — démo challenge SECO · données illustratives, sources publiques & reproductibles
      </footer>
    </div>
  );
}
