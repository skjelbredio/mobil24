// Mobil24 — client-side filter/sort for the comparison list.
// Ports the Claude Design prototype's React state to vanilla JS over
// server-rendered cards (all plans are in the DOM for SEO; we toggle hidden).

const DATA_STEPS = [0, 1, 2, 5, 10, 15, 20, 30, 50, 100, Infinity];
const PAGE = 10;

const plansEl = document.getElementById('plans-data');
if (plansEl) {
  const PLANS = JSON.parse(plansEl.textContent);
  const cards = new Map();
  document.querySelectorAll('.m24-card').forEach((el) => cards.set(Number(el.dataset.id), el));

  const DEFAULTS = {
    dataIdx: 0, age: 0, network: 'Alle', segment: 'Privat', sort: 'pris',
    visible: PAGE, friData: false, maks: false, friTale: false,
    rollover: false, kontant: false, g5: false, esim: false, promo: true,
  };
  let s = { ...DEFAULTS };

  const $ = (id) => document.getElementById(id);
  const fmt = (n) => n.toFixed(2).replace('.', ',').replace(',00', ',–');

  function filtered() {
    const minData = DATA_STEPS[s.dataIdx];
    return PLANS.filter((p) =>
      (p.data >= (minData === Infinity ? 1e8 : minData)) &&
      (!s.friData || p.data >= 1e8) &&
      (!s.maks || p.maks) &&
      (!s.friTale || p.friTale) &&
      (!s.rollover || p.rollover) &&
      (!s.kontant || p.kontant) &&
      (!s.g5 || p.g5) &&
      (!s.esim || p.esim) &&
      (s.network === 'Alle' || p.net === s.network) &&
      (s.segment === 'Familie' ? p.familie : true) &&
      (s.age === 0 || (
        (p.maxAge === null || s.age <= p.maxAge) &&
        (p.minAge === null || s.age >= p.minAge)
      ))
    );
  }

  function sorted(list) {
    const priceOf = (p) => (s.promo && p.camp !== null ? p.camp : p.price);
    return [...list].sort((a, b) => {
      if (s.sort === 'pris') return priceOf(a) - priceOf(b);
      if (s.sort === 'data') return b.data - a.data;
      return a.provider.localeCompare(b.provider, 'nb');
    });
  }

  function render() {
    const list = sorted(filtered());
    const show = list.slice(0, s.visible);
    const showIds = new Set(show.map((p) => p.id));

    // hide all, then show + order the visible ones
    cards.forEach((el) => { el.hidden = true; el.style.order = ''; });
    show.forEach((p, i) => {
      const el = cards.get(p.id);
      if (el) { el.hidden = false; el.style.order = String(i + 1); }
    });

    // price display honors the promo toggle
    cards.forEach((el, id) => {
      const p = PLANS.find((x) => x.id === id);
      if (!p) return;
      const big = el.querySelector('.price-big');
      const sub = el.querySelector('.price-sub');
      const badge = el.querySelector('.camp-badge');
      if (!big || !sub) return;
      const showCamp = s.promo && p.camp !== null;
      big.textContent = 'Kr ' + fmt(showCamp ? p.camp : p.price);
      sub.textContent = showCamp ? 'Ord. ' + fmt(p.price) : 'per måned';
      if (badge) badge.style.display = showCamp ? '' : 'none';
    });

    $('countLabel').textContent = `Viser ${list.length} abonnement${list.length === 1 ? '' : 'er'}`;
    $('emptyState').hidden = list.length !== 0;
    $('loadMore').hidden = list.length <= s.visible;
    $('dataLabel').textContent = DATA_STEPS[s.dataIdx] === Infinity ? 'Fri data' : `${DATA_STEPS[s.dataIdx]} GB`;
    $('ageLabel').textContent = s.age === 0 ? 'Alle' : `${s.age} år`;

    const pct = (v) => (v * 100).toFixed(1) + '%';
    $('dataRange').style.background = `linear-gradient(to right, #C9ADEE ${pct(s.dataIdx / 10)}, #E7E3DC ${pct(s.dataIdx / 10)})`;
    $('ageRange').style.background = `linear-gradient(to right, #C9ADEE ${pct(s.age / 100)}, #E7E3DC ${pct(s.age / 100)})`;

    document.querySelectorAll('.m24-switch').forEach((b) => {
      b.setAttribute('aria-pressed', s[b.dataset.toggle] ? 'true' : 'false');
    });
    document.querySelectorAll('.m24-pill').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.net === s.network);
    });
    document.querySelectorAll('.m24-seg').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.seg === s.segment);
    });
  }

  function reset() { s = { ...DEFAULTS }; $('dataRange').value = '0'; $('ageRange').value = '0'; $('sortSel').value = 'pris'; render(); }

  // --- wire events ---
  document.querySelectorAll('.m24-switch').forEach((b) => {
    b.addEventListener('click', () => { const k = b.dataset.toggle; s[k] = !s[k]; s.visible = PAGE; render(); });
  });
  document.querySelectorAll('.m24-pill').forEach((b) => {
    b.addEventListener('click', () => { s.network = b.dataset.net; s.visible = PAGE; render(); });
  });
  document.querySelectorAll('.m24-seg').forEach((b) => {
    b.addEventListener('click', () => { s.segment = b.dataset.seg; s.visible = PAGE; render(); });
  });
  $('dataRange').addEventListener('input', (e) => { s.dataIdx = +e.target.value; s.visible = PAGE; render(); });
  $('ageRange').addEventListener('input', (e) => { s.age = +e.target.value; s.visible = PAGE; render(); });
  $('sortSel').addEventListener('change', (e) => { s.sort = e.target.value; render(); });
  $('resetBtn').addEventListener('click', reset);
  $('resetBtn2').addEventListener('click', reset);
  $('loadMore').addEventListener('click', () => { s.visible += PAGE; render(); });
  $('filterToggle').addEventListener('click', () => {
    const sb = $('sidebar');
    sb.classList.toggle('is-open');
    $('filterToggle').style.background = sb.classList.contains('is-open') && window.innerWidth < 860 ? '#C9ADEE' : '#ffffff';
  });

  // expand/collapse plan details
  document.querySelectorAll('.m24-card .expand-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.m24-card');
      const expanded = card.classList.toggle('is-expanded');
      btn.querySelector('.expand-label').textContent = expanded ? 'Mindre informasjon' : 'Mer informasjon';
    });
  });

  render();
}
