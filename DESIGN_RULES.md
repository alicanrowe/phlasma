# Design rules

A short checklist for anyone, human or model, who changes this site. Run it before you open a PR.

## Look
- Black ground everywhere. Images and renders sit on black. Text is HTML on the theme tokens, never baked into art.
- One grotesk family for text, regular and medium only, sentence case. Mono only for real data (run records, specs).
- One accent at a time, used for rules and fills. No gradients as decoration, no purple-to-blue, no glow.
- Corners: square by default. One radius (`--glass-radius`) for glass panels only. Never one radius on everything.
- Type scale comes from the tokens. Don't invent a new size for one block.
- Real assets only: our own renders, photos and CAD. No stock art, no emoji or icon-font icons, no placeholder copy.

## Layout
- No centered hero over three equal cards. Let the work set the layout: one large piece, then something different.
- Spacing steps come from the tokens. Align to the 12-column grid.
- Fewer labels: no small uppercase eyebrow above a heading, and no explainer paragraph under one unless it holds a number, a limit or a link someone needs.
- One idea per block. If a caption repeats the heading, delete it.

## Copy
- Say what it is and what was checked. No claims that something was built or tested unless it was. Numbers come with their source.
- No filler: "seamless", "cutting-edge", "unlock", "empower", "revolutionary".

## Glass
- Glass goes on the navigation bar and on the one panel that sits over an image. Never on body copy or on every card.
- Use `/assets/glass.css` (`.glass`, `.glass-bar`). Don't write another backdrop-filter.
- Every glass surface needs a solid fallback: no `backdrop-filter`, `prefers-reduced-transparency`, `prefers-contrast: more`. The shared file already does this; keep it that way.
- Blur is capped lower on phones (`--glass-blur`). Don't stack more than two blurred layers in view.

## Motion
- One easing for arrivals (`--ease-out`), one for movement (`--ease-move`). Durations come from `--dur-s/m/l`.
- Reveal with `data-reveal`; it fades and lifts 18px, nothing else. No parallax, no bouncing, no spinning logos.
- 3D and video load only near the viewport, have a still underneath, and stop for `prefers-reduced-motion` and Save-Data.
- Scroll-driven scenes (`scrolly.js`) pin one stage at a time and always end on a finished, still-readable frame.

## Check loop
1. `python3 tools/build.py && python3 tools/check_links.py`
2. Screenshot the page at 1440 wide and 390 wide. Look at them. Fix what looks off, not only what fails.
3. Tab through the page: every control shows a focus ring.
4. With `prefers-reduced-motion` and with backdrop-filter off, the page still reads.
5. No horizontal scroll at 390.
