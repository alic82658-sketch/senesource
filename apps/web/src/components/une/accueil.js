import { lireSuivis, enregistrer } from '../../lib/suivi';
import regions from './electricite.json';
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const playback = $('#movie video'),
  sel = $('#locality');
const fmt = (x) => x.toLocaleString('fr-FR');
regions.forEach((row, i) => sel.add(new Option(row[0], i)));
function selectRegion() {
  let total = sel.value === 'all',
    row = total ? ['Sénégal', 12683, 6571, 6471] : regions[Number(sel.value)],
    [name, , on, no] = row;
  $('#big').textContent = fmt(no);
  $('#bigCaption').textContent = total
    ? 'localités à électrifier au Sénégal'
    : no === 0
      ? 'localité à électrifier selon le plan'
      : 'localités à électrifier dans la région de ' + name;
  $('#explain').textContent = total
    ? 'Le plan national en recense 1 586 dans la seule région de Louga.'
    : no === 0
      ? 'Le plan classe les 1 706 localités de Dakar comme électrifiées. Cela ne garantit pas un accès pour chaque foyer.'
      : 'Le plan classe séparément les ' + fmt(on) + ' localités de la région où un projet est en cours.';
  ['#elect', '#work', '#todo'].forEach((k, i) => {
    $(k).textContent = fmt(row[i + 1]);
    let bar = all('.bars i')[i];
    bar.style.flex = row[i + 1] + ' 1 0';
    bar.style.display = row[i + 1] ? 'block' : 'none';
  });
  all('tbody tr').forEach((tr, i) => tr.classList.toggle('chosen', String(i) === sel.value));
}
sel.onchange = selectRegion;
selectRegion();
// Les brèves du fil correspondent à l’ordre des entrées datées de cette édition.
const items = all('#headlines a');
let position = items.findIndex((a) => a.href === $('#instant').href);
function ticker(inc) {
  position = (position + items.length + inc) % items.length;
  const link = items[position],
    out = $('#instant');
  out.href = link.href;
  out.textContent = shortHeadlines[position];
  out.title = out.textContent;
}
$('#back').onclick = () => ticker(-1);
$('#next').onclick = () => ticker(1);
for (let a of document.links)
  if (a.href.startsWith('https:') && a.origin !== location.origin) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
const dialogs = all('dialog');
for (let d of dialogs) {
  const close = document.createElement('button');
  close.setAttribute('aria-label', 'Fermer');
  close.className = 'symbol';
  close.innerHTML =
    '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M5 5l14 14M5 19L19 5"/></svg>';
  close.onclick = () => d.close();
  d.querySelector('header').append(close);
  d.addEventListener('click', (e) => {
    const r = d.getBoundingClientRect();
    if (
      e.target === d &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      d.close();
  });
}
function closeDialogs() {
  dialogs.forEach((d) => {
    if (d.open) d.close();
  });
}
function show(id) {
  closeDialogs();
  let d = document.getElementById(id);
  d.showModal();
  d.scrollTop = 0;
  if (id === 'favoris') listerSuivis();
  if (id === 'find') {
    $('#q').value = '';
    results();
    $('#q').focus();
  }
  if (id === 'numbers' && sel.value !== 'all') {
    let tr = d.querySelector('tr.chosen');
    if (tr) tr.scrollIntoView({ block: 'center' });
  }
}
document.addEventListener('click', (e) => {
  let b = e.target.closest('[data-open],[data-time],a[href^="#"]');
  if (!b) return;
  if (b.dataset.open) show(b.dataset.open);
  else if ('time' in b.dataset) {
    show('movie');
    const time = Number(b.dataset.time);
    if (playback.readyState >= 1) playback.currentTime = time;
    else
      playback.onloadedmetadata = () => {
        playback.currentTime = time;
      };
    playback.play().catch(() => {});
  } else if (b.hash) closeDialogs();
});
$('#movie').addEventListener('close', () => {
  if (!$('#movie').open) playback.pause();
});
for (const button of all('[data-zoom]')) {
  button.onclick = () => {
    const view = button.closest('dialog').querySelector('.docView');
    const zoomed = view.classList.toggle('zoomed');
    button.textContent = zoomed ? 'Réduire' : 'Agrandir';
    button.setAttribute('aria-pressed', String(zoomed));
  };
}
const docHajj = $('#lire-document');
if (docHajj)
  docHajj.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show('pelerinage');
  });
$('#bigger').onclick = () => {
  const up = document.documentElement.classList.toggle('large');
  $('#bigger').textContent = up ? 'Rétablir la taille du texte' : 'Agrandir les textes';
  $('#bigger').setAttribute('aria-pressed', String(up));
  closeDialogs();
};
$('#tip').onsubmit = (e) => {
  e.preventDefault();
  const txt = $('#info').value.trim();
  if (!txt) {
    $('#info').focus();
    return;
  }
  const body = txt + ($('#url').value ? '\n\nLien transmis\n' + $('#url').value : '');
  location.href =
    'mailto:contact@senesource.com?subject=' +
    encodeURIComponent('SeneSource — Proposition de vérification') +
    '&body=' +
    encodeURIComponent(body);
};
const articles = all('.ancien');
const index = [
  ...articles.map((a) => [
    a.querySelector('strong').textContent,
    a.href,
    a.dataset.section +
      ' ' +
      a.dataset.sujet +
      ' ' +
      a.dataset.id.split('-').join(' ') +
      ' ' +
      (a.dataset.id.startsWith('072-')
        ? 'hadj mecque islam pèlerinage hajj prix acompte forfait 150000'
        : ''),
  ]),
  [
    'Cheikh Bara Ndiaye · Comparer le communiqué et les propos de l’avocat',
    'compare',
    'parquet dakar libération justice suspension classement ciré clédor ly',
  ],
  ['Électricité · Les chiffres par région', '#regions', 'localités énergie électrification Sénégal'],
  ['Cheikh Diba · Un faux relevé bancaire', 'bank', 'ecobank africa check compte réseaux sociaux'],
  ['La vidéo · Cheikh Bara Ndiaye, Sen TV et Abdou Nguer', '#tv', 'SeneSource TV procès journaliste'],
  ...items
    .filter((a) => a.origin !== location.origin)
    .map((a) => [
      a.querySelector('span').firstChild.textContent.trim(),
      a.href,
      a.querySelector('small').textContent,
    ]),
  ...regions.map((row, i) => [row[0] + ' · Accès à l’électricité', '#regions', '', i]),
];
const norm = (s) =>
  s
    .replace(/(\d)[\s.,]+(?=\d{3}\b)/g, '$1')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
function results() {
  const words = norm($('#q').value).split(' ');
  let matches = index.filter((e) => words.every((w) => norm(e[0] + ' ' + e[2]).includes(w)));
  $('#count').textContent = matches.length
    ? matches.length + ' résultat' + (matches.length > 1 ? 's' : '')
    : 'Aucun résultat pour cette recherche. Essayez un autre mot.';
  let p = $('#matches');
  p.replaceChildren();
  for (let [title, target, , choice] of matches) {
    let link = target.startsWith('http') || target.startsWith('#'),
      a = document.createElement(link ? 'a' : 'button');
    a.textContent = title;
    if (link) {
      a.href = target;
      if (target.startsWith('http') && a.origin !== location.origin) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      if (choice !== undefined)
        a.onclick = () => {
          sel.value = choice;
          selectRegion();
        };
    } else a.dataset.open = target;
    p.append(a);
  }
}
$('#q').oninput = results;
const stories = [
  [
    'Le Sénégal a réglé sa cotisation à la Grande Muraille verte, selon le ministre',
    'Aliou Gori Diouf, ministre de l’Environnement, a annoncé à Dakar que le Sénégal avait versé sa cotisation à l’agence panafricaine de la Grande Muraille verte.',
    'La déclaration du ministre',
    'Il s’agit de la contribution du Sénégal à l’agence. Le montant versé ne permet pas de mesurer les surfaces reboisées.',
  ],
  null,
  [
    'Le ministre veut doubler le fonds horticole',
    'À Mbour, le ministre du Commerce, Serigne Gueye Diop, a dit avoir demandé à l’Agence de régulation des marchés de porter ce fonds de 1 à 2 milliards de francs CFA.',
    'Une demande à distinguer du versement',
    'Le ministre souhaite financer l’achat et le stockage des excédents de fruits et légumes. L’annonce seule ne prouve pas que les crédits supplémentaires sont déjà disponibles.',
  ],
  [
    'Hajj 2027 au Sénégal, le montant du forfait est connu',
    'La Délégation générale au pèlerinage annonce un prix de 4 450 000 F CFA par candidat pour la formule qu’elle organise.',
    'Pour les candidats ayant versé un acompte',
    'Le communiqué précise que les personnes ayant déjà versé 4 300 000 F CFA ont un solde de 150 000 F CFA. La RTS et l’APS rapportent les mêmes montants.',
  ],
  [
    'À Danthiady, un projet de gestion des déchets ménagers',
    'Dans la commune d’Ogo, région de Matam, le village de Danthiady travaille sur la collecte et la valorisation des déchets avec les habitants et les acteurs locaux.',
    'Ce que l’on sait',
    'Le projet est en cours. Son lancement ne suffit pas à établir la quantité de déchets déjà traités.',
  ],
  [
    'À Kaffrine, un réseau veut former des jeunes à l’agroalimentaire',
    'La présidente du Réseau agricole pour l’autonomisation des jeunes et des femmes, Awa Salane, a annoncé un projet de formation à la transformation de produits agricoles dans la région de Kaffrine.',
    'Une formation annoncée',
    'Le réseau prévoit de se déplacer dans les départements de la région. L’annonce porte sur un objectif de formation, pas sur un bilan de personnes déjà formées.',
  ],
  [
    'Match nul dans le derby de Rufisque',
    'AJEL et Teungueth FC ont fait match nul, un but partout, dimanche au stade Ngalandou Diouf. La rencontre comptait pour la neuvième journée du championnat sénégalais.',
    'La série de Teungueth FC',
    'Au terme de cette rencontre, le champion sortant restait sur quatre journées de championnat sans victoire, d’après l’APS.',
  ],
];
const shortHeadlines = [
  'Grande Muraille verte, le ministre annonce le paiement du Sénégal',
  'Le parquet suspend les poursuites contre Cheikh Bara Ndiaye',
  'Le ministre veut doubler le fonds horticole',
  'Hajj 2027, le forfait est fixé à 4 450 000 F CFA',
  'Des habitants de Danthiady mobilisés contre les déchets',
  'À Kaffrine, un réseau veut former des jeunes à l’agroalimentaire',
  'Derby de Rufisque, match nul entre AJEL et Teungueth FC',
];
function briefView(i) {
  if (i === 1) {
    show('compare');
    return;
  }
  if (!stories[i]) return;
  const [title, txt, tag, context] = stories[i];
  $('#shortTime').textContent = 'APS · ' + items[i].querySelector('time').textContent;
  $('#shortTitle').textContent = title;
  $('#shortText').textContent = txt;
  $('#shortLabel').textContent = tag;
  $('#shortNote').textContent = context;
  $('#shortSource').href = items[i].href;
  show('short');
}
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('#instant, #headlines a, #matches a, a.brief');
  if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
  const i = items.findIndex((e) => e.href === a.href);
  if (i < 0 || a.origin === location.origin || a.target === '_self') return;
  ev.preventDefault();
  briefView(i);
});
let timer = null,
  paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function interval() {
  clearInterval(timer);
  const pa = $('#pause');
  pa.classList.toggle('stopped', paused);
  pa.setAttribute('aria-label', paused ? 'Relancer le défilement' : 'Suspendre le défilement');
  if (!paused)
    timer = setInterval(() => {
      if (!document.hidden && !$('dialog[open]') && !$('.ticker').matches(':hover, :focus-within'))
        ticker(1);
    }, 8500);
}
$('#pause').onclick = () => {
  paused = !paused;
  interval();
};
interval();

// Les résultats et le suivi sont bâtis sur les liens déjà rendus par le serveur.
const morceaux = 6;
let limite = morceaux;
let section = '';
function filtrer() {
  let n = 0;
  for (const a of articles) {
    const retenu = !section || a.dataset.section === section;
    a.hidden = !retenu || ++n > limite;
  }
  $('#plus').hidden = n <= limite;
  $('#plus').textContent = 'Voir plus de dossiers (' + Math.max(0, n - limite) + ')';
}
for (const bouton of all('[data-filter]')) {
  bouton.onclick = () => {
    section = bouton.dataset.filter;
    for (const b of all('[data-filter]')) b.setAttribute('aria-pressed', String(b === bouton));
    limite = morceaux;
    filtrer();
  };
}
$('#plus').onclick = () => {
  const premier = articles.find((a) => a.hidden && (!section || section === a.dataset.section));
  limite += morceaux;
  filtrer();
  premier?.focus({ preventScroll: true });
};
filtrer();
function listerSuivis() {
  const saved = lireSuivis();
  const selection = articles.filter((a) => saved[a.dataset.id]);
  const liste = $('#selection');
  const badge = $('#maj');
  const extra = selection.filter((a) => saved[a.dataset.id] !== a.dataset.revision);
  const retour=$('#nouveautes');
  retour.hidden=!extra.length;
  retour.textContent=extra.length===1?'Du nouveau dans votre dossier · '+extra[0].querySelector('strong').textContent:extra.length+' de vos dossiers ont évolué. Voir les mises à jour';
  badge.hidden = !selection.length;
  badge.classList.toggle('change', !!extra.length);
  badge.textContent = extra.length || selection.length;
  $('.marques').setAttribute(
    'aria-label',
    'Mes dossiers' + (extra.length ? ' · ' + extra.length + ' à relire' : ''),
  );
  $('#infoSuivi').textContent = !selection.length
    ? 'Choisissez « Suivre ce dossier » sous un titre. Vous retrouverez ici vos articles et leurs mises à jour, sur cet appareil.'
    : 'Suivi sur cet appareil. La mention « Mis à jour » indique les dossiers qui ont évolué depuis votre lecture.';
  liste.replaceChildren();
  for (const original of [...extra, ...selection.filter((a) => !extra.includes(a))]) {
    const box = document.createElement('div');
    const lien = document.createElement('a');
    lien.href = original.href;
    const tag = document.createElement('small');
    const change = extra.includes(original);
    tag.textContent = (change ? 'Mis à jour · ' : '') + original.querySelector('.cat').textContent;
    if (change) tag.className = 'nouveau';
    lien.append(tag, original.querySelector('strong').textContent);
    const bouton = document.createElement('button');
    bouton.textContent = 'Retirer';
    bouton.setAttribute(
      'aria-label',
      'Retirer ce dossier du suivi · ' + original.querySelector('strong').textContent,
    );
    bouton.addEventListener('click', () => {
      enregistrer(original.dataset.id, null);
      $('#favoris .symbol').focus();
    });
    box.append(lien, bouton);
    liste.append(box);
  }
}
for (const nom of ['ss-suivi', 'storage', 'pageshow']) window.addEventListener(nom, listerSuivis);
listerSuivis();
if (location.hash === '#suivis') {
  show('favoris');
  history.replaceState(null, '', location.pathname + location.search);
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#find').open) {
    e.preventDefault();
    $('#find').close();
    return;
  }
  if (
    e.key === '/' &&
    !e.ctrlKey &&
    !e.metaKey &&
    !$('dialog[open]') &&
    !e.target.closest('input,textarea,select')
  ) {
    e.preventDefault();
    show('find');
  }
});
