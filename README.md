# Claude-Sailee

A new design, starting from two pieces of [Claude-Portfolio-2026](https://github.com/aadii17/Claude-Portfolio-2026): the green drafting mat and the pixel cat. That repo is left as it is; these are copies.

Built with React 19, Vite 8 and plain CSS.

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
| `src/App.jsx` | The page: the mat behind, an empty `<main>` for the new design, the cat on top |
| `src/components/DeskmatGrid.jsx` | The mat: grid, rulers on all four edges, angle guides, registration mark |
| `src/components/NekoCat.jsx` | The cat and its "You like cats?" switch |
| `src/index.css` | Base styles, plus the mat's and cat's CSS |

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
