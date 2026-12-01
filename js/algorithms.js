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

/** Merge Sort (iteratif bottom-up): bagi-dan-gabung secara bertahap. O(n log n). */
async function mergeSort(a, field, asc) {
  const s = { comparisons: 0, swaps: 0, timeMs: 0 };
  const dir = asc ? 1 : -1;
  const n = a.length;
  if (n <= 1) return s;
  let sliceStart = performance.now();
  const buf = new Array(n);
  for (let width = 1; width < n; width *= 2) {
    for (let left = 0; left < n; left += 2 * width) {
      const mid = Math.min(left + width, n);
      const right = Math.min(left + 2 * width, n);
      if (mid >= right) continue;
      let i = left, j = mid, k = left;
      while (i < mid && j < right) {
        s.comparisons++;
        if (compareGames(a[i], a[j], field) * dir <= 0) buf[k++] = a[i++];
        else buf[k++] = a[j++];
        s.swaps++;
      }
      while (i < mid) { buf[k++] = a[i++]; s.swaps++; }
      while (j < right) { buf[k++] = a[j++]; s.swaps++; }
      for (let p = left; p < right; p++) a[p] = buf[p];
      if (performance.now() - sliceStart >= YIELD_EVERY_MS) {
        s.timeMs += performance.now() - sliceStart;
        await yieldToBrowser();
        sliceStart = performance.now();
      }
    }
  }
  s.timeMs += performance.now() - sliceStart;
  return s;
}

/** Quick Sort (iteratif 3-way partition): cepat di data acak maupun banyak duplikat. O(n log n) rata-rata. */
async function quickSort(a, field, asc) {
  const s = { comparisons: 0, swaps: 0, timeMs: 0 };
  const dir = asc ? 1 : -1;
  const n = a.length;
  if (n <= 1) return s;
  let sliceStart = performance.now();
  const stack = [0, n - 1];
  while (stack.length) {
    const hi = stack.pop();
    const lo = stack.pop();
    if (lo >= hi) continue;

    const pivot = a[(lo + hi) >>> 1];
    let lt = lo, i = lo, gt = hi;
    while (i <= gt) {
      s.comparisons++;
      const c = compareGames(a[i], pivot, field) * dir;
      if (c < 0) {
        if (i !== lt) {
          const tmp = a[lt]; a[lt] = a[i]; a[i] = tmp;
          s.swaps++;
        }
        lt++; i++;
      } else if (c > 0) {
        if (i !== gt) {
          const tmp = a[i]; a[i] = a[gt]; a[gt] = tmp;
          s.swaps++;
        }
        gt--;
      } else {
        i++;
      }
    }
    if (lt - 1 - lo > hi - (gt + 1)) {
      if (lo < lt - 1) stack.push(lo, lt - 1);
      if (gt + 1 < hi) stack.push(gt + 1, hi);
    } else {
      if (gt + 1 < hi) stack.push(gt + 1, hi);
      if (lo < lt - 1) stack.push(lo, lt - 1);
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

/**
 * Jump Search: array HARUS sudah terurut pada kolom yang sama.
 * Melompat per blok sqrt(n), lalu pindai linear di blok target dan ambil semua data kembar. O(sqrt(n)).
 */
async function jumpSearch(a, field, q, qNum, asc) {
  const r = { indexes: [], total: 0, comparisons: 0, timeMs: 0 };
  const n = a.length;
  if (n === 0) return r;
  let sliceStart = performance.now();
  const cmp = idx => {
    r.comparisons++;
    const c = compareToKey(a[idx], field, q, qNum);
    return asc ? c : -c;
  };
  const step = Math.max(1, Math.floor(Math.sqrt(n)));
  let prev = 0, curr = step;
  while (prev < n) {
    const end = Math.min(curr, n) - 1;
    if (cmp(end) >= 0) break;
    prev = curr;
    curr += step;
  }
  if (prev < n) {
    const blockEnd = Math.min(curr, n);
    let first = -1;
    for (let i = prev; i < blockEnd; i++) {
      const c = cmp(i);
      if (c === 0) { first = i; break; }
      if (c > 0) break;
    }
    if (first >= 0) {
      r.total++;
      r.indexes.push(first);
      for (let i = first + 1; i < n; i++) {
        if (cmp(i) !== 0) break;
        r.total++;
        r.indexes.push(i);
        if ((i & 4095) === 4095 && performance.now() - sliceStart >= YIELD_EVERY_MS) {
          r.timeMs += performance.now() - sliceStart;
          await yieldToBrowser();
          sliceStart = performance.now();
        }
      }
    }
  }
  r.timeMs += performance.now() - sliceStart;
  return r;
}
