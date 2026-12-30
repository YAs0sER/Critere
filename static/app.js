/* Critère v6 — Zero-dependency HR Blind Screening UI */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const ICONS = {
  home: 'M3 11l9-8 9 8v10H3z',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M17 4a4 4 0 010 7M22 21c0-3-2-5-4-6',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  file: 'M6 2h9l5 5v15H6zM14 2v6h6',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z',
  down: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  up: 'M12 16V4M7 9l5-5 5 5M4 21h16',
  trash: 'M4 7h16M9 7V3h6v4M6 7l1 14h10l1-14',
  check: 'M4 12l5 5L20 6',
  alert: 'M12 3L2 21h20zM12 10v5M12 18h0',
  x: 'M6 6l12 12M18 6L6 18',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.35-4.35',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 100-6 3 3 0 000 6z',
  shield: 'M12 3l8 3.5v5.5c0 4.6-3.2 8.3-8 9.5-4.8-1.2-8-4.9-8-9.5V6.5L12 3zM9 12l2 2 4-4',
  edit: 'M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z',
  compare: 'M9 3H5a2 2 0 00-2 2v14a2 2 0 002 2h4M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M12 3v18',
  print: 'M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z',
  plus: 'M12 5v14M5 12h14',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42',
  moon: 'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4',
  filter: 'M3 4h18l-7 8v6l-4 2v-8L3 4z',
  chevL: 'M15 18l-6-6 6-6',
  chevR: 'M9 18l6-6-6-6',
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

const I18N = {
  en: {
    brandSub: 'Blind CV Screening',
    blindActive: 'Blind Mode Active',
    blindNote: 'Name, age, gender and photo never affect the score.',
    pages: { overview: 'Overview', candidates: 'Candidates', analytics: 'Analytics', files: 'Files', method: 'Settings' },
    presets: ['Skills first', 'Experience first'],
    criteria: { required: 'Required skills', preferred: 'Preferred skills', degree: 'Degree', months: 'Experience' },
    exportReport: 'Export CSV',
    printSummary: 'Print',
    readingBanner: (done, total) => `Reading files in background… ${done} of ${total} ready.`,
    nothingTitle: 'Nothing to rank yet',
    nothingJob: 'No criteria were found in this job description. Add skills, a degree or months of experience.',
    nothingReading: 'Files are still being read. Results will appear automatically.',
    nothingEmpty: 'Upload at least one CV and one job description to start blind ranking.',
    addFiles: 'Add files',
    kpiCandidates: 'Candidates',
    kpiAvg: 'Average score',
    kpiFullReq: 'All required skills',
    kpiCheck: 'Need review',
    kpiOverridden: 'overridden',
    topCandidates: 'Top candidates',
    details: 'Details',
    scoreSpread: 'Score spread',
    reqHeld: 'Required skills held',
    covBySkill: 'Coverage by skill',
    unknownSkills: 'Unknown skills in job',
    addSkillBtn: '+ Add',
    all: 'All', some: 'Some', none: 'None',
    searchPlaceholder: 'Search ID, skill or degree… (/)',
    anyScore: 'Any score',
    anyDegree: 'Any degree',
    anyExp: 'Any exp.',
    anyCheck: 'All checks',
    clearOnly: 'Clear only',
    todoOnly: 'To check',
    overriddenOnly: 'Overridden',
    anyStage: 'All stages',
    sortRank: 'Sort: Rank',
    sortMonths: 'Sort: Exp.',
    sortDegree: 'Sort: Degree',
    sortSkills: 'Sort: Skills',
    skillsBtn: 'Skills',
    reset: 'Reset',
    groupReq: 'Required',
    groupPref: 'Preferred',
    groupOther: 'Other',
    compare: 'Compare',
    selectPage: 'Select page',
    unselect: 'Unselect',
    exportSelected: 'Export',
    deleteSelected: 'Delete',
    showing: (a, b, n) => `Showing ${a}–${b} of ${n}`,
    prev: 'Prev',
    next: 'Next',
    rank: 'Rank',
    candidate: 'Candidate',
    score: 'Score',
    check: 'Check',
    clear: 'Clear',
    toCheck: n => `${n} check${n > 1 ? 's' : ''}`,
    noMatch: 'No match',
    noMatchBody: 'Loosen or clear the filters to see candidates.',
    stages: { shortlist: 'Shortlist', hold: 'Hold', pass: 'Pass' },
    evidence: 'Evidence',
    override: 'Override',
    contact: 'Contact',
    exportOne: 'Export',
    edit: 'Edit',
    revert: 'Revert',
    cancel: 'Cancel',
    close: 'Close',
    save: 'Save',
    overriddenTag: 'Overridden',
    overrideReason: 'Overridden:',
    noSkillsFound: 'No skills detected.',
    slopegraph: 'Rank sensitivity (A → B)',
    heatmap: 'Candidate × skill matrix',
    prefCov: 'Preferred skill coverage',
    degreeDist: 'Degree levels',
    expDist: 'Experience distribution',
    sameOrder: 'Both weightings produce the exact same order.',
    addCvs: 'Add CVs',
    addJob: 'Add a job description',
    dropHint: 'Drop files here or click to browse',
    fileTypes: 'PDF, Word, ODT, RTF, TXT, MD or image · max 100 MB',
    replaceNote: 'Uploading a file with the same name replaces it.',
    upload: 'Upload',
    jobTitlePh: 'Job title (optional)',
    jobTextPh: 'Or paste the job description text here…',
    cvsList: 'CVs (blind-safe list)',
    jobsList: 'Job descriptions',
    revealFilenames: 'Reveal filenames',
    hideFilenames: 'Hide filenames',
    selectAllFiles: 'Select all',
    nothingUploaded: 'Nothing uploaded yet.',
    readText: 'Read text',
    rename: 'Rename',
    retry: 'Retry',
    weightsTitle: 'Scoring weights & mode',
    weightsHint: 'Set any criterion from 0 to 100 (0 ignores it). Percentages show the active normalized weight.',
    partialDegreeLabel: 'Graduated partial credit for degrees',
    partialDegreeHint: 'When enabled, a bac+3 for a bac+5 role receives 3/5 of the degree points instead of 0.',
    starterPacks: 'Skill starter packs',
    starterPacksHint: 'Import curated bilingual EN/FR skill dictionaries in one click. Existing synonyms are preserved.',
    skillsDict: 'Skills and synonyms',
    dictSearchPh: 'Filter dictionary…',
    addSkill: 'Add skill',
    saveChanges: 'Save changes',
    restoreDefaults: 'Restore defaults',
    selectedCount: n => `${n} selected`,
    clickInspect: 'Click line to inspect',
    reqStar: '* required',
    notFound: 'Not found',
    tipFirst: (id, s) => `${id} ranks #1 with ${s} points.`,
    tipRarest: (sk, v, n) => `Rarest required skill: ${sk} (${v}/${n}).`,
    tipNoReq: 'No required skills listed.',
    tipClose: 'Top two are within 5 points — use Compare to decide.',
    expUnder1: '< 1 year',
    exp1to2: '1–2 years',
    exp2to5: '2–5 years',
    exp5plus: '5+ years',
    auditLogTitle: 'Audit log',
    auditEmpty: 'No audited actions recorded yet.',
    noWeightsUsed: 'All criteria in this job currently have weight 0.',
    noneListed: 'None listed.',
    notStated: 'Not stated in the CV',
    statusReady: 'Ready',
    statusFallback: 'Fallback OCR',
    statusReading: 'Reading…',
    statusError: 'Failed',
    compareTitle: 'Side-by-side comparison',
    evTitle: 'Anonymized evidence viewer',
    evRedacted: 'Redacted PII:',
    evLegendSkills: 'Skills',
    evLegendDegrees: 'Degrees',
    evLegendDates: 'Dates',
    evLegendRedacted: 'Redacted PII',
    ovTitle: 'Human-in-the-loop override',
    ovReasonLabel: 'Reason (required for audit log)',
    ovReasonPh: 'e.g. Verified Master degree on page 2 scan',
    ovSave: 'Save override',
    revealTitle: 'Reveal candidate contact info?',
    revealBody: 'Exiting blind mode reveals personal identity and logs an entry in the audit trail.',
    revealReasonPh: 'Optional reason (e.g. Shortlisted for interview)',
    revealBtn: 'Reveal contact',
    revealFnTitle: 'Reveal raw CV filenames?',
    revealFnBody: 'Filenames often contain candidate names. Revealing them temporarily exits blind mode and records an audit entry.',
    revealFnBtn: 'Reveal filenames',
  },
  fr: {
    brandSub: 'Tri de CV anonyme',
    blindActive: 'Mode anonyme actif',
    blindNote: 'Nom, âge, genre et photo n’influencent jamais le score.',
    pages: { overview: 'Aperçu', candidates: 'Candidats', analytics: 'Analytique', files: 'Fichiers', method: 'Paramètres' },
    presets: ['Compétences', 'Expérience'],
    criteria: { required: 'Compétences requises', preferred: 'Compétences souhaitées', degree: 'Diplôme', months: 'Expérience' },
    exportReport: 'Export CSV',
    printSummary: 'Imprimer',
    readingBanner: (done, total) => `Lecture des fichiers en arrière-plan… ${done} sur ${total} prêts.`,
    nothingTitle: 'Rien à classer pour l’instant',
    nothingJob: 'Aucun critère trouvé dans cette fiche de poste. Ajoutez des compétences, un diplôme ou de l’expérience.',
    nothingReading: 'Les fichiers sont en cours de lecture. Les résultats apparaîtront automatiquement.',
    nothingEmpty: 'Ajoutez au moins un CV et une offre d’emploi pour lancer le classement.',
    addFiles: 'Ajouter des fichiers',
    kpiCandidates: 'Candidats',
    kpiAvg: 'Score moyen',
    kpiFullReq: 'Compétences requises',
    kpiCheck: 'À vérifier',
    kpiOverridden: 'corrigés',
    topCandidates: 'Meilleurs profils',
    details: 'Détails',
    scoreSpread: 'Répartition des scores',
    reqHeld: 'Maîtrise des requis',
    covBySkill: 'Couverture par compétence',
    unknownSkills: 'Compétences inconnues',
    addSkillBtn: '+ Ajouter',
    all: 'Toutes', some: 'Partiel', none: 'Aucune',
    searchPlaceholder: 'Rechercher ID, compétence ou diplôme… (/)',
    anyScore: 'Tout score',
    anyDegree: 'Tout diplôme',
    anyExp: 'Toute exp.',
    anyCheck: 'Tous statuts',
    clearOnly: 'OK uniquement',
    todoOnly: 'À vérifier',
    overriddenOnly: 'Corrigés',
    anyStage: 'Toute étape',
    sortRank: 'Tri : Rang',
    sortMonths: 'Tri : Exp.',
    sortDegree: 'Tri : Diplôme',
    sortSkills: 'Tri : Compét.',
    skillsBtn: 'Compétences',
    reset: 'Réinit.',
    groupReq: 'Requises',
    groupPref: 'Souhaitées',
    groupOther: 'Autres',
    compare: 'Comparer',
    selectPage: 'Sélectionner page',
    unselect: 'Désélectionner',
    exportSelected: 'Exporter',
    deleteSelected: 'Supprimer',
    showing: (a, b, n) => `${a}–${b} sur ${n}`,
    prev: 'Préc.',
    next: 'Suiv.',
    rank: 'Rang',
    candidate: 'Candidat',
    score: 'Score',
    check: 'Contrôle',
    clear: 'OK',
    toCheck: n => `${n} à vérif.`,
    noMatch: 'Aucun résultat',
    noMatchBody: 'Assouplissez ou réinitialisez les filtres.',
    stages: { shortlist: 'Retenu', hold: 'En attente', pass: 'Écarté' },
    evidence: 'Preuves',
    override: 'Corriger',
    contact: 'Contact',
    exportOne: 'Exporter',
    edit: 'Modifier',
    revert: 'Annuler',
    cancel: 'Annuler',
    close: 'Fermer',
    save: 'Enregistrer',
    overriddenTag: 'Corrigé',
    overrideReason: 'Corrigé :',
    noSkillsFound: 'Aucune compétence détectée.',
    slopegraph: 'Sensibilité des rangs (A → B)',
    heatmap: 'Matrice candidat × compétence',
    prefCov: 'Compétences souhaitées',
    degreeDist: 'Niveaux de diplôme',
    expDist: 'Répartition de l’expérience',
    sameOrder: 'Les deux pondérations donnent le même ordre.',
    addCvs: 'Ajouter des CV',
    addJob: 'Ajouter une offre',
    dropHint: 'Déposez des fichiers ici ou cliquez',
    fileTypes: 'PDF, Word, ODT, RTF, TXT, MD ou image · max 100 Mo',
    replaceNote: 'Un fichier du même nom est remplacé.',
    upload: 'Envoyer',
    jobTitlePh: 'Intitulé du poste (optionnel)',
    jobTextPh: 'Ou collez la description du poste ici…',
    cvsList: 'CV (liste anonymisée)',
    jobsList: 'Offres d’emploi',
    revealFilenames: 'Afficher les noms',
    hideFilenames: 'Masquer les noms',
    selectAllFiles: 'Tout sélectionner',
    nothingUploaded: 'Aucun fichier envoyé.',
    readText: 'Lire texte',
    rename: 'Renommer',
    retry: 'Réessayer',
    weightsTitle: 'Pondérations et mode de notation',
    weightsHint: 'Définissez chaque critère entre 0 et 100 (0 l’ignore). Les pourcentages affichent le poids normalisé.',
    partialDegreeLabel: 'Crédit partiel progressif pour les diplômes',
    partialDegreeHint: 'Si activé, un bac+3 pour un poste bac+5 obtient 3/5 des points du diplôme au lieu de 0.',
    starterPacks: 'Packs de compétences',
    starterPacksHint: 'Importez des dictionnaires bilingues EN/FR en un clic. Les synonymes existants sont conservés.',
    skillsDict: 'Compétences et synonymes',
    dictSearchPh: 'Filtrer le dictionnaire…',
    addSkill: 'Ajouter',
    saveChanges: 'Enregistrer',
    restoreDefaults: 'Réinitialiser',
    selectedCount: n => `${n} sélectionné(s)`,
    clickInspect: 'Cliquer pour voir',
    reqStar: '* requise',
    notFound: 'Non trouvé',
    tipFirst: (id, s) => `${id} est #1 avec ${s} points.`,
    tipRarest: (sk, v, n) => `Compétence requise la plus rare : ${sk} (${v}/${n}).`,
    tipNoReq: 'Aucune compétence requise indiquée.',
    tipClose: 'Les deux premiers sont à moins de 5 points — utilisez Comparer.',
    expUnder1: '< 1 an',
    exp1to2: '1–2 ans',
    exp2to5: '2–5 ans',
    exp5plus: '5+ ans',
    auditLogTitle: 'Journal d’audit',
    auditEmpty: 'Aucune action auditée enregistrée.',
    noWeightsUsed: 'Tous les critères de cette offre ont un poids de 0.',
    noneListed: 'Aucun élément.',
    notStated: 'Non renseigné dans le CV',
    statusReady: 'Prêt',
    statusFallback: 'OCR secours',
    statusReading: 'Lecture…',
    statusError: 'Échec',
    compareTitle: 'Comparaison côte à côte',
    evTitle: 'Preuves anonymisées',
    evRedacted: 'Données masquées :',
    evLegendSkills: 'Compétences',
    evLegendDegrees: 'Diplômes',
    evLegendDates: 'Dates',
    evLegendRedacted: 'Masqué',
    ovTitle: 'Correction manuelle auditée',
    ovReasonLabel: 'Motif (obligatoire pour l’audit)',
    ovReasonPh: 'ex. Diplôme Master vérifié sur le scan page 2',
    ovSave: 'Enregistrer',
    revealTitle: 'Afficher les coordonnées ?',
    revealBody: 'Quitter le mode anonyme révèle l’identité du candidat et est enregistré dans le journal d’audit.',
    revealReasonPh: 'Motif optionnel (ex. Sélectionné pour entretien)',
    revealBtn: 'Afficher',
    revealFnTitle: 'Afficher les noms de fichiers CV ?',
    revealFnBody: 'Les noms de fichiers contiennent souvent l’identité des candidats. Cette action est enregistrée dans l’audit.',
    revealFnBtn: 'Afficher les noms',
  },
};

const PAGE_SIZE = 10;
const PAGES = [
  ['overview', 'home'],
  ['candidates', 'users'],
  ['analytics', 'chart'],
  ['files', 'file'],
  ['method', 'settings'],
];

const store = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch {}
};

const F = { q: '', min: 0, skills: [], degree: 0, months: 0, check: '', stage: '', sort: 'rank' };
const marked = new Set();
const picked = new Set();

let S = null;
let lang = store('lang') === 'fr' ? 'fr' : 'en';
let theme = store('theme') === 'dark' ? 'dark' : 'light';
let preset = +store('preset') || 0;
let job = store('job') || '';
let selected = null;
let timer = null;
let seen = new Set();
let skillsPanelOpen = false;
let revealFilenames = false;
let dictQuery = '';
let candPage = 1;
let cvFilePage = 1;
let jobFilePage = 1;
let auditEntries = [];

const T = () => I18N[lang];

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  const btn = $('#theme-toggle');
  if (btn) btn.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
  $$('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  const sub = $('#brand-sub');
  if (sub) sub.textContent = T().brandSub;
  const bl = $('#blind-label');
  if (bl) bl.textContent = T().blindActive;
  const bn = $('#blind-note');
  if (bn) bn.textContent = T().blindNote;
}

function fmtSize(bytes) {
  if (bytes == null) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fmtExp(months) {
  if (months == null) return '—';
  if (months < 12) return `${months}m`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? `${y}y ${m}m` : `${y}y`;
}

function toast(msg, type = 'bad') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = `${icon(type === 'ok' ? 'check' : 'alert')}<span>${esc(msg)}</span><button type="button" aria-label="Dismiss">${icon('x')}</button>`;
  let id;
  const wait = () => { id = setTimeout(() => t.remove(), type === 'ok' ? 3800 : 7500); };
  t.onmouseenter = () => clearTimeout(id);
  t.onmouseleave = wait;
  t.querySelector('button').onclick = () => t.remove();
  $('#toasts').append(t);
  wait();
  while ($('#toasts').children.length > 4) $('#toasts').firstChild.remove();
}

async function api(url, opt) {
  const r = await fetch(url, opt);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(d.error || `Request failed (${r.status})`);
  return d;
}

async function load(keepView = false) {
  clearTimeout(timer);
  try {
    S = await api('/api/state?job=' + encodeURIComponent(job));
  } catch {
    toast('Cannot reach the server. Retrying…');
    timer = setTimeout(() => load(keepView), 4500);
    return;
  }
  job = S.jobName || '';
  store('job', job);
  for (const f of S.files) {
    if (f.notes.length && !seen.has(f.key)) {
      seen.add(f.key);
      toast(`${f.name}: ${f.notes[0]}`, f.status === 'error' ? 'bad' : 'warn');
    }
  }
  // Drop marked IDs that no longer exist
  const validIds = new Set(S.candidates.map(c => c.id));
  for (const id of [...marked]) if (!validIds.has(id)) marked.delete(id);
  const validFiles = new Set(S.files.map(f => `${f.kind}/${f.name}`));
  for (const k of [...picked]) if (!validFiles.has(k)) picked.delete(k);

  if (page() === 'method') {
    loadAudit();
  }
  render(keepView);
  if (S.readingCount > 0) {
    timer = setTimeout(() => load(true), 1400);
  }
}

async function loadAudit() {
  try {
    const r = await api('/api/audit');
    auditEntries = r.entries || [];
    const el = $('#audit-list');
    if (el) el.innerHTML = renderAuditRows();
  } catch {}
}

function updateProgressBanner() {
  const b = $('#progress-banner');
  if (!b || !S) return;
  const total = S.files.length;
  const reading = S.readingCount || 0;
  if (reading > 0) {
    b.hidden = false;
    b.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${esc(T().readingBanner(total - reading, total))}</span>`;
  } else {
    b.hidden = true;
    b.innerHTML = '';
  }
}

/* ---------- Core Scoring & Formatting Helpers ---------- */
const ranked = () => [...(S?.candidates || [])].sort((a, b) => a.presets[preset].rank - b.presets[preset].rank);
const rankDelta = c => c.presets[preset].rank - c.presets[1 - preset].rank; // positive = better rank in alt preset

function deltaPill(c) {
  const fromAtoB = c.presets[0].rank - c.presets[1].rank; // positive = rose A->B
  const d = preset === 0 ? -fromAtoB : fromAtoB;
  if (d > 0) return `<span class="delta up" title="Rank change vs ${esc(T().presets[1 - preset])}">▲${d}</span>`;
  if (d < 0) return `<span class="delta down" title="Rank change vs ${esc(T().presets[1 - preset])}">▼${Math.abs(d)}</span>`;
  return `<span class="delta flat">–</span>`;
}

function stageBadge(stage) {
  if (!stage) return '';
  const cls = stage === 'shortlist' ? 'ok' : stage === 'hold' ? 'warn' : 'bad';
  return `<span class="tag ${cls}">${esc(T().stages[stage] || stage)}</span>`;
}

function detailText(d) {
  return (d === 'non renseigné' || d === 'not stated') ? T().notStated : d;
}

function bar(label, value, max, text, extraAttr = '', color = '') {
  const pct = max ? Math.max(0, Math.min(100, (100 * value) / max)) : 0;
  const cls = extraAttr ? 'bar-item bar-link' : 'bar-item';
  return `<div class="${cls}" ${extraAttr}><div class="row"><span>${esc(label)}</span><small class="tnum">${esc(text ?? value)}</small></div><div class="bar"><i style="width:${pct}%${color ? `;background:${color}` : ''}"></i></div></div>`;
}

function gauge(score, size = 78) {
  const r = 32;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  const dash = (clamped / 100) * circ;
  const cls = clamped >= 70 ? 'ok' : clamped >= 40 ? 'warn' : 'bad';
  return `<div class="gauge-wrap" style="width:${size}px;height:${size}px"><svg class="gauge" viewBox="0 0 78 78" style="width:${size}px;height:${size}px"><circle class="g-track" cx="39" cy="39" r="${r}"/><circle class="g-fill ${cls}" cx="39" cy="39" r="${r}" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}"/></svg><div class="gauge-label"><div><b>${clamped.toFixed(0)}</b><small>/100</small></div></div></div>`;
}

function pager(curPage, totalItems, kind) {
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const p = Math.min(Math.max(1, curPage), totalPages);
  const start = totalItems ? (p - 1) * PAGE_SIZE + 1 : 0;
  const end = Math.min(totalItems, p * PAGE_SIZE);
  if (totalItems <= PAGE_SIZE) {
    return `<div class="pager"><span class="pager-info">${esc(T().showing(start, end, totalItems))}</span></div>`;
  }
  const nums = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - p) <= 1) {
      nums.push(i);
    } else if (nums[nums.length - 1] !== '…') {
      nums.push('…');
    }
  }
  return `<div class="pager"><span class="pager-info">${esc(T().showing(start, end, totalItems))}</span><div class="pager-btns">
    <button type="button" class="btn-sm" data-page-kind="${kind}" data-page="${p - 1}" ${p <= 1 ? 'disabled' : ''}>${icon('chevL')}${esc(T().prev)}</button>
    ${nums.map(n => n === '…'
      ? `<span class="pager-ellipsis">…</span>`
      : `<button type="button" class="btn-sm ${n === p ? 'on' : ''}" data-page-kind="${kind}" data-page="${n}">${n}</button>`
    ).join('')}
    <button type="button" class="btn-sm" data-page-kind="${kind}" data-page="${p + 1}" ${p >= totalPages ? 'disabled' : ''}>${esc(T().next)}${icon('chevR')}</button>
  </div></div>`;
}

function card(title, body, right = '', cls = '') {
  return `<div class="card ${cls}">${(title || right) ? `<div class="card-head"><h2>${title}</h2>${right}</div>` : ''}${body}</div>`;
}

function empty() {
  const msg = S.jobName && !S.job
    ? T().nothingJob
    : S.readingCount > 0
      ? T().nothingReading
      : T().nothingEmpty;
  return card(T().nothingTitle, `<p class="muted" style="margin-bottom:14px">${esc(msg)}</p><a class="btn primary" href="#files">${icon('up')}${esc(T().addFiles)}</a>`);
}

function explain(c) {
  const j = S.job;
  const missing = j.required.filter(s => !c.skills.includes(s));
  const out = [];
  if (j.required.length) {
    out.push(lang === 'fr'
      ? `Possède ${j.required.length - missing.length}/${j.required.length} compétences requises${missing.length ? ` (manque : ${missing.join(', ')})` : ''}.`
      : `Matches ${j.required.length - missing.length} of ${j.required.length} required skills${missing.length ? `; missing ${missing.join(', ')}` : ''}.`);
  }
  if (j.degree != null) {
    out.push(c.degree == null
      ? (lang === 'fr' ? 'Aucun diplôme détecté.' : 'No degree was found.')
      : c.degree >= j.degree
        ? (lang === 'fr' ? 'Atteint le niveau de diplôme requis.' : 'Meets the degree requirement.')
        : (lang === 'fr' ? `Diplôme bac+${c.degree}, en dessous de bac+${j.degree}.` : `Degree is bac+${c.degree}, below bac+${j.degree}.`));
  }
  if (j.months != null) {
    out.push(c.months == null
      ? (lang === 'fr' ? 'Durée d’expérience non détectée.' : 'No experience duration found.')
      : (lang === 'fr' ? `${c.months} mois sur ${j.months} demandés.` : `${c.months} of ${j.months} months of experience.`));
  }
  return out.join(' ');
}

/* ---------- Modal Helper ---------- */
function openModal(title, body, footHtml = '', wide = false) {
  const d = $('#modal');
  d.classList.toggle('wide', wide);
  d.innerHTML = `<form method="dialog"><div class="modal-head"><h2>${title}</h2><button type="button" class="btn-sm btn-ghost icon-btn" data-close-modal aria-label="Close">${icon('x')}</button></div><div class="modal-body">${body}</div>${footHtml ? `<div class="modal-foot">${footHtml}</div>` : ''}</form>`;
  d.returnValue = '';
  d.showModal();
  d.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => d.close('')));
  return d;
}

function ask(title, body, okLabel = '', wide = false) {
  const foot = `<button type="button" class="btn-sm" data-modal-cancel>${esc(okLabel ? T().cancel : T().close)}</button>${okLabel ? `<button type="submit" class="btn-sm primary" value="ok">${esc(okLabel)}</button>` : ''}`;
  const d = openModal(title, body, foot, wide);
  d.querySelector('[data-modal-cancel]')?.addEventListener('click', () => d.close(''));
  return new Promise(resolve => {
    d.onclose = () => resolve(d.returnValue === 'ok');
  });
}

/* ---------- Filter Logic ---------- */
function filteredCandidates() {
  const words = F.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = ranked().filter(c => {
    const text = `${c.id} ${c.skills.join(' ')} ${c.degree != null ? 'bac+' + c.degree : ''} ${c.type} ${c.stage}`.toLowerCase();
    const score = c.presets[preset].score;
    return words.every(w => text.includes(w))
      && score >= +F.min
      && F.skills.every(s => c.skills.includes(s))
      && (!+F.degree || (c.degree != null && c.degree >= +F.degree))
      && (!+F.months || (c.months != null && c.months >= +F.months))
      && (!F.check || (F.check === 'clear' ? !c.review.length : F.check === 'todo' ? c.review.length > 0 : !!c.override))
      && (!F.stage || c.stage === F.stage);
  });
  if (F.sort === 'months') list.sort((a, b) => (b.months ?? -1) - (a.months ?? -1));
  else if (F.sort === 'degree') list.sort((a, b) => (b.degree ?? -1) - (a.degree ?? -1));
  else if (F.sort === 'skills') list.sort((a, b) => b.skills.length - a.skills.length);
  return list;
}

function renderActiveChips() {
  const chips = [];
  if (F.q.trim()) chips.push(['q', `"${F.q.trim()}"`]);
  if (+F.min > 0) chips.push(['min', `≥ ${F.min}`]);
  if (+F.degree > 0) chips.push(['degree', `bac+${F.degree}+`]);
  if (+F.months > 0) chips.push(['months', `${F.months}m+`]);
  if (F.check) chips.push(['check', F.check === 'clear' ? T().clearOnly : F.check === 'todo' ? T().todoOnly : T().overriddenOnly]);
  if (F.stage) chips.push(['stage', T().stages[F.stage] || F.stage]);
  F.skills.forEach(s => chips.push([`skill:${s}`, s]));
  if (!chips.length) return '';
  return `<div class="active-chips">${chips.map(([k, lbl]) => `<button type="button" class="chip-rm" data-clear-chip="${esc(k)}">${esc(lbl)} ×</button>`).join('')}</div>`;
}

/* ---------- Candidate Detail Panel ---------- */
function detail(c) {
  const p = c.presets[preset];
  const w = S.weights[preset];
  const totalW = Object.keys(p.details).reduce((s, k) => s + (w[k] || 0), 0);
  const reqSet = new Set(S.job.required);
  const prefSet = new Set(S.job.preferred);
  const missingReq = S.job.required.filter(s => !c.skills.includes(s));

  const stageBtns = ['shortlist', 'hold', 'pass'].map(st =>
    `<button type="button" data-stage-id="${c.id}" data-stage-val="${st}" class="${c.stage === st ? 'on' : ''}">${esc(T().stages[st])}</button>`
  ).join('');

  const ovBanner = c.override
    ? `<div class="override-banner"><span><b>${esc(T().overrideReason)}</b> ${esc(c.override.reason)}</span><span class="btn-row-tight"><button type="button" class="btn-xs" data-override="${c.id}">${icon('edit')}${esc(T().edit)}</button><button type="button" class="btn-xs danger-soft" data-override-del="${c.id}">${esc(T().revert)}</button></span></div>`
    : '';

  const barsHtml = totalW > 0
    ? Object.entries(p.details).map(([k, [pts, why]]) => {
        const max = (100 * w[k]) / totalW;
        return bar(T().criteria[k], pts, max, `${pts.toFixed(1)} / ${max.toFixed(1)}`)
          + `<p class="muted" style="margin:-2px 0 8px">${esc(detailText(why))}</p>`;
      }).join('')
    : `<p class="muted">${esc(T().noWeightsUsed)}</p>`;

  const skillChips = [
    ...c.skills.map(s => {
      const cls = reqSet.has(s) ? 'ok' : prefSet.has(s) ? 'p' : '';
      return `<span class="tag ${cls}">${reqSet.has(s) ? '✓ ' : ''}${esc(s)}</span>`;
    }),
    ...missingReq.map(s => `<span class="tag bad">✕ ${esc(s)}</span>`),
  ].join('') || `<small>${esc(T().noSkillsFound)}</small>`;

  const warnings = [...c.review, ...(S.job.review || [])]
    .map(n => `<div class="warn-line">${icon('alert')}<span>${esc(n)}</span></div>`).join('');

  return `<div class="card">
    <div class="detail-head">
      ${gauge(p.score, 78)}
      <div class="detail-meta">
        <div class="row">
          <span class="cv-id" style="font-size:15px">${c.id}</span>
          <span class="btn-row-tight"><span class="tag p">#${p.rank}</span>${deltaPill(c)}${c.override ? `<span class="tag ov">${esc(T().overriddenTag)}</span>` : ''}</span>
        </div>
        <div class="muted tnum">${c.degree != null ? `bac+${c.degree}` : '—'} · ${fmtExp(c.months)} · ${esc(c.type)}</div>
        <div class="segmented segmented-sm stage-seg" role="group" aria-label="Shortlist stage">${stageBtns}</div>
      </div>
    </div>
    ${ovBanner}
    <p class="detail-summary">${esc(explain(c))}</p>
    ${barsHtml}
    <div class="detail-section"><div class="tag-row">${skillChips}</div></div>
    ${warnings ? `<div class="detail-section">${warnings}</div>` : ''}
    <div class="detail-actions">
      <button type="button" class="btn-sm" data-evidence="${c.id}">${icon('shield')}${esc(T().evidence)}</button>
      <button type="button" class="btn-sm" data-override="${c.id}">${icon('edit')}${esc(T().override)}</button>
      <button type="button" class="btn-sm primary" data-contact="${c.id}">${icon('users')}${esc(T().contact)}</button>
      <a class="btn btn-sm" href="/export?job=${encodeURIComponent(job)}&id=${c.id}">${icon('down')}${esc(T().exportOne)}</a>
    </div>
  </div>`;
}

function table(list) {
  return `<div class="scroll"><table>
    <thead><tr>
      <th style="width:94px">${esc(T().rank)}</th>
      <th>${esc(T().candidate)}</th>
      <th>${esc(T().score)}</th>
      <th class="wide">${esc(T().presets[1 - preset])}</th>
      <th>${esc(T().check)}</th>
    </tr></thead>
    <tbody>${list.map(c => {
      const p = c.presets[preset];
      const o = c.presets[1 - preset];
      return `<tr tabindex="0" data-id="${c.id}" class="${c.id === selected ? 'on' : ''}">
        <td><span class="cell-rank"><input type="checkbox" data-mark="${c.id}" aria-label="Select ${c.id}" ${marked.has(c.id) ? 'checked' : ''}><b class="tnum">${p.rank}</b>${deltaPill(c)}</span></td>
        <td><div class="cell-cand"><span class="cv-id">${c.id}</span><small class="wide">${esc(c.type)}</small>${stageBadge(c.stage)}${c.override ? `<span class="tag ov">${esc(T().overriddenTag)}</span>` : ''}</div></td>
        <td><span class="score-num tnum">${p.score.toFixed(1)}</span></td>
        <td class="wide muted tnum">${o.score.toFixed(1)} <small>(#${o.rank})</small></td>
        <td>${c.review.length ? `<span class="tag warn">${esc(T().toCheck(c.review.length))}</span>` : `<span class="tag ok">${esc(T().clear)}</span>`}</td>
      </tr>`;
    }).join('')}</tbody>
  </table></div>`;
}

function renderBulkBar(shownCount) {
  const canCompare = marked.size >= 2 && marked.size <= 3;
  return `<div class="bulk-bar">
    <span class="muted tnum">${shownCount} / ${S.candidates.length} · ${esc(T().selectedCount(marked.size))}</span>
    <div class="btn-row">
      <button type="button" class="btn-sm ${canCompare ? 'primary' : ''}" data-act="compare" ${canCompare ? '' : 'disabled'}>${icon('compare')}${esc(T().compare)} (${marked.size})</button>
      <button type="button" class="btn-sm" data-act="all">${esc(T().selectPage)}</button>
      ${marked.size ? `<button type="button" class="btn-sm" data-act="none">${esc(T().unselect)}</button>
      <a class="btn btn-sm" href="/export?job=${encodeURIComponent(job)}&ids=${[...marked].join(',')}">${icon('down')}${esc(T().exportSelected)}</a>
      <button type="button" class="btn-sm danger-soft" data-act="delcv">${icon('trash')}${esc(T().deleteSelected)}</button>` : ''}
    </div>
  </div>`;
}

function results() {
  const all = filteredCandidates();
  const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  candPage = Math.min(Math.max(1, candPage), totalPages);
  const start = (candPage - 1) * PAGE_SIZE;
  const pageList = all.slice(start, start + PAGE_SIZE);

  const sel = pageList.find(c => c.id === selected) || all.find(c => c.id === selected) || pageList[0];
  selected = sel?.id;

  const bulk = `<div id="bulk-bar-wrap">${renderBulkBar(all.length)}</div>`;

  if (!all.length) {
    return bulk + card(T().noMatch, `<p class="muted">${esc(T().noMatchBody)}</p>`);
  }

  const left = card('', table(pageList) + pager(candPage, all.length, 'cand'));
  return bulk + `<div class="split">${left}<div id="detail">${sel ? detail(sel) : ''}</div></div>`;
}

function updateResultsOnly() {
  const res = $('#results');
  if (res) res.innerHTML = results();
  const chipsEl = $('#active-chips-wrap');
  if (chipsEl) chipsEl.innerHTML = renderActiveChips();
  const skillBtnCount = $('#skill-count');
  if (skillBtnCount) {
    skillBtnCount.textContent = F.skills.length;
    skillBtnCount.hidden = !F.skills.length;
  }
}

/* ---------- Files List (Blind-Safe + Paginated) ---------- */
function renderFileRow(f) {
  const isCv = f.kind === 'cvs';
  const key = `${f.kind}/${f.name}`;
  const stateCls = f.status === 'error' ? 'bad' : (f.status === 'reading' || f.notes.length) ? 'warn' : 'ok';
  const statusLbl = f.status === 'ready'
    ? (f.notes.length ? T().statusFallback : T().statusReady)
    : f.status === 'reading' ? T().statusReading : T().statusError;

  const titleHtml = isCv
    ? (revealFilenames
        ? `<span class="cv-id">${esc(f.id || '—')}</span> <b>${esc(f.name)}</b>`
        : `<span class="cv-id">${esc(f.id || 'CV')}</span> <span class="tag">${esc(f.ext || '')}</span>`)
    : `<b>${esc(S.titles[f.name] || f.name)}</b> <small>${esc(f.name)}</small>`;

  const actionsHtml = isCv
    ? `${f.status === 'ready' && f.id ? `<button type="button" class="btn-sm" data-evidence="${esc(f.id)}">${icon('shield')}${esc(T().evidence)}</button>` : ''}
       ${f.status === 'error' ? `<button type="button" class="btn-sm" data-retry="1">${esc(T().retry)}</button>` : ''}
       <button type="button" class="btn-sm danger-soft icon-btn" data-del="${esc(key)}" aria-label="Delete">${icon('trash')}</button>`
    : `${f.status === 'ready' ? `<a class="btn btn-sm" target="_blank" href="/api/text/jobs/${encodeURIComponent(f.name)}">${esc(T().readText)}</a>` : ''}
       ${f.status === 'error' ? `<button type="button" class="btn-sm" data-retry="1">${esc(T().retry)}</button>` : ''}
       <button type="button" class="btn-sm" data-rename="${esc(f.name)}">${icon('edit')}${esc(T().rename)}</button>
       <button type="button" class="btn-sm danger-soft icon-btn" data-del="${esc(key)}" aria-label="Delete">${icon('trash')}</button>`;

  return `<div class="file-row">
    <label class="file-main">
      <input type="checkbox" data-pick="${esc(key)}" ${picked.has(key) ? 'checked' : ''}>
      <div class="file-meta">
        <div class="file-line">${titleHtml} <span class="tag ${stateCls}">${esc(statusLbl)}</span> <small class="tnum">${esc(fmtSize(f.size))}</small></div>
        ${f.notes[0] ? `<small class="warn">${esc(f.notes[0])}</small>` : ''}
      </div>
    </label>
    <div class="btn-row-tight">${actionsHtml}</div>
  </div>`;
}

function lists() {
  const cvs = S.files.filter(f => f.kind === 'cvs');
  const jobs = S.files.filter(f => f.kind === 'jobs');

  const cvTotalP = Math.max(1, Math.ceil(cvs.length / PAGE_SIZE));
  cvFilePage = Math.min(Math.max(1, cvFilePage), cvTotalP);
  const cvSlice = cvs.slice((cvFilePage - 1) * PAGE_SIZE, cvFilePage * PAGE_SIZE);

  const jobTotalP = Math.max(1, Math.ceil(jobs.length / PAGE_SIZE));
  jobFilePage = Math.min(Math.max(1, jobFilePage), jobTotalP);
  const jobSlice = jobs.slice((jobFilePage - 1) * PAGE_SIZE, jobFilePage * PAGE_SIZE);

  const bulk = `<div class="bulk-bar">
    <span class="muted tnum">${picked.size} selected · ${cvs.length} CVs · ${jobs.length} jobs</span>
    <div class="btn-row">
      <button type="button" class="btn-sm" data-act="allfiles">${esc(T().selectAllFiles)}</button>
      ${picked.size ? `<button type="button" class="btn-sm danger-soft" data-act="delfiles">${icon('trash')}${esc(T().deleteSelected)}</button>` : ''}
    </div>
  </div>`;

  const cvRight = `<button type="button" class="btn-sm ${revealFilenames ? 'danger-soft' : ''}" data-act="toggle-filenames">${icon(revealFilenames ? 'lock' : 'eye')}${esc(revealFilenames ? T().hideFilenames : T().revealFilenames)}</button>`;
  const cvCard = card(
    T().cvsList,
    (cvSlice.map(renderFileRow).join('') || `<small>${esc(T().nothingUploaded)}</small>`) + pager(cvFilePage, cvs.length, 'cvFile'),
    cvRight
  );
  const jobCard = card(
    T().jobsList,
    (jobSlice.map(renderFileRow).join('') || `<small>${esc(T().nothingUploaded)}</small>`) + pager(jobFilePage, jobs.length, 'jobFile')
  );
  return bulk + `<div class="grid" style="align-items:stretch">${cvCard}${jobCard}</div>`;
}

/* ---------- Highlighted Evidence Renderer (XSS-Safe) ---------- */
function foldCharMap(str) {
  let out = '';
  const map = [];
  for (let i = 0; i < str.length; i++) {
    const rep = str[i] === '’' ? "'" : str[i].toLowerCase();
    const norm = rep.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    for (let j = 0; j < norm.length; j++) {
      out += norm[j];
      map.push(i);
    }
  }
  return { folded: out, map };
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedEvidence(rawText, matches) {
  const ranges = [];
  const addRegex = (rx, cls) => {
    let m;
    while ((m = rx.exec(rawText)) !== null) {
      if (m[0].length === 0) break;
      ranges.push({ start: m.index, end: m.index + m[0].length, cls, prio: 4 });
    }
  };
  addRegex(/\[REDACTED (?:NAME|EMAIL|PHONE|LINK)\]/g, 'redacted');

  const { folded, map } = foldCharMap(rawText);
  const addTerms = (terms, cls, prio, wordBoundary = true) => {
    for (const term of terms) {
      const cleanTerm = term.replace(/’/g, "'").toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim();
      if (!cleanTerm) continue;
      const pat = wordBoundary ? `(?<!\\w)${escapeRegExp(cleanTerm)}(?!\\w)` : escapeRegExp(cleanTerm);
      let rx;
      try { rx = new RegExp(pat, 'g'); } catch { continue; }
      let m;
      while ((m = rx.exec(folded)) !== null) {
        if (!m[0].length) break;
        const rs = map[m.index];
        const re = map[m.index + m[0].length - 1] + 1;
        ranges.push({ start: rs, end: re, cls, prio });
      }
    }
  };

  const skillTerms = (matches.skills || []).flatMap(s => s.variants || [s.skill]);
  addTerms(matches.dates || [], 'date', 3, false);
  addTerms(matches.degrees || [], 'degree', 2, true);
  addTerms(skillTerms, 'skill', 1, true);

  // Pick non-overlapping ranges (highest priority, then longest)
  ranges.sort((a, b) => (b.prio - a.prio) || ((b.end - b.start) - (a.end - a.start)) || (a.start - b.start));
  const chosen = [];
  for (const r of ranges) {
    if (!chosen.some(c => r.start < c.end && r.end > c.start)) {
      chosen.push(r);
    }
  }
  chosen.sort((a, b) => a.start - b.start);

  let html = '';
  let cursor = 0;
  for (const r of chosen) {
    if (r.start > cursor) html += esc(rawText.slice(cursor, r.start));
    const txt = esc(rawText.slice(r.start, r.end));
    html += r.cls === 'redacted'
      ? `<span class="hl-redacted">${txt}</span>`
      : `<mark class="hl-${r.cls}">${txt}</mark>`;
    cursor = r.end;
  }
  if (cursor < rawText.length) html += esc(rawText.slice(cursor));
  return html;
}

/* ---------- Modals: Evidence, Compare, Override, Contact ---------- */
async function openEvidenceModal(cvId) {
  openModal(`${esc(T().evTitle)} · <span class="cv-id">${esc(cvId)}</span>`, '<p class="muted">Loading…</p>', `<button type="button" class="btn-sm" data-close-modal>${esc(T().close)}</button>`, true);
  try {
    const ev = await api('/api/evidence/' + encodeURIComponent(cvId));
    const rc = ev.redaction_counts || {};
    const totalRed = (rc.name || 0) + (rc.email || 0) + (rc.phone || 0) + (rc.link || 0);
    const body = `
      <div class="ev-stats">
        <span>${icon('shield')} <b>${esc(T().evRedacted)}</b> ${rc.name || 0} name · ${rc.email || 0} email · ${rc.phone || 0} phone · ${rc.link || 0} link (${totalRed} total)</span>
        <span class="ev-legend">
          <mark class="hl-skill">${esc(T().evLegendSkills)}</mark>
          <mark class="hl-degree">${esc(T().evLegendDegrees)}</mark>
          <mark class="hl-date">${esc(T().evLegendDates)}</mark>
          <span class="hl-redacted">${esc(T().evLegendRedacted)}</span>
        </span>
      </div>
      <div class="ev-text">${renderHighlightedEvidence(ev.redacted_text || '', ev.matches || {})}</div>
      ${ev.review?.length ? `<div>${ev.review.map(n => `<div class="warn-line">${icon('alert')}<span>${esc(n)}</span></div>`).join('')}</div>` : ''}
    `;
    const foot = `<button type="button" class="btn-sm" data-override="${esc(cvId)}">${icon('edit')}${esc(T().override)}</button><button type="button" class="btn-sm primary" data-close-modal>${esc(T().close)}</button>`;
    const d = openModal(`${esc(T().evTitle)} · <span class="cv-id">${esc(cvId)}</span>`, body, foot, true);
    d.querySelector('[data-override]')?.addEventListener('click', () => { d.close(); openOverrideModal(cvId); });
  } catch (err) {
    openModal(T().evTitle, `<p class="bad">${esc(err.message)}</p>`, `<button type="button" class="btn-sm" data-close-modal>${esc(T().close)}</button>`);
  }
}

function openCompareModal(ids) {
  const list = ids.map(id => S.candidates.find(c => c.id === id)).filter(Boolean);
  if (list.length < 2) return;
  const w = S.weights[preset];
  const criteriaKeys = Object.keys(list[0].presets[preset].details);
  const totalW = criteriaKeys.reduce((s, k) => s + (w[k] || 0), 0);

  const colsHtml = list.map(c => {
    const p = c.presets[preset];
    const o = c.presets[1 - preset];
    const breakdown = totalW > 0
      ? criteriaKeys.map(k => {
          const [pts] = p.details[k];
          const max = (100 * w[k]) / totalW;
          return bar(T().criteria[k], pts, max, `${pts.toFixed(1)} / ${max.toFixed(1)}`);
        }).join('')
      : `<small>${esc(T().noWeightsUsed)}</small>`;
    return `<div class="compare-col">
      <div class="row">
        <span class="cv-id" style="font-size:14px">${c.id}</span>
        <span class="btn-row-tight"><span class="tag p">#${p.rank}</span>${deltaPill(c)}</span>
      </div>
      <div class="row" style="justify-content:flex-start;gap:12px">
        ${gauge(p.score, 66)}
        <div class="grid" style="gap:3px">
          <div class="muted tnum">${esc(T().presets[1 - preset])}: <b>${o.score.toFixed(1)}</b> (#${o.rank})</div>
          <div class="muted tnum">${c.degree != null ? `bac+${c.degree}` : '—'} · ${fmtExp(c.months)}</div>
          <div class="tag-row">${stageBadge(c.stage)}${c.override ? `<span class="tag ov">${esc(T().overriddenTag)}</span>` : ''}</div>
        </div>
      </div>
      <div>${breakdown}</div>
      <div class="btn-row">
        <button type="button" class="btn-xs" data-cmp-ev="${c.id}">${icon('shield')}${esc(T().evidence)}</button>
        <button type="button" class="btn-xs primary" data-cmp-contact="${c.id}">${icon('users')}${esc(T().contact)}</button>
      </div>
    </div>`;
  }).join('');

  const reqRows = (S.job.required || []).map(sk =>
    `<tr><td><span class="tag p">${esc(sk)}</span></td>${list.map(c =>
      c.skills.includes(sk) ? `<td><span class="hm-cell hm-hit-req">✓</span></td>` : `<td><span class="hm-cell hm-miss-req">✕</span></td>`
    ).join('')}</tr>`
  ).join('');
  const prefRows = (S.job.preferred || []).map(sk =>
    `<tr><td><span class="tag">${esc(sk)}</span></td>${list.map(c =>
      c.skills.includes(sk) ? `<td><span class="hm-cell hm-hit-pref">✓</span></td>` : `<td><span class="hm-cell hm-miss-pref">·</span></td>`
    ).join('')}</tr>`
  ).join('');

  const matrixHtml = (reqRows || prefRows)
    ? `<div class="scroll"><table class="compare-table"><thead><tr><th>Skill</th>${list.map(c => `<th class="cv-id">${c.id}</th>`).join('')}</tr></thead><tbody>${reqRows}${prefRows}</tbody></table></div>`
    : '';

  const foot = `<button type="button" class="btn-sm primary" data-close-modal>${esc(T().close)}</button>`;
  const d = openModal(T().compareTitle, `<div class="compare-grid">${colsHtml}</div>${matrixHtml}`, foot, true);
  d.querySelectorAll('[data-cmp-ev]').forEach(b => b.addEventListener('click', () => { d.close(); openEvidenceModal(b.dataset.cmpEv); }));
  d.querySelectorAll('[data-cmp-contact]').forEach(b => b.addEventListener('click', () => { d.close(); openContactFlow(b.dataset.cmpContact); }));
}

function openOverrideModal(cvId) {
  const c = S.candidates.find(x => x.id === cvId);
  if (!c) return;
  const orig = c.parsed || { degree: c.degree, months: c.months, skills: c.skills };
  const degOptions = [['', 'Not stated'], [2, 'bac+2'], [3, 'bac+3'], [5, 'bac+5'], [8, 'bac+8']]
    .map(([v, t]) => `<option value="${v}" ${(c.degree ?? '') == v ? 'selected' : ''}>${t}</option>`).join('');

  const body = `
    <div class="ov-field">
      <div class="row"><label><b>${esc(T().criteria.degree)}</b></label><small>Parsed: ${orig.degree != null ? `bac+${orig.degree}` : 'none'}</small></div>
      <select id="ov-degree">${degOptions}</select>
    </div>
    <div class="ov-field">
      <div class="row"><label><b>${esc(T().criteria.months)} (months)</b></label><small>Parsed: ${orig.months != null ? `${orig.months}m` : 'none'}</small></div>
      <input id="ov-months" type="number" min="0" max="600" placeholder="Empty = not stated" value="${c.months ?? ''}">
    </div>
    <div class="ov-field">
      <div class="row"><label><b>Skills (comma separated)</b></label><small>Parsed: ${esc((orig.skills || []).join(', ') || 'none')}</small></div>
      <textarea id="ov-skills" rows="2">${esc(c.skills.join(', '))}</textarea>
    </div>
    <div class="form-field">
      <label for="ov-reason"><b>${esc(T().ovReasonLabel)}</b></label>
      <input id="ov-reason" required minlength="3" placeholder="${esc(T().ovReasonPh)}" value="${esc(c.override?.reason || '')}">
    </div>
  `;
  const foot = `${c.override ? `<button type="button" class="btn-sm danger-soft spacer" id="ov-revert">${esc(T().revert)}</button>` : ''}
    <button type="button" class="btn-sm" data-close-modal>${esc(T().cancel)}</button>
    <button type="submit" class="btn-sm primary" id="ov-save">${esc(T().ovSave)}</button>`;
  const d = openModal(`${esc(T().ovTitle)} · <span class="cv-id">${esc(cvId)}</span>`, body, foot);

  d.querySelector('#ov-revert')?.addEventListener('click', async () => {
    try {
      await api('/api/override/' + encodeURIComponent(cvId), { method: 'DELETE' });
      d.close();
      toast('Override reverted', 'ok');
      load();
    } catch (err) { toast(err.message); }
  });

  d.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const reason = d.querySelector('#ov-reason').value.trim();
    if (reason.length < 3) { toast('Please provide a reason (min 3 characters).', 'warn'); return; }
    const degVal = d.querySelector('#ov-degree').value;
    const moVal = d.querySelector('#ov-months').value.trim();
    const skillsVal = d.querySelector('#ov-skills').value.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    try {
      await api('/api/override/' + encodeURIComponent(cvId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            degree: degVal === '' ? null : +degVal,
            months: moVal === '' ? null : +moVal,
            skills: skillsVal,
          },
          reason,
        }),
      });
      d.close();
      toast('Override saved & audited', 'ok');
      load();
    } catch (err) { toast(err.message); }
  };
}

async function openContactFlow(cvId) {
  const body = `<p class="muted">${esc(T().revealBody)}</p>
    <div class="form-field"><label for="rev-reason">Reason</label><input id="rev-reason" placeholder="${esc(T().revealReasonPh)}"></div>`;
  const foot = `<button type="button" class="btn-sm" data-close-modal>${esc(T().cancel)}</button><button type="submit" class="btn-sm primary" value="ok">${icon('eye')}${esc(T().revealBtn)}</button>`;
  const d = openModal(T().revealTitle, body, foot);
  const confirmed = await new Promise(resolve => {
    d.onclose = () => resolve(d.returnValue === 'ok');
  });
  if (!confirmed) return;
  const reason = d.querySelector('#rev-reason')?.value.trim() || '';
  try {
    const c = await api(`/api/contact/${encodeURIComponent(cvId)}?reason=${encodeURIComponent(reason)}`);
    const linksHtml = (c.links || []).map(l => {
      const href = typeof l === 'string' ? (l.match(/^https?:\/\//i) ? l : 'https://' + l) : l.href;
      const label = typeof l === 'string' ? l : l.label;
      return `<p><a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a></p>`;
    }).join('');
    const contactBody = `
      <div class="grid" style="gap:8px">
        ${c.emails.map(v => `<p><a href="mailto:${esc(v)}">${esc(v)}</a></p>`).join('')}
        ${c.phones.map(v => `<p><a href="tel:${esc(v)}">${esc(v)}</a></p>`).join('')}
        ${linksHtml}
        ${!c.emails.length && !c.phones.length && !linksHtml ? '<p class="muted">No email, phone, or profile link found.</p>' : ''}
      </div>
      <p class="muted">Detected automatically from <b>${esc(c.file)}</b>. Verify against the original CV. Logged in audit trail.</p>
    `;
    const cFoot = `<a class="btn btn-sm spacer" target="_blank" href="/api/text/cvs/${encodeURIComponent(c.file)}">${esc(T().readText)}</a><button type="button" class="btn-sm primary" data-close-modal>${esc(T().close)}</button>`;
    openModal(esc(c.name || 'Name not found'), contactBody, cFoot);
  } catch (err) { toast(err.message); }
}

async function removeFiles(keys) {
  if (!keys.length) return;
  const ok = await ask(
    'Delete files?',
    `<p>${keys.map(k => esc(k.split('/')[1])).join('<br>')}</p><p class="muted">This cannot be undone.</p>`,
    'Delete'
  );
  if (!ok) return;
  try {
    for (const k of keys) {
      const [kind, name] = k.split('/');
      await api(`/api/files/${kind}/${encodeURIComponent(name)}`, { method: 'DELETE' });
    }
    toast(`${keys.length} file(s) deleted`, 'ok');
    picked.clear();
    marked.clear();
  } catch (err) { toast(err.message); }
  load();
}

async function saveSettings(body, msg = 'Settings saved. Scores updated.') {
  try {
    // Capture unsaved weights / partial-degree toggle when merging a pack in place
    const preserveForm = Boolean(body.add_pack && $('#settings'));
    const savedPartial = preserveForm ? !!$('#partial-degree')?.checked : null;
    const savedWeights = preserveForm
      ? $$('#settings [data-w]').map(el => [el.dataset.w, el.value])
      : null;

    const res = await api('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.added !== undefined) {
      toast(`${res.added} new skill(s) added from ${res.pack}.`, 'ok');
    } else {
      toast(msg, 'ok');
    }

    if (preserveForm) {
      S = await api('/api/state?job=' + encodeURIComponent(job));
      const synsEl = $('#syns');
      if (synsEl) {
        synsEl.innerHTML = Object.entries(S.synonyms).map(([k, v]) => skillRow(k, v)).join('');
        filterDictRows();
      }
      if ($('#partial-degree') && savedPartial !== null) $('#partial-degree').checked = savedPartial;
      if (savedWeights) {
        savedWeights.forEach(([k, v]) => {
          const el = $(`#settings [data-w="${k}"]`);
          if (el) el.value = v;
        });
        updateWeightPcts();
      }
      loadAudit();
    } else {
      $('#view').innerHTML = '';
      load();
    }
  } catch (err) { toast(err.message); }
}

/* ---------- Analytics SVG Slopegraph & Heatmap ---------- */
function renderSlopegraph(list) {
  const subset = [...list]
    .sort((a, b) => Math.min(a.presets[0].rank, a.presets[1].rank) - Math.min(b.presets[0].rank, b.presets[1].rank))
    .slice(0, 10);
  if (!subset.length) return `<small>${esc(T().noneListed)}</small>`;
  const rowH = 30;
  const topPad = 30;
  const h = topPad + subset.length * rowH + 14;
  const xL = 108;
  const xR = 312;
  const rankMap = idx => topPad + idx * rowH + 12;

  const orderA = [...subset].sort((a, b) => a.presets[0].rank - b.presets[0].rank);
  const orderB = [...subset].sort((a, b) => a.presets[1].rank - b.presets[1].rank);
  const posA = Object.fromEntries(orderA.map((c, i) => [c.id, rankMap(i)]));
  const posB = Object.fromEntries(orderB.map((c, i) => [c.id, rankMap(i)]));

  const lines = subset.map(c => {
    const diff = c.presets[0].rank - c.presets[1].rank; // positive = moved up in B
    const color = diff > 0 ? 'var(--ok)' : diff < 0 ? 'var(--bad)' : 'var(--mute)';
    return `<path class="slope-line" data-id="${c.id}" stroke="${color}" d="M${xL},${posA[c.id]} C${(xL + xR) / 2},${posA[c.id]} ${(xL + xR) / 2},${posB[c.id]} ${xR},${posB[c.id]}"/>`;
  }).join('');

  const leftNodes = orderA.map(c =>
    `<g class="slope-node" data-id="${c.id}"><circle cx="${xL}" cy="${posA[c.id]}" r="4.2" fill="var(--p)"/><text x="${xL - 10}" y="${posA[c.id] + 4}" text-anchor="end" font-size="11.5" font-family="var(--font-mono)" fill="var(--ink)">#${c.presets[0].rank} ${c.id}</text></g>`
  ).join('');
  const rightNodes = orderB.map(c =>
    `<g class="slope-node" data-id="${c.id}"><circle cx="${xR}" cy="${posB[c.id]}" r="4.2" fill="var(--chart-exp)"/><text x="${xR + 10}" y="${posB[c.id] + 4}" text-anchor="start" font-size="11.5" font-family="var(--font-mono)" fill="var(--ink)">${c.id} #${c.presets[1].rank}</text></g>`
  ).join('');

  return `<svg class="slopegraph" viewBox="0 0 420 ${h}" role="img" aria-label="${esc(T().slopegraph)}">
    <text x="${xL}" y="16" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--mute)">A: ${esc(T().presets[0])}</text>
    <text x="${xR}" y="16" text-anchor="start" font-size="11.5" font-weight="700" fill="var(--mute)">B: ${esc(T().presets[1])}</text>
    ${lines}${leftNodes}${rightNodes}
  </svg>`;
}

function renderHeatmap(list) {
  const req = S.job.required || [];
  const pref = S.job.preferred || [];
  const cols = [...req.map(s => [s, true]), ...pref.map(s => [s, false])];
  if (!cols.length) return `<small>${esc(T().noneListed)}</small>`;
  const top = list.slice(0, 10);
  return `<div class="scroll"><table class="heatmap">
    <thead><tr><th>${esc(T().candidate)}</th>${cols.map(([s, isReq]) => `<th title="${isReq ? 'Required' : 'Preferred'}">${esc(s)}${isReq ? '*' : ''}</th>`).join('')}</tr></thead>
    <tbody>${top.map(c => `<tr data-id="${c.id}"><td><span class="cv-id">${c.id}</span> <small class="tnum">${c.presets[preset].score.toFixed(0)}</small></td>${cols.map(([s, isReq]) => {
      const hasIt = c.skills.includes(s);
      const cls = isReq ? (hasIt ? 'hm-hit-req' : 'hm-miss-req') : (hasIt ? 'hm-hit-pref' : 'hm-miss-pref');
      return `<td><span class="hm-cell ${cls}">${hasIt ? '✓' : (isReq ? '✕' : '·')}</span></td>`;
    }).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

/* ---------- Settings Helpers ---------- */
const skillRow = (k = '', v = []) => `<div class="syn" data-syn-text="${esc((k + ' ' + v.join(' ')).toLowerCase())}"><input placeholder="Skill" value="${esc(k)}"><input placeholder="Other spellings, comma separated" value="${esc(v.filter(x => x !== k).join(', '))}"><button type="button" class="btn-sm danger-soft icon-btn" data-act="delskill" aria-label="Remove skill">${icon('trash')}</button></div>`;

function updateWeightPcts() {
  for (const i of [0, 1]) {
    const inputs = $$(`[data-w^="${i}."]`);
    const sum = inputs.reduce((s, el) => s + Math.max(0, +el.value || 0), 0);
    inputs.forEach(el => {
      const pctEl = el.parentElement.querySelector('.weight-pct');
      if (pctEl) pctEl.textContent = sum > 0 ? `${Math.round((Math.max(0, +el.value || 0) / sum) * 100)}%` : '0%';
    });
  }
}

function renderAuditRows() {
  if (!auditEntries.length) return `<small>${esc(T().auditEmpty)}</small>`;
  return auditEntries.map(e => `<div class="audit-row">
    <span class="mono muted">${esc(String(e.ts || '').replace('T', ' ').replace('Z', ''))}</span>
    <span><span class="tag ${e.action.includes('override') ? 'ov' : e.action.includes('reveal') ? 'warn' : 'p'}">${esc(e.action)}</span></span>
    <span class="cv-id">${esc(e.target || '—')}</span>
    <span class="muted">${esc(e.detail || '')}</span>
  </div>`).join('');
}

/* ---------- Views ---------- */
const views = {
  overview() {
    const l = ranked();
    if (!l.length) return empty();
    const n = l.length;
    const j = S.job;
    const sc = c => c.presets[preset].score;
    const count = fn => l.filter(fn).length;
    const have = c => j.required.filter(s => c.skills.includes(s)).length;
    const avg = l.reduce((t, c) => t + sc(c), 0) / n;
    const full = j.required.length ? count(c => have(c) === j.required.length) : 0;
    const checks = count(c => c.review.length);
    const ovCount = count(c => !!c.override);
    const gaps = j.required.map(s => [s, count(c => c.skills.includes(s))]).sort((a, b) => a[1] - b[1]);

    const kpis = [
      ['users', '', T().kpiCandidates, n, `${count(c => c.stage === 'shortlist')} ${T().stages.shortlist.toLowerCase()}`],
      ['chart', '', T().kpiAvg, avg.toFixed(1), `${T().presets[preset]}`],
      ['check', 'ok', T().kpiFullReq, j.required.length ? `${full}/${n}` : 'n/a', j.required.length ? `${Math.round((100 * full) / n)}%` : '—'],
      ['alert', ovCount ? 'ov' : 'warn', T().kpiCheck, checks, `${ovCount} ${T().kpiOverridden}`],
    ].map(([ic, cls, lbl, val, sub]) => `<div class="card kpi-card"><div class="kpi-top"><span>${esc(lbl)}</span><span class="kpi-icon ${cls}">${icon(ic)}</span></div><div class="kpi-val">${esc(val)}</div><div class="kpi-sub">${esc(sub)}</div></div>`).join('');

    const keys = Object.keys(l[0].presets[preset].details);
    const colors = { required: 'var(--p)', preferred: 'var(--chart-pref)', degree: 'var(--ok)', months: 'var(--chart-exp)' };
    const legend = `<div class="legend-row">${keys.map(k => `<span><span class="dot" style="background:${colors[k]}"></span>${esc(T().criteria[k])}</span>`).join('')}</div>`;
    const stacked = legend + l.slice(0, 7).map(c => `<div class="top-row" tabindex="0" data-id="${c.id}">
      <div class="row" style="margin-bottom:4px">
        <span class="btn-row"><b class="tnum muted">#${c.presets[preset].rank}</b><span class="cv-id">${c.id}</span>${deltaPill(c)}${stageBadge(c.stage)}${c.override ? `<span class="tag ov">${esc(T().overriddenTag)}</span>` : ''}</span>
        <span class="btn-row"><b class="tnum">${sc(c).toFixed(1)}</b><button type="button" class="btn-xs" data-id="${c.id}">${esc(T().details)}</button></span>
      </div>
      <div class="bar stack">${keys.map(k => `<i style="width:${c.presets[preset].details[k][0]}%;background:${colors[k]}" title="${esc(T().criteria[k])}: ${c.presets[preset].details[k][0]}"></i>`).join('')}</div>
    </div>`).join('');

    const asks = [
      ...j.required.map(s => `<span class="tag p">${esc(s)}</span>`),
      ...j.preferred.map(s => `<span class="tag ok">${esc(s)}</span>`),
      j.degree != null ? `<span class="tag">bac+${j.degree}</span>` : '',
      j.months != null ? `<span class="tag">${j.months}m</span>` : '',
    ].join('');

    const unknownChips = (j.unknown_skills || []).length
      ? `<div class="detail-section"><h3 style="margin-bottom:6px">${esc(T().unknownSkills)}</h3><div class="tag-row">${j.unknown_skills.map(sk => `<span class="tag-action">${esc(sk)}<button type="button" data-add-skill="${esc(sk)}">${esc(T().addSkillBtn)}</button></span>`).join('')}</div></div>`
      : '';

    const tips = [
      T().tipFirst(l[0].id, sc(l[0]).toFixed(1)),
      gaps.length ? T().tipRarest(gaps[0][0], gaps[0][1], n) : T().tipNoReq,
      l[1] && sc(l[0]) - sc(l[1]) < 5 ? T().tipClose : '',
    ].filter(Boolean);

    const jobWarnings = (j.review || []).filter(r => !r.startsWith('unknown skill:'))
      .map(r => `<div class="warn-line">${icon('alert')}<span>${esc(r)}</span></div>`).join('');

    const bands = [0, 20, 40, 60, 80].map(a => [a, count(c => sc(c) >= a && (sc(c) < a + 20 || a === 80))]);
    const topBand = Math.max(1, ...bands.map(b => b[1]));
    const columns = `<div class="cols">${bands.map(([a, v]) => `<button type="button" class="col-btn" data-jump-min="${a}" title="Filter score ≥ ${a}"><b class="tnum">${v}</b><div class="col-bar" style="height:${Math.round((105 * v) / topBand)}px"></div><small>${a}–${a + 20}</small></button>`).join('')}</div>`;

    let offset = 25;
    const groups = [
      [T().all, full, 'var(--ok)'],
      [T().some, count(c => have(c) > 0 && have(c) < j.required.length), 'var(--chart-exp)'],
      [T().none, j.required.length ? count(c => !have(c)) : 0, 'var(--bad)'],
    ];
    const donutPct = j.required.length ? Math.round((100 * full) / n) : 0;
    const donut = j.required.length
      ? `<div class="donut-wrap"><div class="donut-box"><svg class="donut" viewBox="0 0 42 42" role="img" aria-label="${esc(T().reqHeld)}">${groups.map(([, v, col]) => { const pct = (100 * v) / n; const o = offset; offset -= pct; return `<circle cx="21" cy="21" r="15.9" style="stroke:${col}" stroke-dasharray="${pct} ${100 - pct}" stroke-dashoffset="${o}"/>`; }).join('')}</svg><div class="donut-center"><div><b>${donutPct}%</b><small>${esc(T().all)}</small></div></div></div><div class="grid" style="gap:7px">${groups.map(([lbl, v, col]) => `<div class="tnum"><span class="dot" style="background:${col}"></span>${esc(lbl)}: <b>${v}</b></div>`).join('')}</div></div>`
      : `<small>${esc(T().noneListed)}</small>`;

    const covHtml = gaps.map(([s, v]) => bar(s, v, n, `${v}/${n}`, `data-jump-skill="${esc(s)}"`)).join('') || `<small>${esc(T().noneListed)}</small>`;

    return `<div class="stats">${kpis}</div>
      <div class="bento">
        ${card(T().topCandidates, stacked, '', 's8')}
        ${card(esc(S.titles[job] || job), `<div class="tag-row">${asks}</div>${unknownChips}<div class="insight-list">${tips.map(t => `<p>${esc(t)}</p>`).join('')}${jobWarnings}</div>`, '', 's4')}
        ${card(T().scoreSpread, columns, '', 's4')}
        ${card(T().reqHeld, donut, '', 's4')}
        ${card(T().covBySkill, covHtml, '', 's4')}
      </div>`;
  },

  candidates() {
    if (!S.candidates.length) return empty();
    const opt = (k, list) => `<select id="f-${k}" data-f="${k}" aria-label="${k}">${list.map(([v, t]) => `<option value="${v}" ${F[k] == v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    const reqSet = new Set(S.job?.required || []);
    const prefSet = new Set(S.job?.preferred || []);
    const allSkills = [...new Set(S.candidates.flatMap(c => c.skills))].sort();
    const reqSkills = allSkills.filter(s => reqSet.has(s));
    const prefSkills = allSkills.filter(s => prefSet.has(s) && !reqSet.has(s));
    const otherSkills = allSkills.filter(s => !reqSet.has(s) && !prefSet.has(s));

    const skillGroup = (label, list) => list.length
      ? `<div class="skill-group"><span class="skill-group-label">${esc(label)}</span><div class="skill-pills">${list.map(s => `<button type="button" data-skill="${esc(s)}" class="skill-pill ${F.skills.includes(s) ? 'on' : ''}">${esc(s)}</button>`).join('')}</div></div>`
      : '';

    const skillPopover = `<div id="skill-popover" class="skill-popover" ${skillsPanelOpen ? '' : 'hidden'}>
      ${skillGroup(T().groupReq, reqSkills)}
      ${skillGroup(T().groupPref, prefSkills)}
      ${skillGroup(T().groupOther, otherSkills)}
    </div>`;

    const filterShell = `<div class="card filter-shell">
      <div class="filter-bar">
        <div class="search-wrap">${icon('search')}<input id="f-q" data-f="q" placeholder="${esc(T().searchPlaceholder)}" value="${esc(F.q)}"></div>
        ${opt('min', [[0, T().anyScore], [20, '≥ 20'], [40, '≥ 40'], [50, '≥ 50'], [60, '≥ 60'], [70, '≥ 70'], [80, '≥ 80']])}
        ${opt('degree', [[0, T().anyDegree], [2, 'bac+2+'], [3, 'bac+3+'], [5, 'bac+5+'], [8, 'bac+8']])}
        ${opt('months', [[0, T().anyExp], [6, '6m+'], [12, '1y+'], [24, '2y+'], [60, '5y+']])}
        ${opt('check', [['', T().anyCheck], ['clear', T().clearOnly], ['todo', T().todoOnly], ['overridden', T().overriddenOnly]])}
        ${opt('stage', [['', T().anyStage], ['shortlist', T().stages.shortlist], ['hold', T().stages.hold], ['pass', T().stages.pass]])}
        ${opt('sort', [['rank', T().sortRank], ['months', T().sortMonths], ['degree', T().sortDegree], ['skills', T().sortSkills]])}
        <button type="button" class="btn-sm filter-toggle ${skillsPanelOpen ? 'on' : ''}" data-act="toggle-skills">${icon('filter')}${esc(T().skillsBtn)} <span id="skill-count" class="filter-count" ${F.skills.length ? '' : 'hidden'}>${F.skills.length}</span></button>
        <button type="button" class="btn-sm btn-ghost" data-act="reset">${esc(T().reset)}</button>
      </div>
      ${skillPopover}
      <div id="active-chips-wrap">${renderActiveChips()}</div>
    </div>`;

    return filterShell + `<div id="results" style="display:grid;gap:14px">${results()}</div>`;
  },

  analytics() {
    const l = ranked();
    if (!l.length) return empty();
    const n = l.length;
    const count = fn => l.filter(fn).length;
    const share = (lbl, v, color = '') => bar(lbl, v, n, `${v}/${n}`, '', color);

    const bands = [0, 20, 40, 60, 80].map(a =>
      share(`${a}–${a + 20}`, count(c => { const x = c.presets[preset].score; return x >= a && (x < a + 20 || a === 80); }))
    ).join('');
    const prefCov = (S.job.preferred || []).map(s => share(s, count(c => c.skills.includes(s)), 'var(--chart-pref)')).join('') || `<small>${esc(T().noneListed)}</small>`;
    const degrees = [2, 3, 5, 8, null].map(d => share(d ? `bac+${d}` : T().notFound, count(c => c.degree === d), 'var(--ok)')).join('');
    const exp = [
      [T().expUnder1, 0, 12], [T().exp1to2, 12, 24], [T().exp2to5, 24, 60], [T().exp5plus, 60, 1e9],
    ].map(([t, a, b]) => share(t, count(c => c.months != null && c.months >= a && c.months < b), 'var(--chart-exp)')).join('')
      + share(T().notFound, count(c => c.months == null), 'var(--mute)');

    return `<div class="bento">
      ${card(T().slopegraph, renderSlopegraph(l), `<small class="muted">${l.some(c => c.presets[0].rank !== c.presets[1].rank) ? esc(T().clickInspect) : esc(T().sameOrder)}</small>`, 's5')}
      ${card(T().heatmap, renderHeatmap(l), `<small class="muted">${esc(T().reqStar)}</small>`, 's7')}
      ${card(T().scoreSpread, bands, '', 's4')}
      ${card(T().prefCov, prefCov, '', 's4')}
      ${card(T().degreeDist, degrees, '', 's4')}
      ${card(T().expDist, exp, '', 's12')}
    </div>`;
  },

  files() {
    const formCard = (kind, title, extra) => card(title, `<form data-kind="${kind}">
      <label class="drop" data-drop>
        ${icon('up')}
        <b>${esc(T().dropHint)}</b>
        <small class="chosen">${esc(T().fileTypes)}</small>
        <div class="file-preview"></div>
        <input type="file" name="files" multiple ${kind === 'cvs' ? 'required' : ''} accept=".txt,.md,.docx,.doc,.odt,.rtf,.pdf,.png,.jpg,.jpeg">
      </label>
      ${extra}
      <progress max="1" value="0" hidden></progress>
      <div class="btn-row"><button type="submit" class="primary">${icon('up')}${esc(T().upload)}</button></div>
    </form>`);

    return `<div class="grid" style="align-items:stretch">
      ${formCard('cvs', T().addCvs, `<p class="muted" style="margin-bottom:10px">${esc(T().replaceNote)}</p>`)}
      ${formCard('jobs', T().addJob, `<div class="grid" style="gap:8px;margin-bottom:10px"><input name="title" placeholder="${esc(T().jobTitlePh)}"><textarea name="text" rows="3" placeholder="${esc(T().jobTextPh)}"></textarea></div>`)}
    </div>
    <div id="lists" style="display:grid;gap:14px">${lists()}</div>`;
  },

  method() {
    const weightsRows = Object.keys(T().criteria).map(k => `<tr>
      <td><b>${esc(T().criteria[k])}</b></td>
      ${[0, 1].map(i => `<td><div class="weight-cell"><input type="number" min="0" max="100" required data-w="${i}.${k}" value="${S.weights[i][k]}"><span class="weight-pct"></span></div></td>`).join('')}
    </tr>`).join('');

    const packsHtml = (S.skillPacks || []).map(p =>
      `<button type="button" class="btn-sm" data-add-pack="${esc(p.name)}" title="${esc(p.skills.join(', '))}">${icon('plus')}${esc(p.name)} <small class="muted">(${p.count})</small></button>`
    ).join('');

    const dictCard = card(
      T().skillsDict,
      `<div class="btn-row" style="margin-bottom:10px;width:100%">
        <div class="search-wrap" style="max-width:300px">${icon('search')}<input id="dict-filter" placeholder="${esc(T().dictSearchPh)}" value="${esc(dictQuery)}"></div>
        <button type="button" class="btn-sm" data-act="addskill">${icon('plus')}${esc(T().addSkill)}</button>
      </div>
      <div id="syns">${Object.entries(S.synonyms).map(([k, v]) => skillRow(k, v)).join('')}</div>`,
      `<div class="btn-row"><button type="submit" class="btn-sm primary">${esc(T().saveChanges)}</button><button type="button" class="btn-sm" data-act="defaults">${esc(T().restoreDefaults)}</button></div>`
    );

    const weightsCard = card(
      T().weightsTitle,
      `<p class="muted" style="margin-bottom:10px">${esc(T().weightsHint)}</p>
      <div class="scroll"><table class="weights-table"><thead><tr><th>Criterion</th><th>${esc(T().presets[0])}</th><th>${esc(T().presets[1])}</th></tr></thead><tbody>${weightsRows}</tbody></table></div>
      <label class="toggle-line">
        <div><b>${esc(T().partialDegreeLabel)}</b><div class="muted">${esc(T().partialDegreeHint)}</div></div>
        <input type="checkbox" id="partial-degree" ${S.partialDegree ? 'checked' : ''}>
      </label>`,
      '',
      's7'
    );

    const packsCard = card(
      T().starterPacks,
      `<p class="muted" style="margin-bottom:10px">${esc(T().starterPacksHint)}</p><div class="pack-grid">${packsHtml}</div>`,
      '',
      's5'
    );

    const auditCard = card(T().auditLogTitle, `<div id="audit-list">${renderAuditRows()}</div>`);

    return `<form id="settings" style="display:grid;gap:16px">
      <div class="bento">${weightsCard}${packsCard}</div>
      ${dictCard}
    </form>
    ${auditCard}`;
  },
};

const page = () => (views[location.hash.slice(1)] ? location.hash.slice(1) : 'overview');

function render(preserveForm = false) {
  if (!S) return;
  applyTheme();
  updateProgressBanner();
  const at = page();
  const activeId = document.activeElement?.id;

  $('#nav').innerHTML = PAGES.map(([k, ic]) =>
    `<a href="#${k}" class="${k === at ? 'on' : ''}">${icon(ic)}<span>${esc(T().pages[k])}</span></a>`
  ).join('');

  const jobSelect = S.jobs.length
    ? `<select id="job" class="select-job" aria-label="Job">${S.jobs.map(j => {
        const dup = Object.values(S.titles).filter(t => t === S.titles[j]).length > 1;
        return `<option value="${esc(j)}" ${j === job ? 'selected' : ''}>${esc(S.titles[j])}${dup ? ` (${esc(j)})` : ''}</option>`;
      }).join('')}</select>`
    : '';

  const presetSeg = `<div class="segmented" role="group" aria-label="Weighting preset">${T().presets.map((lbl, i) =>
    `<button type="button" data-preset="${i}" class="${i === preset ? 'on' : ''}">${esc(lbl)}</button>`
  ).join('')}</div>`;

  const exportBtns = S.candidates.length
    ? `<button type="button" class="btn-sm" data-act="print" title="Print summary">${icon('print')}<span class="wide">${esc(T().printSummary)}</span></button><a class="btn btn-sm primary" href="/export?job=${encodeURIComponent(job)}">${icon('down')}<span class="wide">${esc(T().exportReport)}</span></a>`
    : '';

  $('#head').innerHTML = `<div class="head-title"><h1>${esc(T().pages[at])}</h1></div><div class="head-controls">${jobSelect}${presetSeg}${exportBtns}</div>`;

  if (preserveForm && at === 'files' && $('#lists')) {
    $('#lists').innerHTML = lists();
    return;
  }
  if (preserveForm && at === 'method' && $('#settings')) {
    return;
  }

  $('#view').innerHTML = views[at]();
  if (at === 'method') {
    updateWeightPcts();
    filterDictRows();
    loadAudit();
  }
  if (activeId) document.getElementById(activeId)?.focus();
}

function filterDictRows() {
  const q = dictQuery.trim().toLowerCase();
  $$('#syns .syn').forEach(row => {
    row.style.display = !q || (row.dataset.synText || '').includes(q) ? '' : 'none';
  });
}

/* ---------- Events ---------- */
addEventListener('hashchange', () => render());

addEventListener('input', e => {
  const t = e.target;
  if (t.dataset?.f !== undefined) {
    F[t.dataset.f] = t.value;
    candPage = 1;
    updateResultsOnly();
  } else if (t.dataset?.w !== undefined) {
    updateWeightPcts();
  } else if (t.id === 'dict-filter') {
    dictQuery = t.value;
    filterDictRows();
  }
});

addEventListener('change', e => {
  const t = e.target;
  const d = t.dataset;
  if (t.id === 'job') {
    job = t.value;
    candPage = 1;
    marked.clear();
    load();
  } else if (d.mark) {
    t.checked ? marked.add(d.mark) : marked.delete(d.mark);
    const wrap = $('#bulk-bar-wrap');
    if (wrap) wrap.innerHTML = renderBulkBar(filteredCandidates().length);
    else updateResultsOnly();
  } else if (d.pick) {
    t.checked ? picked.add(d.pick) : picked.delete(d.pick);
    const l = $('#lists');
    if (l) l.innerHTML = lists();
  } else if (t.type === 'file') {
    const files = [...t.files];
    const drop = t.closest('.drop');
    if (drop) {
      drop.querySelector('.chosen').textContent = files.length
        ? `${files.length} file(s) ready (${fmtSize(files.reduce((s, f) => s + f.size, 0))})`
        : T().fileTypes;
      drop.querySelector('.file-preview').innerHTML = files.slice(0, 6).map(f =>
        `<span class="tag">${esc(f.name)}</span>`
      ).join('') + (files.length > 6 ? `<span class="tag">+${files.length - 6}</span>` : '');
    }
  }
});

// Drag-and-drop highlight states
addEventListener('dragover', e => {
  const drop = e.target.closest?.('[data-drop]');
  if (drop) { e.preventDefault(); drop.classList.add('dragging'); }
});
addEventListener('dragleave', e => {
  const drop = e.target.closest?.('[data-drop]');
  if (drop && !drop.contains(e.relatedTarget)) drop.classList.remove('dragging');
});
addEventListener('drop', e => {
  const drop = e.target.closest?.('[data-drop]');
  if (drop) drop.classList.remove('dragging');
});

// Keyboard shortcuts
addEventListener('keydown', e => {
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if (e.key === '/' && !typing && page() === 'candidates') {
    e.preventDefault();
    $('#f-q')?.focus();
    return;
  }
  if (e.key === 'Escape' && skillsPanelOpen && !$('#modal').open) {
    skillsPanelOpen = false;
    $('#skill-popover')?.setAttribute('hidden', '');
    $('[data-act="toggle-skills"]')?.classList.remove('on');
    return;
  }
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !typing && !$('#modal').open && page() === 'candidates') {
    const rows = $$('tr[data-id]');
    if (!rows.length) return;
    e.preventDefault();
    const idx = rows.findIndex(r => r.dataset.id === selected);
    const nextIdx = e.key === 'ArrowDown'
      ? Math.min(rows.length - 1, idx + 1)
      : Math.max(0, idx <= 0 ? 0 : idx - 1);
    selected = rows[nextIdx].dataset.id;
    updateResultsOnly();
    return;
  }
  if (e.key === 'Enter' && e.target.dataset?.id && !typing) {
    e.target.click();
  }
});

addEventListener('click', async e => {
  if (e.target.id === 'theme-toggle' || e.target.closest?.('#theme-toggle')) {
    theme = theme === 'dark' ? 'light' : 'dark';
    store('theme', theme);
    applyTheme();
    return;
  }
  const langBtn = e.target.closest?.('[data-lang]');
  if (langBtn) {
    lang = langBtn.dataset.lang === 'fr' ? 'fr' : 'en';
    store('lang', lang);
    render();
    return;
  }
  if (e.target.matches('input, label')) return;

  const el = e.target.closest('[data-preset],[data-id],[data-del],[data-rename],[data-retry],[data-act],[data-skill],[data-contact],[data-evidence],[data-override],[data-override-del],[data-stage-id],[data-add-skill],[data-add-pack],[data-page-kind],[data-clear-chip],[data-jump-min],[data-jump-skill]');
  if (!el) return;
  const d = el.dataset;

  if (d.preset !== undefined) {
    preset = +d.preset;
    store('preset', preset);
    render();
  } else if (d.pageKind) {
    const np = +d.page;
    if (d.pageKind === 'cand') { candPage = np; updateResultsOnly(); }
    else if (d.pageKind === 'cvFile') { cvFilePage = np; $('#lists').innerHTML = lists(); }
    else if (d.pageKind === 'jobFile') { jobFilePage = np; $('#lists').innerHTML = lists(); }
  } else if (d.clearChip) {
    if (d.clearChip.startsWith('skill:')) {
      const sk = d.clearChip.slice(6);
      F.skills = F.skills.filter(s => s !== sk);
      $$(`[data-skill="${CSS.escape(sk)}"]`).forEach(b => b.classList.remove('on'));
    } else if (d.clearChip === 'q') { F.q = ''; if ($('#f-q')) $('#f-q').value = ''; }
    else if (d.clearChip === 'min') { F.min = 0; if ($('#f-min')) $('#f-min').value = '0'; }
    else if (d.clearChip === 'degree') { F.degree = 0; if ($('#f-degree')) $('#f-degree').value = '0'; }
    else if (d.clearChip === 'months') { F.months = 0; if ($('#f-months')) $('#f-months').value = '0'; }
    else if (d.clearChip === 'check') { F.check = ''; if ($('#f-check')) $('#f-check').value = ''; }
    else if (d.clearChip === 'stage') { F.stage = ''; if ($('#f-stage')) $('#f-stage').value = ''; }
    candPage = 1;
    updateResultsOnly();
  } else if (d.jumpMin !== undefined) {
    Object.assign(F, { q: '', min: +d.jumpMin, skills: [], degree: 0, months: 0, check: '', stage: '', sort: 'rank' });
    candPage = 1;
    location.hash = 'candidates';
  } else if (d.jumpSkill) {
    Object.assign(F, { q: '', min: 0, skills: [d.jumpSkill], degree: 0, months: 0, check: '', stage: '', sort: 'rank' });
    candPage = 1;
    location.hash = 'candidates';
  } else if (d.id) {
    selected = d.id;
    if (page() === 'candidates') {
      updateResultsOnly();
      $('#detail')?.scrollIntoView({ block: 'nearest' });
    } else {
      Object.assign(F, { q: '', min: 0, skills: [], degree: 0, months: 0, check: '', stage: '', sort: 'rank' });
      candPage = 1;
      location.hash = 'candidates';
    }
  } else if (d.skill) {
    F.skills = F.skills.includes(d.skill) ? F.skills.filter(s => s !== d.skill) : [...F.skills, d.skill];
    el.classList.toggle('on', F.skills.includes(d.skill));
    candPage = 1;
    updateResultsOnly();
  } else if (d.evidence) {
    openEvidenceModal(d.evidence);
  } else if (d.override) {
    openOverrideModal(d.override);
  } else if (d.overrideDel) {
    try {
      await api('/api/override/' + encodeURIComponent(d.overrideDel), { method: 'DELETE' });
      toast('Override reverted', 'ok');
      load();
    } catch (err) { toast(err.message); }
  } else if (d.stageId) {
    const c = S.candidates.find(x => x.id === d.stageId);
    const nextStage = c?.stage === d.stageVal ? '' : d.stageVal;
    try {
      await api('/api/shortlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job, id: d.stageId, status: nextStage, note: c?.note || '' }),
      });
      if (c) c.stage = nextStage;
      updateResultsOnly();
    } catch (err) { toast(err.message); }
  } else if (d.addSkill) {
    saveSettings({ add_skill: d.addSkill }, `Added "${d.addSkill}" to skill dictionary.`);
  } else if (d.addPack) {
    saveSettings({ add_pack: d.addPack }, `Merged "${d.addPack}" skill pack.`);
  } else if (d.contact) {
    openContactFlow(d.contact);
  } else if (d.del) {
    removeFiles([d.del]);
  } else if (d.retry) {
    await api('/api/retry', { method: 'POST' });
    load();
  } else if (d.rename) {
    const modal = openModal(
      'Rename job',
      `<div class="form-field"><label for="newname">Job title</label><input id="newname" required value="${esc(S.titles[d.rename])}"></div>`,
      `<button type="button" class="btn-sm" data-close-modal>${esc(T().cancel)}</button><button type="submit" class="btn-sm primary" value="ok">${esc(T().save)}</button>`
    );
    const ok = await new Promise(r => { modal.onclose = () => r(modal.returnValue === 'ok'); });
    if (!ok) return;
    try {
      await api('/api/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: d.rename, title: modal.querySelector('#newname').value }),
      });
      toast('Job renamed', 'ok');
      load();
    } catch (err) { toast(err.message); }
  } else if (d.act === 'compare') {
    openCompareModal([...marked].slice(0, 3));
  } else if (d.act === 'print') {
    window.print();
  } else if (d.act === 'toggle-skills') {
    skillsPanelOpen = !skillsPanelOpen;
    el.classList.toggle('on', skillsPanelOpen);
    const pop = $('#skill-popover');
    if (pop) pop.hidden = !skillsPanelOpen;
  } else if (d.act === 'toggle-filenames') {
    if (revealFilenames) {
      revealFilenames = false;
      $('#lists').innerHTML = lists();
    } else {
      const ok = await ask(T().revealFnTitle, `<p class="muted">${esc(T().revealFnBody)}</p>`, T().revealFnBtn);
      if (!ok) return;
      revealFilenames = true;
      api('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reveal_filenames', target: 'files', detail: 'Temporarily revealed CV filenames in Files view' }),
      }).catch(() => {});
      $('#lists').innerHTML = lists();
    }
  } else if (d.act === 'reset') {
    Object.assign(F, { q: '', min: 0, skills: [], degree: 0, months: 0, check: '', stage: '', sort: 'rank' });
    candPage = 1;
    render();
  } else if (d.act === 'all') {
    $$('[data-mark]').forEach(b => marked.add(b.dataset.mark));
    updateResultsOnly();
  } else if (d.act === 'none') {
    marked.clear();
    updateResultsOnly();
  } else if (d.act === 'delcv') {
    removeFiles(S.files.filter(f => f.kind === 'cvs' && marked.has(f.id)).map(f => 'cvs/' + f.name));
  } else if (d.act === 'allfiles') {
    S.files.forEach(f => picked.add(`${f.kind}/${f.name}`));
    $('#lists').innerHTML = lists();
  } else if (d.act === 'delfiles') {
    removeFiles([...picked]);
  } else if (d.act === 'addskill') {
    $('#syns')?.insertAdjacentHTML('afterbegin', skillRow());
    $('#syns .syn input')?.focus();
  } else if (d.act === 'delskill') {
    el.closest('.syn')?.remove();
  } else if (d.act === 'defaults') {
    const ok = await ask('Restore defaults?', '<p class="muted">Weights, skill dictionary, and scoring mode will be reset.</p>', 'Restore');
    if (ok) saveSettings({ reset: true }, 'Defaults restored.');
  }
});

addEventListener('submit', async e => {
  if (e.target.method === 'dialog') return;
  const f = e.target;
  if (f.id === 'settings') {
    e.preventDefault();
    const weights = [{}, {}];
    const synonyms = {};
    f.querySelectorAll('[data-w]').forEach(x => {
      const [i, k] = x.dataset.w.split('.');
      weights[i][k] = +x.value;
    });
    f.querySelectorAll('.syn').forEach(r => {
      const [k, v] = r.querySelectorAll('input');
      if (k.value.trim()) synonyms[k.value] = v.value.split(',');
    });
    const partial_degree = !!f.querySelector('#partial-degree')?.checked;
    return saveSettings({ weights, synonyms, partial_degree });
  }
  if (!f.dataset?.kind) return;
  e.preventDefault();
  const btn = f.querySelector('button[type="submit"]');
  const barEl = f.querySelector('progress');
  btn.disabled = true;
  barEl.hidden = false;
  const send = () => new Promise((ok, no) => {
    const x = new XMLHttpRequest();
    x.open('POST', '/api/upload/' + f.dataset.kind);
    x.responseType = 'json';
    x.upload.onprogress = p => { if (p.lengthComputable) barEl.value = p.loaded / p.total; };
    x.onload = () => (x.status < 300 ? ok(x.response) : no(Error(x.response?.error || 'Upload failed')));
    x.onerror = () => no(Error('Upload failed'));
    x.send(new FormData(f));
  });
  try {
    const r = await send();
    if (r.saved) {
      toast(`${r.saved} file(s) added`, 'ok');
      f.reset();
      f.querySelector('.chosen').textContent = 'Upload complete';
      f.querySelector('.file-preview').innerHTML = '';
    } else {
      toast('Nothing was added. Choose a file or paste a job description.', 'warn');
    }
    if (r.rejected?.length) toast('Unsupported file type: ' + r.rejected.join(', '));
    load();
  } catch (err) {
    toast(err.message);
  }
  btn.disabled = false;
  barEl.hidden = true;
});

applyTheme();
load();
