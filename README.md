# Benchmark Cigar

The public website for Benchmark Cigar, served at https://benchmarkcigar.com by GitHub Pages from the `main` branch. Everything in this repository is public: business plans, supplier notes and anything else private live in a separate private repository.

A phone-first, single-page reference to the great cigar houses, with a personal humidor and tasting journal. Plain HTML, CSS and JavaScript modules: no build step, no dependencies.

## Run locally

    python3 -m http.server 8932

then open http://localhost:8932 (ES modules need a server; opening the file directly will not work).

## Before every push

    node scripts/check.mjs

It fails if the catalogue has a duplicate or malformed entry, if a collection or view points at a cigar that does not exist, or if `sw.js` does not list every file needed offline. GitHub runs the same check on each push.

## Structure

    index.html            app shell (top bar, tab bar, age prompt, shared icons)
    css/app.css           all styles, mobile-first
    js/app.js             router, focus handling, actions, boot
    js/store.js           humidor, wishlist and journal (localStorage)
    js/ui.js              shared components and the brand mark
    js/components/        cigar drawing (SVG, to scale)
    js/views/             one file per screen
    js/data/              catalogue: cuba.js, new-world.js, guide.js
    sw.js                 offline cache (lists every file to precache)
    scripts/check.mjs     data and offline-list check

## Adding a house or cigar

Add an entry to `js/data/cuba.js` or `js/data/new-world.js` following the schema noted at the top of the file, then run the check. It appears everywhere automatically (lists, search, journal picker). If you add or remove a file, update the list in `sw.js`.

## Notes

- The catalogue describes other makers' cigars for reference. Benchmark Cigar is not affiliated with them.
- Catalogue facts have not been independently verified.
- Personal data stays in the visitor's browser. For adults of legal smoking age.
