# neko-desk

A new design, starting from two pieces of [Claude-Portfolio-2026](https://github.com/aadii17/Claude-Portfolio-2026): the green drafting mat and the pixel cat. That repo is left as it is; these are copies.

A closed book sits on the mat: **CHAPTER**, a yearly planner. Click the cover and it opens on the mat, and everything happens on its pages. You turn pages to move around, using the arrows under the book, the page corners, the arrow keys, the index tabs on its edge or the contents page.

Built with React 19, Vite 8 and plain CSS. Fonts, all self-hosted through Fontsource: IM Fell English and IM Fell English SC, Courier Prime, Kalam, and Inter for the desk around the book. Icons: lucide-react, for small controls only.

## The look: a book of kept paper

The pages are meant to look like a paper planner someone has used, not like an app. A few rules keep it that way:

- **Three voices, three typefaces.** What the book prints (titles, sections, instructions) is set in **IM Fell English**, a type first cut in the 1680s that still shows the ink spread of letterpress. Dates, numbers, labels and forms are **typed** in **Courier Prime**. Everything you write is **handwritten** in **Kalam** (which also covers Devanagari), in ballpoint blue; ticks, circles and crossings-out are in red pen.
- **Colour comes from risograph inks** (blue, federal blue, red, teal, green, orange, purple, yellow) on cream stock, with paper grain on every page.
- **Marks are drawn, not iconised.** `src/planner/kit.jsx` draws them as SVG from a seed, so each one is a little different but stays the same on every visit: rubber stamps with patchy ink, tape with torn ends, pen rings, ticks that run past the box, tally marks, barcodes, postmarks, weather doodles and photo corners.
- **Each page is an object you'd find in a real planner.** The day's list is a till receipt, the habits a punch card, the journal entries a library card in a pocket, each wish a postcard that gets postmarked when it's done.
- **The handmade feel comes from what you do.** Decoration is kept to the few places a real one would be, and the marks appear when you act: ticking a task, circling the weather, stamping a date, finishing a wish.

> **For now, planner data is saved in this browser only** (localStorage key `chapter-planner-v1`). Clearing site data deletes it, and nothing syncs between devices. Login and cloud saving come next.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173 (also on your local network)
npm run build    # production build in dist/
npm run preview  # serve the build
```

## What's here

| Path | What it is |
| --- | --- |
| `src/App.jsx` | The desk: the mat, the planner book and the cat |
| `src/components/DeskmatGrid.jsx` | The mat: grid, rulers on all four edges, angle guides, registration mark |
| `src/components/NekoCat.jsx` | The cat and its "You like cats?" switch. It walks around the book and its toolbar |
| `src/index.css` | Base styles, plus the mat's and cat's CSS |
| `src/planner/PlannerBook.jsx` | The book: the cover opening, page turns, index tabs, the toolbar under it. Two pages side by side; one at a time on phones |
| `src/planner/pages.js` | The page list: which page is what, the contents and the tabs |
| `src/planner/Page.jsx` | One printed page: running head, content, page number |
| `src/planner/views/` | What's printed on the pages: one file per spread, plus `Specials.jsx` (birthdays and special days), `Vision.jsx` (the year ahead), `Review.jsx` (month and year reviews) and `Notes.jsx` |
| `src/planner/store.js` | All planner data and actions. It saves to localStorage now; a server store can replace it later without changing the pages |
| `src/planner/route.js` | The open page is in the address: `#/p/6` is page 6. No hash = the book is closed. Back turns back |
| `src/planner/dates.js` | Date helpers. Dates are stored as local `YYYY-MM-DD` |
| `src/planner/ui.jsx` | Shared pieces: checkboxes, progress bars, dialogs, fields, empty states, photo resizing |
| `src/planner/kit.jsx` | The paper kit: stamps, tape, pen rings and ticks, tally marks, barcodes, postmarks, weather doodles, and the ink colours |
| `src/planner/Settings.jsx` | Your name, and starting over |
| `src/planner/planner.css` | The book, the paper, and every page's styles |

## The pages

| Pages | What's on them |
| --- | --- |
| cover | Green bookcloth with the title pressed in, and a name label to fill in |
| inside cover, 1 | Bookplate ("This book belongs to"), contents and today at a glance |
| 2–3 | The year: January to June with birthdays and special days (they come back every year), July to December with important dates |
| 4–5 | Goals for the year, then the year ahead: a word for the year, a note, and every deadline by quarter |
| 6–7 | The month: the calendar, then the month's plans, special days, tasks and notes |
| 8–9 | The month's habit tracker (a day per row, a habit per column), then the month in review |
| 10–11 | The week: Monday to Thursday, then Friday to Sunday and the priorities |
| 12–13 | The day: the schedule shaded in coloured pencil, then the day's list as a till receipt, the habits on a punch card, and a sticky note |
| 14–15 | The journal: the day's page (the date rubber-stamped, the title highlighted, the weather circled, a photo taped in or held by photo corners), then the writing on ruled paper and every entry listed on a library card in a pocket |
| 16–17 | The bucket list (numbered, ticked in red pen, done ones counted in tally marks), then a postcard for every wish, postmarked when it's done |
| 18–19 | Dotted pages for notes, lists and ideas |
| 20–21 | The year in review: the numbers and each month's wins, then questions to look back on |

## Planner notes

- The planner year is the current year, or next year during December.
- A new visitor sees example data so the pages aren't empty. Settings → *Start with an empty planner* clears it, and *Show the examples again* brings it back. Both ask for confirmation first.
- Photos (journal, bucket list) are resized in the browser to 720px JPEGs before saving, to stay within localStorage's ~5 MB limit.
## Changes from the original

- **Cat:** listens to the window's scroll instead of the old site's `scroller.js`, and its sprites are in `public/neko/lucky/` instead of loading from webneko.net.
- **Mat:** the ruler margins (`top`, `bottom`, `bottomPhone`) are props now. The defaults are the old values (44, 40, 76), which were sized for the old nav and footer, so change them to fit the new layout.

## Cat settings

Set on `<NekoCat>` in `App.jsx`:

- `cat`: the skin, a folder in `public/neko/`. Only `lucky` is included; to add another (`white`, `black`, `calico`, `moka`...), download the same 32 file names from `https://webneko.net/<skin>/` into `public/neko/<skin>/`
- `scale`: the size (1.5 = 48px)
- `toggleCorner`: where the switch sits (`bottom-left`, `bottom-right`, `top-left`, `top-right`)
- `obstacles`: a function returning `[{ x, y, w, h }]` boxes in window coordinates that the cat walks around and never over
- `cursorless`: touch screens. No switch; the cat stays home and goes through its moods

## Credits

- The cat uses oneko / webneko sprites.
