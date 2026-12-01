/* Logika aplikasi (pengganti GameApp.java): state array + tampilan. Semua berjalan di browser. */
const $ = id => document.getElementById(id);
const LABEL = { name: 'Nama Game', genre: 'Genre', platform: 'Platform', year: 'Tahun Rilis', no: 'No' };
const ALGO = {
  bubble: 'Bubble Sort', selection: 'Selection Sort', insertion: 'Insertion Sort',
  merge: 'Merge Sort', quick: 'Quick Sort',
  linear: 'Linear Search', binary: 'Binary Search', jump: 'Jump Search'
};
const COMPLEXITY = {
  bubble:    { best: 'Ω(<i>n</i>)',                  avg: 'Θ(<i>n</i><sup>2</sup>)',   worst: 'O(<i>n</i><sup>2</sup>)' },
  selection: { best: 'Ω(<i>n</i><sup>2</sup>)',      avg: 'Θ(<i>n</i><sup>2</sup>)',   worst: 'O(<i>n</i><sup>2</sup>)' },
  insertion: { best: 'Ω(<i>n</i>)',                  avg: 'Θ(<i>n</i><sup>2</sup>)',   worst: 'O(<i>n</i><sup>2</sup>)' },
  merge:     { best: 'Ω(<i>n</i> log <i>n</i>)',     avg: 'Θ(<i>n</i> log <i>n</i>)',  worst: 'O(<i>n</i> log <i>n</i>)' },
  quick:     { best: 'Ω(<i>n</i> log <i>n</i>)',     avg: 'Θ(<i>n</i> log <i>n</i>)',  worst: 'O(<i>n</i><sup>2</sup>)' },
  linear:    { best: 'Ω(1)',                         avg: 'Θ(<i>n</i>)',               worst: 'O(<i>n</i>)' },
  binary:    { best: 'Ω(1)',                         avg: 'Θ(log <i>n</i>)',           worst: 'O(log <i>n</i>)' },
  jump:      { best: 'Ω(1)',                         avg: 'Θ(&radic;<i>n</i>)',        worst: 'O(&radic;<i>n</i>)' }
};

// ---------- Memuat data ke array ----------
const original = GAMES_RAW.map(r => ({
  no: r[0], name: r[1], genre: r[2], platform: r[3], year: r[4],
  nameKey: r[1].toLowerCase(), genreKey: r[2].toLowerCase(), platformKey: r[3].toLowerCase()
}));

let data = original.slice(); // array yang sedang dipakai (bisa terurut)
let sortedField = null;      // kolom tempat array terurut (null = belum terurut)
let sortedAsc = true;
let page = 1, pages = 1, searchItems = null, activeDataset = 10000;
let busy = false;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => Number(n).toLocaleString('id-ID');
const ms = (n, d) => n.toFixed(d).replace('.', ',');
const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); // beri browser waktu menggambar

class BadRequest extends Error {}

function setBusy(state) {
  busy = state;
  [$('btnSort'), $('btnReset'), $('btnSearch'), $('btnSample'), ...$('datasetTabs').querySelectorAll('button')]
    .forEach(b => b.disabled = state);
}

function startLiveTimer(el, label) {
  const t0 = performance.now();
  let rafId = 0, stopped = false;
  const render = () => {
    if (stopped) return;
    el.textContent = `${label} ${ms((performance.now() - t0) / 1000, 2)} detik`;
    rafId = requestAnimationFrame(render);
  };
  render();
  return () => {
    stopped = true;
    cancelAnimationFrame(rafId);
  };
}

function showComplexity(el, algo) {
  const c = COMPLEXITY[algo];
  if (!c) { el.textContent = ''; return; }
  el.innerHTML =
    '<span>Kompleksitas waktu:</span>' +
    `<span class="c-tag"><b>Terbaik</b><span class="math">${c.best}</span></span>` +
    `<span class="c-tag"><b>Rata-rata</b><span class="math">${c.avg}</span></span>` +
    `<span class="c-tag"><b>Terburuk</b><span class="math">${c.worst}</span></span>`;
}

function complexityChip(algo) {
  const c = COMPLEXITY[algo];
  return c ? `<span class="chip">Kompleksitas: <span class="math">${c.avg}</span> · <span class="math">${c.worst}</span></span>` : '';
}

function showStatus() {
  $('status').textContent = sortedField
    ? `${num(data.length)} data · terurut berdasarkan ${LABEL[sortedField]} (${sortedAsc ? 'naik' : 'turun'})`
    : `${num(data.length)} data · belum terurut (urutan acak dari file)`;
}

function resetTitleAndPager() {
  searchItems = null; page = 1;
  $('tableTitle').textContent = 'Data (array saat ini)';
  $('pager').hidden = false;
}

// ---------- Tabel + paging ----------
function showRows(items) {
  $('rows').innerHTML = items.length ? items.map(it =>
    `<tr><td>${num(it.pos)}</td><td>${it.g.no}</td><td>${esc(it.g.name)}</td><td>${esc(it.g.genre)}</td><td>${esc(it.g.platform)}</td><td>${it.g.year}</td></tr>`
  ).join('') : '<tr><td colspan="6">Tidak ada data yang cocok.</td></tr>';
}

function loadPage() {
  const size = Number($('size').value);
  const src = searchItems; // hasil pencarian, atau null = seluruh array
  const total = src ? src.length : data.length;
  pages = Math.max(1, Math.ceil(total / size));
  page = Math.max(1, Math.min(page, pages));
  const from = (page - 1) * size, to = Math.min(total, from + size);
  const items = [];
  for (let i = from; i < to; i++) items.push(src ? src[i] : { pos: i + 1, g: data[i] });
  showRows(items);
  $('pageInfo').textContent = `Halaman ${num(page)} dari ${num(pages)}`;
  $('first').disabled = $('prev').disabled = page <= 1;
  $('next').disabled = $('last').disabled = page >= pages;
}

// ---------- Ukuran data ----------
$('datasetTabs').onclick = e => {
  if (busy) return;
  const button = e.target.closest('button[data-size]');
  if (!button || Number(button.dataset.size) === activeDataset) return;
  const size = Number(button.dataset.size);
  data = original.slice(0, size);
  sortedField = null; sortedAsc = true;
  activeDataset = size;
  $('datasetTabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  resetTitleAndPager();
  $('sortResult').textContent = '';
  $('searchResult').textContent = '';
  showStatus(); loadPage();
};

// ---------- Sorting ----------
$('btnSort').onclick = async () => {
  if (busy) return;
  setBusy(true);
  const stopTimer = startLiveTimer($('sortResult'), 'Memproses…');
  await nextFrame();
  try {
    const algo = $('sAlgo').value, field = $('sField').value, asc = $('sOrder').value !== 'desc';
    const fn = { bubble: bubbleSort, selection: selectionSort, insertion: insertionSort, merge: mergeSort, quick: quickSort }[algo];
    if (!fn) throw new BadRequest('Algoritma sorting tidak dikenal: ' + algo);
    const st = await fn(data, field, asc);
    stopTimer();
    sortedField = field; sortedAsc = asc;
    $('sortResult').innerHTML =
      `<span class="ok">${ALGO[algo]} selesai</span> — ${num(data.length)} data, kolom ${LABEL[field]} (${asc ? 'naik' : 'turun'})` +
      `<div class="stats"><span class="chip">Waktu: ${ms(st.timeMs, 2)} ms</span><span class="chip">Perbandingan: ${num(st.comparisons)}</span><span class="chip">Pertukaran/pergeseran: ${num(st.swaps)}</span>${complexityChip(algo)}</div>`;
    resetTitleAndPager();
    showStatus(); loadPage();
  } catch (e) {
    stopTimer();
    $('sortResult').innerHTML = `<span class="err">${esc(e.message)}</span>`;
  } finally {
    stopTimer();
    setBusy(false);
  }
};

$('btnReset').onclick = () => {
  if (busy) return;
  data = original.slice(0, data.length);
  sortedField = null; sortedAsc = true;
  showStatus();
  $('sortResult').textContent = 'Array dikembalikan ke urutan awal dari file.';
  resetTitleAndPager(); loadPage();
};

// ---------- Pencarian ----------
$('btnSearch').onclick = async () => {
  if (busy) return;
  const algo = $('qAlgo').value, field = $('qField').value, raw = $('qText').value.trim();
  let stopTimer = null;
  try {
    if (!raw) throw new BadRequest('Kata kunci pencarian tidak boleh kosong.');
    let qNum = 0;
    if (field === 'year' || field === 'no') {
      if (!/^-?\d+$/.test(raw)) throw new BadRequest('Kolom ini berisi angka, jadi kata kunci harus angka.');
      qNum = parseInt(raw, 10);
    }
    if ((algo === 'binary' || algo === 'jump') && field !== sortedField) {
      throw new BadRequest(`${ALGO[algo]} butuh data yang sudah terurut pada kolom yang sama. ` +
        'Urutkan dulu berdasarkan kolom ini memakai salah satu algoritma sorting.');
    }
    const q = raw.toLowerCase();
    const searchFn = {
      linear: () => linearSearch(data, field, q, qNum),
      binary: () => binarySearch(data, field, q, qNum, sortedAsc),
      jump: () => jumpSearch(data, field, q, qNum, sortedAsc)
    }[algo];
    if (!searchFn) {
      throw new BadRequest('Algoritma pencarian tidak dikenal: ' + algo);
    }
    setBusy(true);
    stopTimer = startLiveTimer($('searchResult'), 'Mencari…');
    await nextFrame();
    const r = await searchFn();
    stopTimer();

    searchItems = r.indexes.map(i => ({ pos: i + 1, g: data[i] }));
    $('tableTitle').textContent = 'Hasil pencarian';
    $('pager').hidden = false;
    page = 1;
    loadPage();
    let html = r.total > 0
      ? `<span class="ok">Ditemukan ${num(r.total)} data</span> dengan ${ALGO[algo]}`
      : `<span class="err">Tidak ditemukan</span> dengan ${ALGO[algo]}`;
    html += `<div class="stats"><span class="chip">Waktu: ${ms(r.timeMs, 3)} ms</span><span class="chip">Perbandingan: ${num(r.comparisons)}</span>${complexityChip(algo)}</div>`;
    html += '<div class="btns"><button id="showAllRows">Kembali ke seluruh data</button></div>';
    $('searchResult').innerHTML = html;
  } catch (e) {
    if (stopTimer) stopTimer();
    $('searchResult').innerHTML = `<span class="err">${esc(e.message)}</span>`;
  } finally {
    if (stopTimer) stopTimer();
    setBusy(false);
  }
};

$('searchResult').onclick = e => {
  if (busy || e.target.id !== 'showAllRows') return;
  resetTitleAndPager(); loadPage();
};

$('btnSample').onclick = () => {
  if (busy) return;
  const g = data[Math.floor(Math.random() * data.length)];
  $('qText').value = String(g[$('qField').value]);
};
$('qText').addEventListener('keydown', e => { if (e.key === 'Enter') $('btnSearch').click(); });

// ---------- Navigasi halaman ----------
$('first').onclick = () => { page = 1; loadPage(); };
$('prev').onclick = () => { page--; loadPage(); };
$('next').onclick = () => { page++; loadPage(); };
$('last').onclick = () => { page = pages; loadPage(); };
$('size').onchange = () => { page = 1; loadPage(); };

$('sAlgo').onchange = () => showComplexity($('sComplexity'), $('sAlgo').value);
$('qAlgo').onchange = () => showComplexity($('qComplexity'), $('qAlgo').value);

showComplexity($('sComplexity'), $('sAlgo').value);
showComplexity($('qComplexity'), $('qAlgo').value);
showStatus();
loadPage();
