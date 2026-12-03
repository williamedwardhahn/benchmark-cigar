# Benchmark Cigar

The public website for Benchmark Cigar, served at https://benchmarkcigar.com by GitHub Pages from the `main` branch. Everything in this repository is public: business plans, supplier notes and anything else private live in a separate private repository.

A phone-first, single-page reference to the great cigar houses, with a personal humidor and tasting journal. Plain HTML, CSS and JavaScript modules: no build step, no dependencies.

## Run locally

    python3 -m http.server 8932

then open http://localhost:8932 (ES modules need a server; opening the file directly will not work).

## Structure

    index.html            app shell (top bar, tab bar, age gate)
    css/app.css           all styles, mobile-first
    js/app.js             router, actions, boot
    js/store.js           humidor, wishlist and journal (localStorage)
    js/ui.js              shared components
    js/components/        cigar drawing (SVG, to scale)
    js/views/             one file per screen
    js/data/              catalogue: cuba.js, new-world.js, guide.js
    sw.js                 offline cache

## Adding a house or cigar

Add an entry to `js/data/cuba.js` or `js/data/new-world.js` following the schema noted at the top of the file. It appears everywhere automatically (lists, search, journal picker).

Personal data stays in the visitor's browser. For adults of legal smoking age.
