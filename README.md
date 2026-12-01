# Game Sorter & Searcher (HTML + CSS + JavaScript)

Versi web murni dari proyek Java GameSorter. Tidak butuh Java, server, maupun database:
cukup buka `index.html` di browser (klik dua kali).

## Struktur
    index.html          halaman utama
    css/style.css       tampilan
    js/data.js          10.000 data game (hasil konversi dari games.csv) dimuat ke array
    js/algorithms.js    Bubble, Selection, Insertion, Merge, Quick Sort + Linear, Binary & Jump Search (manual)
    js/app.js           logika aplikasi (pengganti GameApp.java) + tampilan tabel
    games.csv           data asli (cadangan, tidak dipakai langsung oleh halaman)

## Padanan dengan versi Java
    Sorting.java / Searching.java  ->  js/algorithms.js
    GameApp.java (endpoint API)    ->  js/app.js
    Game.java, Stats.java, Json.java -> tidak perlu (objek JS biasa)
    web/index.html                 ->  index.html + css/style.css

Jumlah perbandingan dan pertukaran sama persis dengan versi Java; hanya waktu eksekusi yang berbeda.
Saat sorting data 10.000 (terutama Bubble Sort) halaman bisa terasa diam beberapa detik; itu normal.
