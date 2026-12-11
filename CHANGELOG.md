## 1.18.0 — 2026-12-11
Weekly (Friday) improve run – find the pictures you started.
- **Still colouring** 🖍️: My Gallery now shows every picture you have started but not finished in one slim scrolling row at the top of the gallery list – thumbnail, name, a little bar and how far along you are (e.g. 40%). The picture you played last comes first, then the most coloured. **Tap one to carry on** right where you left off. Before, only the very last picture had a Continue strip on the home screen, so other half-done pictures were lost among 100+ pictures. When a picture is finished it moves from the row into the finished pictures; pictures not started yet (0%, e.g. straight after Colour it again) are not listed, and the row is hidden when there is nothing started.
- Read-only and light: the row is worked out from the progress that is already saved – nothing new is stored, so existing players see their started pictures straight away; opening the gallery saves nothing. Saved progress for retired or unknown picture ids is ignored. The row scrolls with the gallery list (it does not take fixed space), and is smaller on short screens and short landscape phones. Offline, no new files, no network.
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap (picking a colour never fills); Brush defaults to the smallest size. Home screen, Continue, trophies, stickers, the gallery viewer / Colour it again, palette, Peek, Watch replay, undo, demo mode and the offline service worker are untouched.
- New test `tests/wip.mjs` (`npm run test:wip`, part of `npm test`): in headless Chromium at 390×844, 360×640, 640×360 landscape and desktop: no row when nothing is started, real-tap colouring in One by one (palette-only never fills, undo) → picture in the row with the right %, gallery saves nothing, last played first, retired / unknown / 0% pictures left out, row placement (below the trophy shelf, inside the scrolling list, slim, fits the width, 44 px targets), tap → carries on with the saved spots in One by one with the smallest brush, Magic needs a spot tap + undo, finishing moves it to the finished list (win card buttons, New trophy, counts), finished picture still opens the viewer and Colour it again starts fresh, same row after a reload, home Continue still works, no errors and no network requests.

## 1.17.0 — 2026-12-04
Weekly (Friday) improve run – a trophy shelf.
- **My trophies** 🏆: finishing pictures now wins trophies – First picture, 5, 10, 25, 50 and 100 pictures, First Grid, First Hard, First Epic, Every kind (a picture from every category) and Every picture. They sit on a slim shelf at the top of **My Gallery**: won trophies shine, the ones still to win are grey with a little bar and how far along you are (e.g. 3/5), so there is always a next goal. When a finish wins a trophy, the “Brilliant!” card says **New trophy!** under the sticker.
- Read-only and light: trophies are worked out from the list of finished pictures that is already saved – nothing new is stored, so existing players get the trophies they have already earned straight away. Finishing the same picture again (Colour it again) or reopening a finished picture never repeats a trophy. Small picture sets (demo build) only show trophies they can give. Offline, emoji only, no new files, no network.
- On short screens the shelf and the win card line are a bit smaller; the gallery pictures stay the main part of the screen. Win card / sticker pop animations now also respect “reduce motion”.
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap (picking a colour never fills); Brush defaults to the smallest size. Compact home, palette, Peek, Watch replay, stickers, Continue, Play files, gate.js, demo mode and the offline service worker are untouched.
- New test `tests/trophies.mjs` (`npm run test:trophies`, part of `npm test`): trophy rules (counts, firsts, every kind, unknown ids ignored, no repeat, demo-sized sets) and in headless Chromium at 390×844, 360×640, 640×360 landscape and desktop: empty shelf, shelf placement and size, real-tap finish in One by one → New sticker + New trophy and all win card buttons + Watch, shelf lights up, gallery viewer + Colour it again → no repeat trophy, restored finish, palette-only never fills (One by one + Magic), undo, Continue, opening the gallery saves nothing, Brush default, number keys, Epic grid finish → First Grid + First Epic, no errors and no network requests.

## 1.16.0 — 2026-11-27
Weekly (Friday) improve run – a tidy colour palette on big pictures.
- **Tidy palette** 🎨: on big pictures with lots of colours (Epic grids have up to 24), the colours no longer hide off the edge. When a colour is finished it keeps its place for a moment (tick + pop), then **tucks away small at the end**, so the colours still to do are always up front and the row gets shorter as you go. The **picked colour always slides into view** – after a palette tap, the automatic “Colour N next!”, the hint bulb or the 1–9 keys – and **soft fades at the edges** show when there are more colours to swipe to. Undo brings a finished colour straight back to its place; reopening a picture (Continue) shows its finished colours already tucked away.
- **Fix**: easy pictures with 6 colours used to hide colour 6 off the right edge on phones (390 px and 360 px wide); 6-colour palettes now use two rows of three like the bigger ones, and on narrow phones (under 375 px) the gap between colours is a little smaller so 5 and 10 colours fit too. Every picture with up to 10 colours now shows all its colours without scrolling at 360 px.
- View-only and light: it only changes how the palette is laid out – progress, undo, the gallery, stickers, the selected colour rules and the modes are untouched. Palettes that already fit (small pictures, tablets/desktop) look exactly as before. No new files, offline, no network.
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap (picking a colour never fills); Brush defaults to the smallest size. Compact home, gallery, Watch replay, Peek, Play files, gate.js, demo mode and the offline service worker are untouched.
- New browser test `tests/palette.mjs` (`npm run test:palette`, part of `npm test`) at 390×844, 360×640, 640×360 landscape and desktop: small palettes unchanged and in number order; every picture with up to 10 colours fits with 44 px+ targets; Epic palette tucks and shows a fade; far colours (20, 24) and the hint colour scroll fully into view; a finished colour waits, then tucks small after the unfinished ones; next colour auto-picked and visible; undo brings it back; keys still mean colour numbers; scrolling never touches saved progress; Continue restores progress with finished colours tucked; plus One by one tap, Magic palette rule, finishing a picture, win card (Watch), gallery, no errors and no network requests.

## 1.15.0 — 2026-11-20
Weekly (Friday) improve run – peek at the finished picture.
- **Peek** 👀: a new eye button on the colouring screen (under the sound button). **Hold it** to see what the finished picture will look like, right where you are – lined up with the current zoom, so on a big Hard picture or a grey 120×120 Epic grid you can see what goes where. Let go and your own colouring is back. A **quick tap** peeks for about 2 seconds; touching the picture ends the peek straight away (and the tap still colours as normal). Numbers, spot-finder stripes and glows are hidden while peeking so the picture is easy to see.
- Read-only and light: Peek only reads the picture data – it never changes progress, the gallery, stickers, undo, the selected colour or the mode. The finished layer is built once per picture on the first peek (one picture-sized canvas, like the existing fill layer), so it stays smooth on low-end Android. Peek ends on Home, a new picture, finishing a picture and when the app goes to the background; finished pictures cannot be peeked (they already show the finished picture). Offline, no new files, no network.
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap; Brush defaults to the smallest size. Compact home, gallery, Watch replay, Play files, gate.js, demo mode and the offline service worker are untouched.
- New browser test `tests/peek.mjs` (`npm run test:peek`, part of `npm test`) at 390×844, 360×640, 640×360 landscape and desktop: Peek button 44 px, inside the stage and not covering sound / zoom / progress / brush-size buttons; holding with a real touch shows the finished colours and releasing restores the real colouring; read-only (game state, undo, localStorage progress / gallery unchanged; undo still works); quick tap auto-ends; touching the picture ends the peek and still colours; Magic palette-only never fills; Epic grid peek; new picture resets it; finishing ends it; win card Watch, gallery and Continue still work; no errors and no network requests.

## 1.14.0 — 2026-11-13
Weekly (Friday) improve run – watch your picture colour itself in.
- **Watch it colour** ▶: a finished picture's preview (on the “Brilliant!” card and in My Gallery) has a **Watch** button. Tapping it replays the picture filling itself in, colour by colour from top to bottom, with a soft note for each new colour and a little cheer at the end (follows the sound switch). Takes 3–7 seconds, even on 120×120 Epic grids, and ends on the finished picture. Tap again to watch again.
- Read-only and light: the replay only reads the picture data – it never changes progress, the gallery, stickers, undo or the colouring screen. Grid pictures replay at one pixel per square and the Shapes ink outline is drawn once, so it stays smooth on low-end Android. Closing the card, Colour it again or Next picture stops it. Offline, no new files, no network.
- **Fix**: opening a new picture no longer shows the previous picture's leftover message (e.g. “Now tap the spots numbered 2”).
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap; Brush defaults to the smallest size. Compact home, Play files, gate.js, demo mode and the offline service worker are untouched.
- New browser test `tests/replay.mjs` (`npm run test:replay`, part of `npm test`) at 390×844, 360×640 and desktop: replay order covers every coloured spot once colour by colour, the last frame matches the finished picture (Shapes, Hard Shapes and an Epic grid), the win card and gallery Watch button (44 px, on the picture), playing/ending, read-only (progress and gallery unchanged), stops on close / Colour it again, plus defaults, palette-only never fills, stale toast, Continue, no errors and no network requests.

## 1.13.0 — 2026-11-06
Weekly (Friday) improve run – next colour + keep the screen awake.
- **Next colour**: when a colour is finished, the next unfinished number is softly selected (with a short “Colour N next!” toast). Spot finder stripes move with it. Select only — picking never fills; Magic still needs a tap; Brush still paints only the matching number and only advances after the finger lifts (never mid-drag). Undo still restores the previous colour. Works in Magic, One by one and Brush.
- **Screen stays awake** while colouring (Screen Wake Lock): the phone does not dim mid-picture on long Epic grids. Released on Home / Gallery / leaving the tab; silent no-op where unsupported. Offline, no network.
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap; Brush defaults to the smallest size. Compact home, Play files, gate.js, demo mode and the offline service worker are untouched.
- Tests: `nextUnfinished` unit cases; finder browser test expects Magic finish → auto-advance with stripes on the next colour and palette-only still never filling.

## 1.12.2 — 2026-11-04 — Play-app gate
- magic-colour.games.mikai.ai now only runs inside the Google Play app (TWA `ai.mikai.games.magiccolour`). Browser visitors are sent to https://games.mikai.ai/magic-colour/?from=web, which explains the app and offers the free demo. Detection: `android-app://` referrer, a remembered flag (localStorage + cookie) or an installed display mode; fails open on any error. `.well-known/assetlinks.json`, privacy page, manifest, icons and the offline service worker are unaffected. Developer bypass: `?dev=<token>` (token in `src/gate.js`). Local / file:// / demo builds are not gated.

## 1.12.0 — 2026-10-30
Weekly (Friday) improve run – easier to find the spots on big pictures.
- **Spot finder**: when a colour is picked, every spot still waiting for that number gets soft diagonal stripes in that colour (lavender stripes for very light colours such as white), so children can see at a glance where to colour – even the tiny spots in the 300-area Shapes pictures and the squares of an Epic grid at full view, where numbers are too small to show. Stripes vanish from a spot as soon as it is coloured, come back on undo, follow the selected colour (palette, tapping a spot, number keys, hint, undo) and are hidden during the celebration. It only shows *where*: picking a colour still never fills anything, Magic still needs a tap on a numbered spot, One by one still needs a tap per spot, Brush still paints only the matching number.
- **Epic grids look like pictures at full view**: the square lines fade when squares are only a few pixels on screen (instead of a dark grey mesh), and come back fully once zoomed in far enough to read the numbers.
- Low-end Android: the finder is its own small layer (Shapes: picture size; Grids: 4×4 texels per square, about 0.9 MB for a 120×120), rebuilt only when the colour changes and updated per coloured spot. The fill layer, saving, Continue, gallery, exported/shared PNG, home layout, Play files (`.well-known/assetlinks.json`, privacy page) and offline service worker are unchanged.
- New browser test `tests/finder.mjs` (`npm run test:finder`, part of `npm test`) at 390×844, 360×640 and desktop: defaults (One by one, smallest brush), palette-only never fills, stripes exactly on unfilled spots of the selected number, tap/undo/keyboard/colour switch, Magic fill, Brush only-matching, save + Continue, finishing + win card + gallery, Epic grid line fade and grey squares, no errors and no network requests.

## 1.12.1 — 2026-11-04 — No more "free" in the web info
- Now a paid Google Play app (€1): removed "free" from the page title, description, Open Graph / Twitter tags, JSON-LD description, web manifest and privacy page. Share image badges are now "Made in Ireland · No ads · No tracking · Works offline". Text and share image only.

## 1.11.1 — 2026-10-27
Google Play preparation (no gameplay changes).
- **Privacy policy page** at `/privacy.html` (no ads, no tracking, no accounts, no data collected, progress saved only on the device), listed in the sitemap.
- **Digital Asset Links** file at `/.well-known/assetlinks.json` so the Android app (Trusted Web Activity, package `ai.mikai.games.magiccolour`) opens the game full screen without a browser bar.
- Build tool now copies `public/` recursively (needed for the `.well-known` folder); the SEO test checks the new files.

## 1.11.0 — 2026-10-16
Weekly (Friday) improve-and-add-pictures run — bigger, longer pictures.
- **5 new pictures**: **Unicorn Window** (Shapes, hard: a stained-glass unicorn with a rainbow, 346 areas), **Autumn Hedgehog** (Shapes, hard: hedgehog, falling leaves, toadstools and acorns, 332 areas), **Solar System** (Shapes, hard: smiling sun, planets on their orbits, an asteroid belt, a rocket and lots of stars, 202 areas); **Bakery Window** (Epic Grid 104×104: striped awning, shelves of cakes, cupcakes, doughnuts and bread, a cat by the door) and **Fossil Dig** (Epic Grid 112×112: a cut-away of the ground with a giant T-rex skeleton, ammonites, eggs and crystals under a walking long-neck dinosaur).
- The three Shapes pictures are procedural ink-outline scenes (`tools/art/ink-scenes.mjs`, rendered to `art/source/*.png` and converted with `make-picture.mjs --ink --ink-split --size 896`), because no AI image generator was available for this run.
- **Forgiving taps** (Magic and One by one): a tap that lands just beside a spot of the selected number – on the white paper, on a spot that is already coloured, or just outside the picture (within about 14 px) – now colours that spot instead of doing nothing. Small fingers on the big 300-area pictures and Epic grids miss less. A tap on a spot with a *different* number only snaps when it is right at the edge (about 6 px), so "Oops, that spot is number N" still helps; a tap right on a matching spot, the palette (selecting never fills), Brush mode, undo and saving are unchanged. New unit tests (pixel oracle, snap radii, game rules) and a browser smoke test on all four screen sizes.
- Mode rules unchanged: default remains **One by one**; Magic still needs a tap on the picture (a numbered spot, or just beside one); Brush defaults to the smallest size and only paints matching numbers under the stroke.

## 1.10.0 — 2026-10-05
Morning improve-and-add-pictures run.
- **6 new pictures**: Witch's Cottage, Koala Treetop, Monster Truck and Triceratops Falls (Shapes, hard: 203, 130, 310 and 238 regions — about twice as many areas as earlier hard pictures); **Pumpkin Patch Night** (Epic Grid 100×100) and **Arctic Lights** (Epic Grid 112×112).
- **More areas from AI ink-outline art**: new opt-in picture options `--ink-split` (fields that the ink lines separate stay separate regions: every shingle, pumpkin and leaf), `--size` (bigger working size for detailed wide art), `--ink-l` and `--merge-de`; existing pictures are unchanged.
- **Gentle haptic tick** on Android when a spot is coloured (a little double tick when a colour is finished, a short happy buzz on the celebration; throttled while brushing). It follows the sound switch, so muting also stops the buzzing; phones without vibration simply ignore it. Offline, no network.
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap; Brush defaults to the smallest size and only paints matching numbers under the stroke.

## 1.9.0 — 2026-10-04
Daytime improve-and-add-pictures run.
- **6 new pictures**: Gingerbread House, Safari Jeep and Flying Carpet (Shapes, hard); Firework Night (Shapes, medium — Hard colour count could not stay under the reconstruction limit); **Underwater Palace** (Epic Grid 96×96) and **Moon Base** (Epic Grid 104×104).
- **Filter chips scroll into view** when selected, so the active category/level chip stays visible on the slim scrolling chip rows. Finishing an **Epic** picture also shows a short “You did it!” toast with the confetti.
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap; Brush defaults to the smallest size and only paints matching numbers under the stroke.

# Changelog

## 1.8.1 — 2026-10-04
**SEO + social share (link previews)**. Descriptive `<title>` and meta description (free, ad-free, no tracking, offline), canonical URL `https://magic-colour.games.mikai.ai/`, robots, theme-color / color-scheme, application-name and apple-mobile-web-app tags, Open Graph (`og:image` 1200x630 with alt text) and Twitter `summary_large_image` cards, favicon.ico/svg, apple-touch-icon (180), schema.org `WebApplication` + `Game` JSON-LD (free, suggestedMinAge 3). The web app manifest gained an id, lang, categories and a better name; the service worker is unchanged (cache is still versioned by the build hash, so the new page reaches returning visitors).
New files in `public/` (copied into `docs/`, so GitHub Pages and Coolify both serve them): og-image.png (real gallery + gameplay screenshots, ~130 KB), favicon.ico/svg, apple-touch-icon.png, robots.txt, sitemap.xml, 404.html. `npm run assets` (`tools/make-assets.mjs`) regenerates them. `tools/inline.mjs` also copies them next to `dist-single/Magic-Colour.html` and allows the canonical link in its "no external href" check.
New test `tests/seo.mjs` (`npm run test:seo`, runs after the build in `npm test`): required tags, JSON-LD, manifest, referenced files exist, og-image 1200x630 PNG < 300 KB, service worker still stamped and precaching only existing files.

## 1.8.0 — 2026-10-04
Daytime improve-and-add-pictures run.
- **6 new pictures**: Pumpkin Carriage (Shapes, hard); Treasure Cave, Sleepy Panda and Butterfly Mandala (Shapes, medium); **Volcano Island** (Epic Grid 90×90) and **Castle in the Clouds** (Epic Grid 100×100). Flower Mandala was tried from staged art but skipped (too similar in outline to Ocean Mandala — duplicate check).
- **Progress cheers**: friendly offline toasts at about 50% ("Halfway!") and 90% ("Almost done!"), once per picture — no spam on undo or when reopening a picture already past those points.
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap; Brush defaults to the smallest size and only paints matching numbers under the stroke.

## 1.7.0 — 2026-10-04
Bug from Gerard (Android Chrome, tall phone, portrait): the top of the home screen took about 70% of the height, so the picture grid showed only about one row.
- **Compact home screen**: one slim header row holds the Shapes / Grid segmented switch (with picture counts), Surprise, Gallery and Sound (icon buttons, 44 px, labels shown only on wider screens). Category and level chips are small single-line scrolling rows (invisible hit area extended for touch). Header and filters stay put; **only the picture area scrolls**.
- **Continue** and **Picture of the day** are slim one-line strips (thumbnail, title, progress) side by side instead of tall cards. My stickers moved below the grid.
- **Grid first**: 2 larger thumbnail columns on phones (320-480 px), 3 up to 700 px, 4+ on tablets/desktop; short landscape phones put the filters on one row and show 5-6 columns. On a 360x640 phone the fixed top block is about 20% of the height and two full rows of pictures are visible even with both strips showing.
- **Layout test** (`npm run test:layout`, part of `npm test`): headless Chromium at 360x640, 360x560, 320x568, 390x844, 412x915, 430x932, 844x390 and 640x360 landscape, tablet and desktop; asserts first row starts above 35% of the height (40% on short landscape), 2 full thumbnail rows on portrait phones, 2 columns on phones, no overlap, no page overflow, sticky header, 44 px touch targets, filters / Surprise / Gallery / Sound still work. Screenshots go to `magic-colour-screens/layout-*.png`.

## 1.6.0 — 2026-10-04
Daytime improve-and-add-pictures run.
- **6 new pictures**: Fox Forest, Sunny Submarine, Fairground Carousel, Lighthouse Bay (Shapes, medium, flat-colour cartoons with ink outlines); **Hot Air Balloon Festival** (Epic Grid 100×100) and **Treehouse Village** (Epic Grid 90×90). Butterfly Mandala was tried from staged art but skipped (could not hit Hard colour count without failing reconstruction).
- **Continue**: on the home screen, if there is an unfinished picture in progress (localStorage), a big friendly Continue card opens that last played picture. Offline-only; no network.
- Mode rules unchanged: default remains **One by one**; Magic still needs a numbered region tap; Brush defaults to the smallest size and only paints matching numbers under the stroke.


## 1.5.1 — 2026-10-04
Request from Gerard: several Grid pictures looked identical in the gallery.
- **Audit**: all 17 Grid and 52 Shapes pictures were compared programmatically (40×40 colour and region signatures, colour-blind outline correlation, mirrored too) and visually via thumbnail sheets. Three Grid pairs were the same art at two sizes: Little Unicorn / Unicorn Dream, Friendly Dino / Giant Dino, Rocket Ship 30×30 / 44×44. No identical Shapes pictures were found (Brick Castle and Dream Castle share a three-tower layout but differ in colours, texture, scenery and detail, so they were left).
- **Replaced with genuinely different pictures** (new ids; the old ids were removed):
  - *Unicorn Dream* (`grid-unicorn`, 40×40 head) → **Unicorn Dream** (`grid-unicorn-dream`, 40×40): a full-body unicorn in a meadow in front of a big rainbow. *Little Unicorn* (head, 24×24) is unchanged.
  - *Giant Dino* (`grid-dino-giant`, 50×50) → **Mighty T-Rex** (`grid-trex`, 50×50): a T-rex with teeth, tiny arms and a volcano scene. *Friendly Dino* (36×36) is unchanged.
  - *Rocket Ship 44×44* (`grid-rocket-44`) → **Rocket in Space** (`grid-space-rocket`, 44×44): a tilted rocket flying past a ringed planet, a blue planet, a moon, a comet and stars. The 30×30 rocket keeps its id (`grid-rocket-30`) and is now simply titled **Rocket Ship** (no size in the title).
- **Saved progress**: ids that stay (`grid-unicorn-small`, `grid-dino`, `grid-rocket-30`, everything else) keep their progress and finished marks. Saved data for the three removed ids is ignored (the gallery skips unknown ids, opening them does nothing, no errors); smoke test added.
- **Default brush = smallest size** (it used to be medium). A size the player picks later is remembered (`brushChosen`); the old auto-saved default is reset to small.
- **New Epic difficulty tier (★★★★)** for Grid pictures, with its own filter chip (shown only where pictures exist): **14 full-page scenes from 70×70 to 120×120** (4 900–14 400 squares each, up to 24 colours): Unicorn Castle, Rainbow Valley, Fire Dragon, Coral Reef, Galaxy Voyage, Jungle Friends, Grand Mandala, City Lights, Happy Farm, Fairy Garden, Snowy Village, Pirate Bay, Dino Valley, Candy Land. Much longer to finish.
- **Big-grid performance** (low-end Android): grid files are stored compactly (`cells` string) and expanded only for the picture being played; numbers are drawn only for squares on screen and only when zoomed enough to read (none at fit zoom, one font setting, no scan of all squares); multi-square fills use one canvas upload; progress is saved as ranges instead of a 14 000-number list; a hint zooms to a readable level and pans to the squares. Smoke test opens a 120×120 picture and checks open time, draw time, brush frames, numbers, hint pan, saving and completion.
- Shapes pictures: no new pictures this release (the Hard limit is 420 regions; bigger Shapes scenes need hand-made source art – see README guidance for the routine).
- **New automatic duplicate test** `tests/duplicates.mjs` (part of `npm test`, `npm run audit` lists the closest pairs): fails if two pictures of a type are too similar or share a title, or a title carries a size. Documented in the README so the scheduled routine cannot add duplicates.

## 1.5.0 — 2026-10-04
Request from Gerard: a paint brush, and numbered square grids.
- **Third mode: Brush.** Top bar now has three big-icon buttons (Magic, One by one, Brush) that fit a 360 px phone. Pick a colour, drag across the picture: only areas with the selected number fill (others untouched; gentle throttled wiggle over a different number; nothing selected = friendly message). Four brush sizes (small/medium/large/huge) with a circle cursor/preview, shown only in Brush mode; radius scales gently with zoom. Strokes are interpolated (fast swipes never skip areas), hit-tested against the label map and repainted once per animation frame; a whole stroke is one undo step; progress saved at the end of each stroke; soft throttled sparkle sound; celebration when the last area is painted. Mode and brush size are remembered.
- **Zoom/pan coexist with the brush:** one finger paints, two fingers pinch/pan; on desktop the wheel zooms, and Space+drag or right/middle-drag pans.
- **New picture type: Grid.** A Shapes / Grid switch on the home screen (own categories and levels per type). 17 square-grid pixel pictures from 16×16 (easy) to 50×50 (hard): heart, sun, fish, ice cream, butterfly, flower, rainbow, cat, dog, robot, rocket (two sizes), unicorn (two sizes), fairy castle, dinosaur (two sizes). Every cell is its own numbered square with a grey start colour; all three modes work on them. Existing Shapes pictures are unchanged.
- New tooling: `tools/pixel-grid.mjs` (ASCII file or built-in designs -> grid puzzle), grid validation; README explains how to add both kinds.
- Tests: brush unit tests (radius, interpolation, hit-testing vs a pixel oracle, matching-number-only rule, stroke undo), game logic, every picture solved in all three modes, browser smoke tests incl. simulated brush drags at 390×844, 844×390, 360×640 and 1280×800.

## 1.4.0 — 2026-10-04
Daytime improve run.
- **5 new pictures** (mostly hard for bigger kids): Coral City (hard, underwater fantasy), Peacock Parade (hard), Dino Explorer (hard), Pirate Ship (hard), Snowflake Mandala (medium, intricate). Candy Kingdom was skipped (numbers baked into the JPG); Coral City and Peacock Parade were flattened slightly so the colour pipeline could validate.
- **Completion stickers**: finishing a picture awards a category-themed sticker (localStorage only). Earned stickers collect in a **My stickers** row on the home screen; the win card shows the sticker (with a “New sticker!” highlight the first time).
- Mode rules unchanged: default remains **One by one**; Magic brush still needs a numbered region tap (palette alone never fills).

## 1.3.0 — 2026-10-04
Daytime improve run.
- **6 new pictures** (all hard for bigger kids): Ocean Mandala, Dragon Castle, Mermaid Lagoon, Robot Workshop, Autumn Forest, Space Carnival.
- **Picture of the day** pin on the home screen: a stable Dublin-day featured picture with a sunny label and pin badge above the gallery grid (respects category/difficulty filters).
- Difficulty filter chips were already present (Easy / Medium / Hard / Any level); left unchanged.
- Mode rules unchanged: default remains **One by one**; Magic brush still needs a numbered region tap (palette alone never fills).

## 1.2.0 — 2026-10-04
Daytime improve run.
- **4 new pictures** (mostly hard for bigger kids): Mandala Garden (hard, intricate), Dino Jungle (hard), Unicorn Meadow (hard), Pumpkin Party (medium). Fairy Village and Space Station were tried but skipped after validation failed (soft shading / near-greyscale sources).
- **NEW sparkle badge** on freshly added pictures for about 7 days (`added` ISO date on picture JSON); unfinished new art sorts to the front of the home grid. Finished tick badge is unchanged.
- Hard difficulty limits widened slightly for older-kid art (up to ~420 regions, 8–24 colours) so intricate scenes can validate.
- Mode rules unchanged: default remains **One by one**; Magic brush still needs a numbered region tap (palette alone never fills).
- Hard region/colour limits updated in the picture pipeline validators.

## 1.1.0 — 2026-10-04
Feedback from Gerard.
- **One by one is now the default mode** for new players and on first load. A mode the player really picks later is still remembered (`modeChosen` flag); the mode that 1.0.0 silently auto-saved as its default is reset to One by one.
- **Magic brush is harder (less automatic).** Selecting a colour in the palette now only *selects* it (matching spots glow softly for a moment); it no longer colours anything. The player must tap a numbered region with the correct colour selected, and that single tap colours **all** regions with that number at once. Tapping a region with nothing selected just picks its colour. Wrong-colour taps still give the gentle wiggle + hint.
- Updated toasts, button label and README; hint, undo, progress saving and celebration unchanged.
- Tests: game logic (default mode, palette-only never fills, magic tap fills all, wrong tap, undo, save/restore), per-picture solve in both modes (select + tap), smoke tests (default mode, palette-tap-fills-nothing, one-tap-fills-all, settings migration), all four viewports.

## 1.0.0 — 2026-10-04
First release of **Magic Colour**, an ad-free, tracking-free, offline colour-by-numbers game for young children (about 4–9).
- **37 pictures** in 8 categories (animals, unicorns, dinosaurs, vehicles, space, fantasy, food, nature), graded **Easy** (8–25 regions, 5–8 colours), **Medium** (20–84 regions) and **Hard** (75–158 regions, 11–16 colours).
- **Two modes with big icons**: **Magic brush** (default, wand): tapping colour *N* — or any region numbered *N* — colours **all** regions with that number at once, with a ripple of sparkles. **One by one** (finger): pick a colour, then tap each region yourself.
- Wrong number = gentle hint only (soft wiggle + glow on the spot, the right palette colour bounces, friendly toast, soft "boop"). Never a penalty.
- Hint button (glows the remaining spots of the selected colour and pans/zooms to them), undo, progress ring + tick on finished colours, % progress bar.
- Pinch-zoom / two-finger pan / drag-pan on touch, mouse wheel + drag on desktop, +/−/fit buttons; tap vs drag is separated by a movement slop; numbers are drawn in screen space and stay 9–30 px at any zoom.
- Progress auto-saved per picture in localStorage; mode + sound remembered; Android back button returns to the gallery.
- Celebration: confetti cannons, outline fades and a sparkle sweep reveals the finished picture, fanfare. **My gallery** of finished pictures (thumbnails), **Save / Share PNG** (Web Share with files where supported, else download).
- WebAudio sounds (pentatonic pop per colour, magic arpeggio, tick, fanfare), mute toggle.
- Canvas rendering: fill layer painted from a run-length-encoded label map (dirty-rect updates), one `Path2D` outline layer (cached bitmap while panning on heavy pictures), safe-area insets, portrait + landscape layouts, 44 px+ touch targets.
- PWA: `manifest.webmanifest`, icons, service worker (cache-first) for fully offline play when served over http(s). Single-file build `dist-single/Magic-Colour.html` works from a file with no network at all.
- **Picture pipeline** (`tools/`): image → k-means colour quantisation (weighted histogram, Lab) → thin-structure/noise removal → connected regions → small-region merge → exact distance-transform label positions → outline tracing to smooth SVG path → compact JSON + thumbnail, with automatic validation and difficulty grading. `node tools/make-picture.mjs image.png --name … --cat …` adds a picture.
- Launch artwork is hand-authored procedural vector art (`tools/art/*.mjs`, rendered with sharp) because no image-generation tool was available when this was built; the pipeline accepts AI-generated PNGs unchanged (`--ink` for pictures with black outlines).
- Tests: segmentation unit tests, game logic (magic vs classic, wrong taps, undo, hint, completion, save/restore), per-picture validation + solve in both modes, headless-browser smoke tests at phone portrait / landscape / small phone / desktop, offline PWA test.
