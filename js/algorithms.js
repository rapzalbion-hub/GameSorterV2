/*
 * Algoritma Sorting & Searching (ditulis manual, tanpa Array.prototype.sort).
 * Port dari Sorting.java dan Searching.java.
 * Array diurutkan di tempat (in-place).
 */

const FIELDS = ['name', 'genre', 'platform', 'year', 'no'];
const YIELD_EVERY_MS = 33; // jeda berkala agar timer real-time di browser tetap ter-render
const yieldToBrowser = () => new Promise(r => setTimeout(r, 0));

/** Membandingkan dua game berdasarkan kolom (huruf besar/kecil diabaikan). */
function compareGames(x, y, field) {
  if (field === 'year' || field === 'no') return x[field] - y[field];
  const a = x[field + 'Key'], b = y[field + 'Key']; // versi huruf kecil, dihitung sekali di awal
  return a < b ? -1 : a > b ? 1 : 0;
}

function compareToKey(g, field, q, qNum) {
  if (field === 'year' || field === 'no') return g[field] - qNum;
  const a = g[field + 'Key'];
  return a < q ? -1 : a > q ? 1 : 0;
}

/** Bubble Sort: bandingkan tetangga, tukar bila salah urutan. O(n^2). */
async function bubbleSort(a, field, asc) {
  const s = { comparisons: 0, swaps: 0, timeMs: 0 };
  const dir = asc ? 1 : -1;
  let sliceStart = performance.now();
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      s.comparisons++;
      if (compareGames(a[j], a[j + 1], field) * dir > 0) {
        const tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;
        s.swaps++;
        swapped = true;
      }
    }
    if (!swapped) break; // sudah terurut, berhenti lebih awal
    if (performance.now() - sliceStart >= YIELD_EVERY_MS) {
      s.timeMs += performance.now() - sliceStart;
      await yieldToBrowser();
      sliceStart = performance.now();
    }
  }
  s.timeMs += performance.now() - sliceStart;
  return s;
}

/** Selection Sort: pilih elemen terkecil, taruh di posisi depan. O(n^2). */
async function selectionSort(a, field, asc) {
  const s = { comparisons: 0, swaps: 0, timeMs: 0 };
  const dir = asc ? 1 : -1;
  let sliceStart = performance.now();
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      s.comparisons++;
      if (compareGames(a[j], a[min], field) * dir < 0) min = j;
    }
    if (min !== i) {
      const tmp = a[i]; a[i] = a[min]; a[min] = tmp;
      s.swaps++;
    }
    if (performance.now() - sliceStart >= YIELD_EVERY_MS) {
      s.timeMs += performance.now() - sliceStart;
      await yieldToBrowser();
      sliceStart = performance.now();
    }
  }
  s.timeMs += performance.now() - sliceStart;
  return s;
}

/** Insertion Sort: sisipkan tiap elemen ke bagian kiri yang sudah terurut. O(n^2). */
async function insertionSort(a, field, asc) {
  const s = { comparisons: 0, swaps: 0, timeMs: 0 };
  const dir = asc ? 1 : -1;
  let sliceStart = performance.now();
  const n = a.length;
  for (let i = 1; i < n; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0) {
      s.comparisons++;
      if (compareGames(a[j], key, field) * dir > 0) {
        a[j + 1] = a[j]; // geser ke kanan
        s.swaps++;
        j--;
      } else break;
    }
    a[j + 1] = key;
    if (performance.now() - sliceStart >= YIELD_EVERY_MS) {
      s.timeMs += performance.now() - sliceStart;
      await yieldToBrowser();
      sliceStart = performance.now();
    }
  }
  s.timeMs += performance.now() - sliceStart;
  return s;
}

/** Linear Search: periksa elemen satu per satu dari awal sampai akhir. O(n). */
async function linearSearch(a, field, q, qNum) {
  const r = { indexes: [], total: 0, comparisons: 0, timeMs: 0 };
  let sliceStart = performance.now();
  for (let i = 0; i < a.length; i++) {
    r.comparisons++;
    if (compareToKey(a[i], field, q, qNum) === 0) {
      r.total++;
      r.indexes.push(i);
    }
    if ((i & 4095) === 4095 && performance.now() - sliceStart >= YIELD_EVERY_MS) {
      r.timeMs += performance.now() - sliceStart;
      await yieldToBrowser();
      sliceStart = performance.now();
    }
  }
  r.timeMs += performance.now() - sliceStart;
  return r;
}

/**
 * Binary Search: array HARUS sudah terurut pada kolom yang sama.
 * Cari kemunculan pertama (lower bound), lalu baca data kembar di sebelahnya. O(log n).
 */
async function binarySearch(a, field, q, qNum, asc) {
  const r = { indexes: [], total: 0, comparisons: 0, timeMs: 0 };
  let sliceStart = performance.now();
  let lo = 0, hi = a.length - 1, first = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    r.comparisons++;
    let c = compareToKey(a[mid], field, q, qNum);
    if (!asc) c = -c;
    if (c === 0) { first = mid; hi = mid - 1; }   // simpan, cari yang lebih awal
    else if (c < 0) lo = mid + 1;
    else hi = mid - 1;
  }
  if (first >= 0) {
    for (let i = first; i < a.length; i++) {
      r.comparisons++;
      if (compareToKey(a[i], field, q, qNum) !== 0) break;
      r.total++;
      r.indexes.push(i);
      if ((i & 4095) === 4095 && performance.now() - sliceStart >= YIELD_EVERY_MS) {
        r.timeMs += performance.now() - sliceStart;
        await yieldToBrowser();
        sliceStart = performance.now();
      }
    }
  }
  r.timeMs += performance.now() - sliceStart;
  return r;
}
